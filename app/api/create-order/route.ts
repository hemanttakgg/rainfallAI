import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectDB } from "@/app/components/lib/mongodb";
import { ensureDefaultPlans, getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";
import { getRazorpayClient, RazorpayConfigurationError } from "@/app/components/lib/razorpay";
import Payment, { ensurePaymentIndexes } from "@/app/models/Payment";
import Plan from "@/app/models/Plan";

type CheckoutInterval = "month" | "year";

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const razorpay = getRazorpayClient();

    await connectDB();
    await ensureDefaultPlans();
    await ensurePaymentIndexes();

    const body = (await req.json().catch(() => ({}))) as { interval?: unknown };
    const billingInterval: CheckoutInterval = body.interval === "year" ? "year" : "month";

    const user = await getOrCreateUserByClerkId(userId);
    const proPlan = await Plan.findOne({ code: "pro", isActive: true }).sort({ version: -1 });

    if (!proPlan) {
      return NextResponse.json({ error: "Pro plan is not configured" }, { status: 500 });
    }

    const selectedPrice = proPlan.prices.find((price) => price.interval === billingInterval && price.active);
    const amount = selectedPrice?.amount ?? (billingInterval === "year" ? 2900000 : 290000);
    const currency = selectedPrice?.currency ?? "INR";

    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt: `rainfall_${billingInterval}_${Date.now()}`,
      notes: {
        userId: user._id.toString(),
        planId: proPlan._id.toString(),
        planCode: proPlan.code,
        billingInterval,
      },
    });

    console.log("[Rainfall payment] Razorpay order created", {
      clerkId: userId,
      userDbId: user._id.toString(),
      planId: proPlan._id.toString(),
      billingInterval,
      razorpayOrderId: order.id,
      amount,
      currency,
      receipt: order.receipt,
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
          metadata: { receipt: order.receipt, billingInterval },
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

    console.log("[Rainfall payment] Payment order saved", {
      clerkId: userId,
      userDbId: user._id.toString(),
      razorpayOrderId: order.id,
      status: "created",
      billingInterval,
    });

    return NextResponse.json(order);
  } catch (error) {
    if (error instanceof RazorpayConfigurationError) {
      console.error("[Rainfall payment] Razorpay configuration error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 503 });
    }

    console.error("[Rainfall payment] Could not create Razorpay order:", error);
    return NextResponse.json({ error: "Could not start checkout" }, { status: 500 });
  }
}
