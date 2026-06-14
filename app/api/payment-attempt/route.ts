import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectDB } from "@/app/components/lib/mongodb";
import { getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";
import Payment, { type PaymentStatus } from "@/app/models/Payment";

type PaymentAttemptBody = {
  razorpayOrderId?: unknown;
  razorpayPaymentId?: unknown;
  status?: unknown;
  reason?: unknown;
  gatewayPayload?: unknown;
};

const allowedStatuses = new Set<PaymentStatus>(["failed", "expired"]);

export async function PATCH(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as PaymentAttemptBody;
  const razorpayOrderId = typeof body.razorpayOrderId === "string" ? body.razorpayOrderId : "";
  const razorpayPaymentId = typeof body.razorpayPaymentId === "string" ? body.razorpayPaymentId : undefined;
  const nextStatus = allowedStatuses.has(body.status as PaymentStatus)
    ? (body.status as PaymentStatus)
    : "failed";
  const reason = typeof body.reason === "string" && body.reason.trim()
    ? body.reason.trim()
    : nextStatus === "expired"
      ? "Checkout was closed before payment completion."
      : "Payment attempt failed.";
  const gatewayPayload =
    body.gatewayPayload && typeof body.gatewayPayload === "object"
      ? (body.gatewayPayload as Record<string, unknown>)
      : {};

  if (!razorpayOrderId) {
    return NextResponse.json({ success: false, error: "Missing order id" }, { status: 400 });
  }

  console.log("[Rainfall payment] Recording payment attempt", {
    clerkId: userId,
    razorpayOrderId,
    razorpayPaymentId,
    status: nextStatus,
    reason,
  });

  await connectDB();
  const user = await getOrCreateUserByClerkId(userId);
  const existingPayment = await Payment.findOne({
    userId: user._id,
    razorpayOrderId,
  });

  if (!existingPayment) {
    return NextResponse.json({ success: false, error: "Payment order was not found" }, { status: 404 });
  }

  if (existingPayment.status === "captured" || (existingPayment.status === "failed" && nextStatus === "expired")) {
    return NextResponse.json({ success: true, status: existingPayment.status });
  }

  existingPayment.status = nextStatus;
  if (razorpayPaymentId) {
    existingPayment.razorpayPaymentId = razorpayPaymentId;
  }
  existingPayment.timeline.push({
    status: nextStatus,
    at: new Date(),
    message: reason,
    gatewayPayload,
  });
  existingPayment.gatewayResponse = {
    ...(existingPayment.gatewayResponse ?? {}),
    lastFailure: gatewayPayload,
  };

  await existingPayment.save();

  console.log("[Rainfall payment] Payment attempt saved", {
    clerkId: userId,
    userDbId: user._id.toString(),
    razorpayOrderId,
    razorpayPaymentId,
    status: existingPayment.status,
  });

  return NextResponse.json({
    success: true,
    status: existingPayment.status,
  });
}
