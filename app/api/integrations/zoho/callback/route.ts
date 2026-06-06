import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import { completeZohoOAuth } from "@/app/components/lib/zoho/zohoOAuthService";

export async function GET(req: NextRequest) {
  const appUrl = new URL("/dashboard", req.url);

  try {
    const { userId } = await auth();

    if (!userId) {
      appUrl.searchParams.set("zoho", "unauthorized");
      return NextResponse.redirect(appUrl);
    }

    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const error = req.nextUrl.searchParams.get("error");
    const accountsServer = req.nextUrl.searchParams.get("accounts-server");

    if (error) {
      appUrl.searchParams.set("zoho", "error");
      appUrl.searchParams.set("message", error);
      return NextResponse.redirect(appUrl);
    }

    if (!code || !state) {
      appUrl.searchParams.set("zoho", "error");
      appUrl.searchParams.set("message", "missing_oauth_callback_params");
      return NextResponse.redirect(appUrl);
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) {
      appUrl.searchParams.set("view", "connect-apps");
      appUrl.searchParams.set("zoho", "error");
      appUrl.searchParams.set("message", "Zoho CRM integration is available on Pro and Pro Yearly plans.");
      return NextResponse.redirect(appUrl);
    }

    const result = await completeZohoOAuth({
      clerkUserObjectId: access.user._id,
      code,
      state,
      accountsServer,
    });

    const redirectUrl = new URL(result.redirectPath, req.url);
    redirectUrl.searchParams.set("view", "connect-apps");
    redirectUrl.searchParams.set("zoho", "connected");

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error("Zoho callback error:", error);
    appUrl.searchParams.set("view", "connect-apps");
    appUrl.searchParams.set("zoho", "error");
    appUrl.searchParams.set(
      "message",
      error instanceof Error ? error.message : "zoho_callback_failed"
    );

    return NextResponse.redirect(appUrl);
  }
}
