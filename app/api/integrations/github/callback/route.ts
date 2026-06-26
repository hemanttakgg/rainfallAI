import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { completeGitHubOAuth } from "@/app/components/lib/github/githubOAuthService";

export async function GET(req: NextRequest) {
  const appUrl = new URL("/dashboard", req.url);

  try {
    const { userId } = await auth();
    if (!userId) {
      appUrl.searchParams.set("github", "unauthorized");
      return NextResponse.redirect(appUrl);
    }

    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const oauthError = req.nextUrl.searchParams.get("error");
    if (oauthError) {
      appUrl.searchParams.set("github", "error");
      appUrl.searchParams.set("message", oauthError);
      return NextResponse.redirect(appUrl);
    }
    if (!code || !state) {
      appUrl.searchParams.set("github", "error");
      appUrl.searchParams.set("message", "missing_oauth_callback_params");
      return NextResponse.redirect(appUrl);
    }

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) {
      appUrl.searchParams.set("view", "connect-apps");
      appUrl.searchParams.set("github", "error");
      appUrl.searchParams.set("message", "GitHub repository integration is available on Pro and Pro Yearly plans.");
      return NextResponse.redirect(appUrl);
    }

    const result = await completeGitHubOAuth({ userId: access.user._id, code, state });
    const redirectUrl = new URL(result.redirectPath, req.url);
    redirectUrl.searchParams.set("view", "connect-apps");
    redirectUrl.searchParams.set("github", "connected");
    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error("GitHub callback error:", error);
    appUrl.searchParams.set("view", "connect-apps");
    appUrl.searchParams.set("github", "error");
    appUrl.searchParams.set("message", error instanceof Error ? error.message : "github_callback_failed");
    return NextResponse.redirect(appUrl);
  }
}
