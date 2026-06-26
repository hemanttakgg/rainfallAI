import type { Types } from "mongoose";

import { getGitHubConnectionByUserId } from "@/app/components/lib/github/githubConnectionRepository";
import { getLatestGitHubRepositorySnapshotForRepository } from "@/app/components/lib/github/githubSnapshotRepository";
import type { GitHubPullRequestContext, GitHubSourceFile } from "@/app/components/lib/github/githubScanner";

const MAX_DOCUMENTATION_SOURCE_CHARS = 150_000;

export async function buildGitHubDocumentationSource(userId: Types.ObjectId) {
  const connection = await getGitHubConnectionByUserId(userId);
  if (!connection?.selectedRepository || connection.status !== "connected") {
    throw new Error("Select and scan a GitHub repository before generating documentation");
  }

  const snapshot = await getLatestGitHubRepositorySnapshotForRepository({
    userId,
    repositoryId: connection.selectedRepository.repositoryId,
  });
  if (!snapshot) throw new Error("Scan a GitHub repository before generating documentation");

  const data = snapshot.data as {
    repository?: { description?: string | null; language?: string | null; htmlUrl?: string | null; private?: boolean };
    sourceFiles?: GitHubSourceFile[];
    pullRequests?: GitHubPullRequestContext[];
  };
  const lines = [
    `GitHub repository documentation source for ${snapshot.repositoryFullName}`,
    "",
    "Repository overview:",
    `- Default branch: ${snapshot.defaultBranch}`,
    `- Repository URL: ${data.repository?.htmlUrl || "Not available"}`,
    `- Private repository: ${data.repository?.private ? "Yes" : "No"}`,
    `- Description: ${data.repository?.description || "Not provided"}`,
    `- Primary language: ${data.repository?.language || "Not reported by GitHub"}`,
    `- Scan completed at: ${snapshot.scanCompletedAt.toISOString()}`,
    `- Repository files discovered: ${snapshot.summary.repositoryFiles}`,
    `- Source files captured: ${snapshot.summary.sourceFiles}`,
    `- Open pull requests: ${snapshot.summary.openPullRequests}`,
    "",
    "Changes since the prior Rainfall scan:",
    `- Added files: ${snapshot.changes.addedFiles.length ? snapshot.changes.addedFiles.join(", ") : "None"}`,
    `- Modified files: ${snapshot.changes.changedFiles.length ? snapshot.changes.changedFiles.join(", ") : "None"}`,
    `- Removed files: ${snapshot.changes.removedFiles.length ? snapshot.changes.removedFiles.join(", ") : "None"}`,
  ];

  if (snapshot.warnings.length) {
    lines.push("", "Scan warnings:", ...snapshot.warnings.map((warning) => `- ${warning}`));
  }

  const pullRequests = data.pullRequests ?? [];
  lines.push("", "Open pull requests:");
  if (!pullRequests.length) {
    lines.push("- No open pull requests were captured.");
  } else {
    for (const pullRequest of pullRequests) {
      lines.push(
        `- #${pullRequest.number}: ${pullRequest.title} (${pullRequest.draft ? "draft" : pullRequest.state}) | ${pullRequest.headBranch || "unknown"} -> ${pullRequest.baseBranch || "unknown"}`,
        `  Files: ${pullRequest.files.map((file) => `${file.path} (${file.status}, +${file.additions}/-${file.deletions})`).join(", ") || "not available"}`
      );
    }
  }

  lines.push("", "Captured source files:");
  for (const file of data.sourceFiles ?? []) {
    lines.push("", `## File: ${file.path}`, `Language: ${file.language}`, "```", file.content, "```");
    if (lines.join("\n").length > MAX_DOCUMENTATION_SOURCE_CHARS) {
      lines.push("", "[Source limit reached. This documentation is based on the highest-priority files captured by the scan.]");
      break;
    }
  }

  lines.push(
    "",
    "Documentation generation instructions:",
    "- Explain the actual architecture, entry points, modules, runtime flows, data boundaries, and dependencies evidenced by the source.",
    "- Include a repository inventory and an open pull request/change-impact section.",
    "- Cite file paths for important claims and do not invent implementation details that are not present in the scanned source.",
    "- State when coverage is incomplete because a file was not captured or GitHub could not return it."
  );

  const source = lines.join("\n");
  return source.length > MAX_DOCUMENTATION_SOURCE_CHARS
    ? `${source.slice(0, MAX_DOCUMENTATION_SOURCE_CHARS)}\n\n[Repository source truncated.]`
    : source;
}
