import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { getAccessSnapshot } from "@/app/components/lib/entitlementService";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const snapshot = await getAccessSnapshot(userId);
  return NextResponse.json(snapshot);
}
