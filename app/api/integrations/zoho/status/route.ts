import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import {
  getZohoConnectionByUserId,
  toZohoStatusResponse,
} from "@/app/components/lib/zoho/zohoConnectionRepository";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    const connection = await getZohoConnectionByUserId(access.user._id);

    return NextResponse.json({
      success: true,
      ...toZohoStatusResponse(connection),
    });
  } catch (error) {
    console.error("Zoho status error:", error);
    return NextResponse.json(
      { success: false, error: "Could not load Zoho CRM connection" },
      { status: 500 }
    );
  }
}
