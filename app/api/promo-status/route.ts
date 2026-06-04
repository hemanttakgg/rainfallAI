import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectDB } from "@/app/components/lib/mongodb";
import { getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";
import Payment from "@/app/models/Payment";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ redeemed: false }, { status: 200 });
  }

  await connectDB();
  const user = await getOrCreateUserByClerkId(userId);
  const redeemed = await Payment.exists({
    userId: user._id,
    status: "captured",
    "metadata.promoCode": "SOFTILY",
  });

  return NextResponse.json({ redeemed: Boolean(redeemed) });
}
