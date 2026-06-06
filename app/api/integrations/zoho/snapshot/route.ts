import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import { getZohoCrmSnapshotStatus } from "@/app/components/lib/zoho/zohoCrmScanner";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    const status = await getZohoCrmSnapshotStatus(access.user._id);

    return NextResponse.json({
      success: true,
      ...status,
    });
  } catch (error) {
    console.error("Zoho CRM snapshot status error:", error);

    return NextResponse.json(
      { success: false, error: "Could not load Zoho CRM snapshot" },
      { status: 500 }
    );
  }
}
