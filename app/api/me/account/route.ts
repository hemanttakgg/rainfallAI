import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { getAccessSnapshot, getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";
import Payment from "@/app/models/Payment";
import Subscription from "@/app/models/Subscription";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [snapshot, user] = await Promise.all([
    getAccessSnapshot(userId),
    getOrCreateUserByClerkId(userId),
  ]);

  const [subscription, recentPayments] = await Promise.all([
    Subscription.findOne({ userId: user._id })
      .sort({ updatedAt: -1 })
      .lean(),
    Payment.find({ userId: user._id, status: { $in: ["captured", "failed", "refunded", "partially_refunded"] } })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  return NextResponse.json({
    ...snapshot,
    billing: {
      subscription: subscription
        ? {
            status: subscription.status,
            billingInterval: subscription.billingInterval,
            provider: subscription.provider,
            currentPeriodStart: subscription.currentPeriodStart,
            currentPeriodEnd: subscription.currentPeriodEnd,
            nextBillingAt: subscription.nextBillingAt,
            cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          }
        : null,
      payments: recentPayments.map((payment) => ({
        id: payment._id.toString(),
        provider: payment.provider,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        signatureVerified: payment.razorpaySignatureVerified,
        invoiceNumber: payment.invoice?.number ?? null,
        createdAt: payment.createdAt,
      })),
    },
  });
}
