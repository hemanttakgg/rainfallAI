import { NextResponse } from "next/server";

import { connectDB } from "@/app/components/lib/mongodb";
import { activateProSubscriptionFromPayment } from "@/app/components/lib/entitlementService";
import {
  RazorpayConfigurationError,
  type RazorpayPaymentEntity,
  verifyRazorpayWebhookSignature,
} from "@/app/components/lib/razorpay";
import Payment, { type IPaymentDocument, type PaymentStatus } from "@/app/models/Payment";
import User from "@/app/models/User";

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    payment?: {
      entity?: RazorpayPaymentEntity;
    };
  };
  [key: string]: unknown;
};

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  const eventId = req.headers.get("x-razorpay-event-id") ?? "";

  try {
    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ success: false, error: "Invalid Razorpay webhook signature" }, { status: 400 });
    }
  } catch (error) {
    if (error instanceof RazorpayConfigurationError) {
      console.error("[Rainfall payment] Razorpay webhook configuration error:", error.message);
      return NextResponse.json({ success: false, error: error.message }, { status: 503 });
    }

    throw error;
  }

  let event: RazorpayWebhookPayload;

  try {
    event = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid webhook JSON" }, { status: 400 });
  }

  const eventName = asString(event.event);
  const gatewayPayment = event.payload?.payment?.entity;

  if (!gatewayPayment) {
    return NextResponse.json({ success: true, ignored: "No payment entity" });
  }

  const razorpayPaymentId = asString(gatewayPayment.id);
  const razorpayOrderId = asString(gatewayPayment.order_id);

  await connectDB();

  let payment = razorpayOrderId ? await Payment.findOne({ razorpayOrderId }) : null;
  if (!payment && razorpayPaymentId) {
    payment = await Payment.findOne({ razorpayPaymentId });
  }

  if (!payment) {
    console.log("[Rainfall payment] Ignoring Razorpay webhook for unknown payment", {
      eventName,
      eventId,
      razorpayOrderId,
      razorpayPaymentId,
    });

    return NextResponse.json({ success: true, ignored: "Payment order was not found" });
  }

  if (eventId && getProcessedWebhookEventIds(payment).includes(eventId)) {
    return NextResponse.json({ success: true, duplicate: true });
  }

  if (eventName === "payment.captured" || asString(gatewayPayment.status) === "captured") {
    const user = await User.findById(payment.userId);

    if (!user) {
      await recordPaymentWebhookState(payment, "failed", gatewayPayment, eventId, "Payment captured but user was not found.");
      return NextResponse.json({ success: true, ignored: "User was not found" });
    }

    const result = await activateProSubscriptionFromPayment({
      clerkId: user.clerkId,
      customerEmail: user.email,
      customerName: user.name,
      razorpayOrderId: razorpayOrderId || payment.razorpayOrderId,
      razorpayPaymentId,
      amount: Number(gatewayPayment.amount ?? payment.amount),
      currency: asString(gatewayPayment.currency).toUpperCase() || payment.currency,
      method: asString(gatewayPayment.method) || null,
      gatewayResponse: {
        webhookEventId: eventId,
        webhookEvent: eventName,
        payment: gatewayPayment,
      },
    });

    await rememberWebhookEvent(result.payment, eventId);

    console.log("[Rainfall payment] Razorpay webhook activated subscription", {
      eventName,
      eventId,
      razorpayOrderId,
      razorpayPaymentId,
      subscriptionId: result.subscription._id.toString(),
    });

    return NextResponse.json({ success: true, status: "captured" });
  }

  if (eventName === "payment.authorized") {
    await recordPaymentWebhookState(payment, "authorized", gatewayPayment, eventId, "Payment authorized by Razorpay webhook.");
    return NextResponse.json({ success: true, status: "authorized" });
  }

  if (eventName === "payment.failed") {
    await recordPaymentWebhookState(payment, "failed", gatewayPayment, eventId, "Payment failed by Razorpay webhook.");
    return NextResponse.json({ success: true, status: "failed" });
  }

  await rememberWebhookEvent(payment, eventId);

  return NextResponse.json({ success: true, ignored: eventName || "Unknown event" });
}

async function recordPaymentWebhookState(
  payment: IPaymentDocument,
  status: PaymentStatus,
  gatewayPayment: RazorpayPaymentEntity,
  eventId: string,
  message: string
) {
  if (payment.status === "captured" && status !== "refunded" && status !== "partially_refunded") {
    await rememberWebhookEvent(payment, eventId);
    return;
  }

  payment.status = status;
  payment.razorpayPaymentId = asString(gatewayPayment.id) || payment.razorpayPaymentId;
  payment.method = asString(gatewayPayment.method) || payment.method || null;
  payment.gatewayResponse = {
    ...(payment.gatewayResponse ?? {}),
    lastWebhook: {
      eventId,
      payment: gatewayPayment,
    },
  };
  payment.timeline.push({
    status,
    at: new Date(),
    message,
    gatewayPayload: {
      eventId,
      payment: gatewayPayment,
    },
  });

  await rememberWebhookEvent(payment, eventId);
}

async function rememberWebhookEvent(payment: IPaymentDocument, eventId: string) {
  if (!eventId) {
    await payment.save();
    return;
  }

  const eventIds = getProcessedWebhookEventIds(payment);
  if (!eventIds.includes(eventId)) eventIds.push(eventId);

  payment.metadata = {
    ...(payment.metadata ?? {}),
    razorpayWebhookEventIds: eventIds,
  };
  payment.markModified("metadata");

  await payment.save();
}

function getProcessedWebhookEventIds(payment: IPaymentDocument) {
  const ids = payment.metadata?.razorpayWebhookEventIds;

  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}
