import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/app/components/lib/mongodb";
import { activateProSubscriptionFromPayment, getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";
import {
  getRazorpayClient,
  RazorpayConfigurationError,
  type RazorpayPaymentEntity,
  verifyRazorpayCheckoutSignature,
} from "@/app/components/lib/razorpay";
import Payment, { type IPaymentDocument, type PaymentStatus } from "@/app/models/Payment";

const gatewayStatusToPaymentStatus: Record<string, PaymentStatus> = {
  authorized: "authorized",
  captured: "captured",
  failed: "failed",
  refunded: "refunded",
};

export async function POST(req: NextRequest) {
  try {
    const payload = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const razorpayOrderId = asString(payload.razorpay_order_id);
    const razorpayPaymentId = asString(payload.razorpay_payment_id);
    const razorpaySignature = asString(payload.razorpay_signature);

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { success: false, error: "Missing Razorpay verification fields" },
        { status: 400 }
      );
    }

    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Rainfall payment] Verifying payment", {
      clerkId: userId,
      razorpayOrderId,
      razorpayPaymentId,
      hasSignature: Boolean(razorpaySignature),
    });

    if (!verifyRazorpayCheckoutSignature({ orderId: razorpayOrderId, paymentId: razorpayPaymentId, signature: razorpaySignature })) {
      await markPaymentVerificationFailed(userId, razorpayOrderId, razorpayPaymentId);

      return NextResponse.json({ success: false, error: "Invalid payment signature" }, { status: 400 });
    }

    await connectDB();
    const user = await getOrCreateUserByClerkId(userId);
    const storedPayment = await Payment.findOne({ userId: user._id, razorpayOrderId });

    if (!storedPayment) {
      return NextResponse.json({ success: false, error: "Payment order was not found" }, { status: 404 });
    }

    const razorpay = getRazorpayClient();
    const gatewayPayment = await razorpay.payments.fetch(razorpayPaymentId) as unknown as RazorpayPaymentEntity;
    const gatewayOrderId = asString(gatewayPayment.order_id);
    const gatewayStatus = asString(gatewayPayment.status);
    const gatewayAmount = Number(gatewayPayment.amount ?? 0);
    const gatewayCurrency = asString(gatewayPayment.currency).toUpperCase();

    if (gatewayOrderId !== razorpayOrderId) {
      await recordGatewayVerificationState(storedPayment, "failed", razorpayPaymentId, {
        message: "Razorpay payment order mismatch.",
        gatewayPayment,
      });

      return NextResponse.json({ success: false, error: "Payment order mismatch" }, { status: 400 });
    }

    if (gatewayAmount !== storedPayment.amount || gatewayCurrency !== storedPayment.currency) {
      await recordGatewayVerificationState(storedPayment, "failed", razorpayPaymentId, {
        message: "Razorpay payment amount or currency mismatch.",
        gatewayPayment,
      });

      return NextResponse.json({ success: false, error: "Payment amount mismatch" }, { status: 400 });
    }

    if (gatewayStatus !== "captured") {
      const nextStatus = gatewayStatusToPaymentStatus[gatewayStatus] ?? "failed";
      await recordGatewayVerificationState(storedPayment, nextStatus, razorpayPaymentId, {
        message:
          nextStatus === "authorized"
            ? "Payment was authorized by Razorpay but is not captured yet."
            : "Payment was not captured by Razorpay.",
        gatewayPayment,
      });

      return NextResponse.json(
        {
          success: false,
          status: nextStatus,
          error:
            nextStatus === "authorized"
              ? "Payment is authorized but not captured yet. Access will unlock once Razorpay confirms capture."
              : "Payment was not captured.",
        },
        { status: nextStatus === "authorized" ? 202 : 400 }
      );
    }

    const clerkUser = await currentUser();
    const customerEmail = clerkUser?.primaryEmailAddress?.emailAddress || undefined;
    const customerName =
      clerkUser?.fullName ||
      [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
      undefined;

    const result = await activateProSubscriptionFromPayment({
      clerkId: userId,
      customerEmail,
      customerName,
      razorpayOrderId,
      razorpayPaymentId,
      amount: gatewayAmount,
      currency: gatewayCurrency,
      method: asString(gatewayPayment.method) || null,
      gatewayResponse: {
        checkout: {
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          razorpay_signature: razorpaySignature,
        },
        payment: gatewayPayment,
      },
    });

    console.log("[Rainfall payment] Payment captured and subscription activated", {
      clerkId: userId,
      razorpayOrderId,
      razorpayPaymentId,
      plan: result.plan.code,
      subscriptionStatus: result.subscription.status,
      subscriptionId: result.subscription._id.toString(),
    });

    return NextResponse.json({
      success: true,
      plan: result.plan.code,
      subscriptionStatus: result.subscription.status,
    });
  } catch (error) {
    if (error instanceof RazorpayConfigurationError) {
      console.error("[Rainfall payment] Razorpay verification configuration error:", error.message);
      return NextResponse.json({ success: false, error: error.message }, { status: 503 });
    }

    console.error("Razorpay verify error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

async function markPaymentVerificationFailed(
  clerkId: string,
  razorpayOrderId: string,
  razorpayPaymentId: string
) {
  await connectDB();
  const user = await getOrCreateUserByClerkId(clerkId);

  await Payment.findOneAndUpdate(
    { userId: user._id, razorpayOrderId, status: { $ne: "captured" } },
    {
      $set: {
        status: "failed",
        razorpayPaymentId,
        gatewayResponse: {
          razorpayOrderId,
          razorpayPaymentId,
          signatureError: "Invalid payment signature",
        },
      },
      $push: {
        timeline: {
          status: "failed",
          at: new Date(),
          message: "Payment signature verification failed.",
          gatewayPayload: {
            razorpayOrderId,
            razorpayPaymentId,
          },
        },
      },
    },
    { runValidators: true }
  );
}

async function recordGatewayVerificationState(
  payment: IPaymentDocument,
  status: PaymentStatus,
  razorpayPaymentId: string,
  input: {
    message: string;
    gatewayPayment: RazorpayPaymentEntity;
  }
) {
  if (payment.status === "captured") return;

  payment.status = status;
  payment.razorpayPaymentId = razorpayPaymentId;
  payment.razorpaySignatureVerified = true;
  payment.method = asString(input.gatewayPayment.method) || payment.method || null;
  payment.gatewayResponse = {
    ...(payment.gatewayResponse ?? {}),
    payment: input.gatewayPayment,
  };
  payment.timeline.push({
    status,
    at: new Date(),
    message: input.message,
    gatewayPayload: input.gatewayPayment,
  });

  await payment.save();
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}
