import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { getGitHubConnectionByUserId, toGitHubStatusResponse } from "@/app/components/lib/github/githubConnectionRepository";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) return access.response;

    const connection = await getGitHubConnectionByUserId(access.user._id);
    return NextResponse.json({ success: true, ...toGitHubStatusResponse(connection) });
  } catch (error) {
    console.error("GitHub status error:", error);
    return NextResponse.json({ success: false, error: "Could not load GitHub connection" }, { status: 500 });
  }
}
