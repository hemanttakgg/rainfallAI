import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import { buildZohoCrmDocumentationSource } from "@/app/components/lib/zoho/zohoCrmDocumentation";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    const source = await buildZohoCrmDocumentationSource(access.user._id);

    return NextResponse.json({
      success: true,
      source,
    });
  } catch (error) {
    console.error("Zoho CRM documentation source error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Could not build Zoho CRM documentation source",
      },
      { status: 500 }
    );
  }
}
