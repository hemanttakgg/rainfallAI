import crypto from "crypto";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/app/components/lib/mongodb";
import { activateProSubscriptionFromPayment, getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";
import Payment from "@/app/models/Payment";

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Rainfall payment] Verifying payment", {
      clerkId: userId,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      hasSignature: Boolean(razorpay_signature),
    });

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      console.log("[Rainfall payment] Signature verification failed", {
        clerkId: userId,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      });

      await connectDB();
      const user = await getOrCreateUserByClerkId(userId);
      await Payment.findOneAndUpdate(
        { userId: user._id, razorpayOrderId: razorpay_order_id, status: { $ne: "captured" } },
        {
          $set: {
            status: "failed",
            razorpayPaymentId: razorpay_payment_id,
            gatewayResponse: {
              razorpay_order_id,
              razorpay_payment_id,
              signatureError: "Invalid payment signature",
            },
          },
          $push: {
            timeline: {
              status: "failed",
              at: new Date(),
              message: "Payment signature verification failed.",
              gatewayPayload: {
                razorpay_order_id,
                razorpay_payment_id,
              },
            },
          },
        },
        { runValidators: true }
      );

      return NextResponse.json({ success: false, error: "Invalid payment signature" }, { status: 400 });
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
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      amount: 0,
      currency: "INR",
      gatewayResponse: {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      },
    });

    console.log("[Rainfall payment] Payment verified and subscription activated", {
      clerkId: userId,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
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
    console.error("Razorpay verify error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
