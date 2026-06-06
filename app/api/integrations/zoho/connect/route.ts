import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import { createZohoAuthorizationUrl } from "@/app/components/lib/zoho/zohoOAuthService";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    const body = (await req.json().catch(() => ({}))) as { redirectPath?: unknown };
    const { authorizationUrl } = await createZohoAuthorizationUrl({
      userId: access.user._id,
      redirectPath: typeof body.redirectPath === "string" ? body.redirectPath : "/dashboard",
    });

    return NextResponse.json({
      success: true,
      authorizationUrl,
    });
  } catch (error) {
    console.error("Zoho connect error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Could not start Zoho CRM connection",
      },
      { status: 500 }
    );
  }
}
