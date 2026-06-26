import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { disconnectGitHubConnection } from "@/app/components/lib/github/githubConnectionRepository";
import { deleteGitHubRepositorySnapshotsForUser } from "@/app/components/lib/github/githubSnapshotRepository";

export async function DELETE() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) return access.response;

    await Promise.all([
      deleteGitHubRepositorySnapshotsForUser(access.user._id),
      disconnectGitHubConnection(access.user._id),
    ]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("GitHub disconnect error:", error);
    return NextResponse.json({ success: false, error: "Could not disconnect GitHub" }, { status: 500 });
  }
}
