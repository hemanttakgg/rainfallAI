import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { buildGitHubDocumentationSource } from "@/app/components/lib/github/githubDocumentation";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) return access.response;

    return NextResponse.json({ success: true, source: await buildGitHubDocumentationSource(access.user._id) });
  } catch (error) {
    console.error("GitHub documentation source error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not prepare GitHub documentation" },
      { status: 500 }
    );
  }
}
