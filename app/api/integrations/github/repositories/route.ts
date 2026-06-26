import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { getGitHubAccessToken, listGitHubRepositories } from "@/app/components/lib/github/githubApiClient";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) return access.response;

    const { accessToken } = await getGitHubAccessToken(access.user._id);
    const repositories = await listGitHubRepositories(accessToken);
    return NextResponse.json({ success: true, repositories });
  } catch (error) {
    console.error("GitHub repository list error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not load GitHub repositories" },
      { status: 500 }
    );
  }
}
