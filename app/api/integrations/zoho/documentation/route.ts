import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import { buildZohoCrmDocumentationMarkdown } from "@/app/components/lib/zoho/zohoCrmDocumentation";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    const markdown = await buildZohoCrmDocumentationMarkdown(access.user._id);

    return NextResponse.json({
      success: true,
      markdown,
    });
  } catch (error) {
    console.error("Zoho CRM documentation error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Could not generate Zoho CRM documentation",
      },
      { status: 500 }
    );
  }
}
