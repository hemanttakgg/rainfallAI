import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { activateProSubscriptionFromPromo } from "@/app/components/lib/entitlementService";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { code } = (await req.json()) as { code?: unknown };

    if (typeof code !== "string" || !code.trim()) {
      return NextResponse.json({ success: false, error: "Enter a promo code" }, { status: 400 });
    }

    const clerkUser = await currentUser();
    const customerEmail = clerkUser?.primaryEmailAddress?.emailAddress || undefined;
    const customerName =
      clerkUser?.fullName ||
      [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
      undefined;

    const result = await activateProSubscriptionFromPromo({
      clerkId: userId,
      promoCode: code,
      customerEmail,
      customerName,
    });

    return NextResponse.json({
      success: true,
      alreadyRedeemed: Boolean(result.alreadyRedeemed),
      plan: result.plan.code,
      subscriptionStatus: result.subscription?.status ?? "active",
      currentPeriodEnd: result.subscription?.currentPeriodEnd ?? null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not redeem promo code";
    const status = message.includes("5-user limit") || message.includes("Invalid promo") ? 400 : 500;

    return NextResponse.json({ success: false, error: message }, { status });
  }
}
