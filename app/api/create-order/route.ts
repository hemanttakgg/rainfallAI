import Razorpay from "razorpay";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectDB } from "@/app/components/lib/mongodb";
import { ensureDefaultPlans, getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";
import Payment from "@/app/models/Payment";
import Plan from "@/app/models/Plan";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  await ensureDefaultPlans();

  const user = await getOrCreateUserByClerkId(userId);
  const proPlan = await Plan.findOne({ code: "pro", isActive: true }).sort({ version: -1 });

  if (!proPlan) {
    return NextResponse.json({ error: "Pro plan is not configured" }, { status: 500 });
  }

  const monthlyPrice = proPlan.prices.find((price) => price.interval === "month" && price.active);
  const amount = monthlyPrice?.amount ?? 290000;
  const currency = monthlyPrice?.currency ?? "INR";

  const order = await razorpay.orders.create({
    amount,
    currency,
    receipt: `rainfall_${Date.now()}`,
    notes: {
      userId: user._id.toString(),
      planId: proPlan._id.toString(),
      planCode: proPlan.code,
    },
  });

  await Payment.findOneAndUpdate(
    { razorpayOrderId: order.id },
    {
      $setOnInsert: {
        userId: user._id,
        planId: proPlan._id,
        provider: "razorpay",
        razorpayOrderId: order.id,
        amount,
        currency,
        status: "created",
        invoice: { taxAmount: 0, metadata: {} },
        metadata: { receipt: order.receipt },
        gatewayResponse: order,
        timeline: [
          {
            status: "created",
            at: new Date(),
            message: "Razorpay order created for Pro checkout.",
            gatewayPayload: order,
          },
        ],
      },
    },
    { upsert: true, runValidators: true }
  );

  return NextResponse.json(order);
}
