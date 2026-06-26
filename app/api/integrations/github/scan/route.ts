import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { scanGitHubRepository } from "@/app/components/lib/github/githubScanner";

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) return access.response;

    const snapshot = await scanGitHubRepository(access.user._id);
    return NextResponse.json({
      success: true,
      snapshot: {
        id: snapshot._id.toString(),
        repositoryFullName: snapshot.repositoryFullName,
        summary: snapshot.summary,
        changes: snapshot.changes,
        warnings: snapshot.warnings,
        scanErrors: snapshot.scanErrors,
        scanCompletedAt: snapshot.scanCompletedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("GitHub repository scan error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not scan GitHub repository" },
      { status: 500 }
    );
  }
}
