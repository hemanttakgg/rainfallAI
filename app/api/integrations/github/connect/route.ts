import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { createGitHubAuthorizationUrl } from "@/app/components/lib/github/githubOAuthService";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) return access.response;

    const body = (await req.json().catch(() => ({}))) as { redirectPath?: unknown };
    const { authorizationUrl } = await createGitHubAuthorizationUrl({
      userId: access.user._id,
      redirectPath: typeof body.redirectPath === "string" ? body.redirectPath : "/dashboard",
    });

    return NextResponse.json({ success: true, authorizationUrl });
  } catch (error) {
    console.error("GitHub connect error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not start GitHub connection" },
      { status: 500 }
    );
  }
}
