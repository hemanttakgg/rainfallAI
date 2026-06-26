import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { getGitHubSnapshotStatus } from "@/app/components/lib/github/githubScanner";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) return access.response;

    return NextResponse.json({ success: true, ...(await getGitHubSnapshotStatus(access.user._id)) });
  } catch (error) {
    console.error("GitHub repository snapshot error:", error);
    return NextResponse.json({ success: false, error: "Could not load GitHub repository scan" }, { status: 500 });
  }
}
