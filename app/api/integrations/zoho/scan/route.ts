import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import { scanZohoCrm } from "@/app/components/lib/zoho/zohoCrmScanner";

export async function POST() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    const snapshot = await scanZohoCrm(access.user._id);

    return NextResponse.json({
      success: true,
      snapshot: {
        id: snapshot._id.toString(),
        status: snapshot.status,
        summary: snapshot.summary,
        warnings: snapshot.warnings,
        scanErrors: snapshot.scanErrors,
        scanCompletedAt: snapshot.scanCompletedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Zoho CRM scan error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Could not scan Zoho CRM",
      },
      { status: 500 }
    );
  }
}
