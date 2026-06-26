import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireGitHubAccess } from "@/app/components/lib/github/githubAccess";
import { getGitHubAccessToken, listGitHubRepositories } from "@/app/components/lib/github/githubApiClient";
import { selectGitHubRepository } from "@/app/components/lib/github/githubConnectionRepository";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const access = await requireGitHubAccess(userId);
    if (!access.allowed) return access.response;

    const body = (await req.json().catch(() => ({}))) as { fullName?: unknown };
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    if (!fullName) return NextResponse.json({ success: false, error: "Choose a repository" }, { status: 400 });

    const { accessToken } = await getGitHubAccessToken(access.user._id);
    const repository = (await listGitHubRepositories(accessToken)).find((item) => item.fullName === fullName);
    if (!repository) return NextResponse.json({ success: false, error: "Repository is not available to this GitHub account" }, { status: 404 });

    await selectGitHubRepository({
      userId: access.user._id,
      repository: {
        repositoryId: repository.repositoryId,
        owner: repository.owner,
        name: repository.name,
        fullName: repository.fullName,
        private: repository.private,
        defaultBranch: repository.defaultBranch,
        htmlUrl: repository.htmlUrl,
      },
    });

    return NextResponse.json({ success: true, repository });
  } catch (error) {
    console.error("GitHub repository selection error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not select GitHub repository" },
      { status: 500 }
    );
  }
}
