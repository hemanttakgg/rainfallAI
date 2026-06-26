import type { Types } from "mongoose";

import { decryptIntegrationToken } from "@/app/components/lib/zoho/encryption";
import { getGitHubConnectionByUserId } from "@/app/components/lib/github/githubConnectionRepository";
import type {
  GitHubPullRequest,
  GitHubPullRequestFile,
  GitHubRepository,
  GitHubTreeEntry,
} from "@/app/components/lib/github/types";

const GITHUB_API_URL = "https://api.github.com";

export async function getGitHubAccessToken(userId: Types.ObjectId) {
  const connection = await getGitHubConnectionByUserId(userId);
  if (!connection || connection.status !== "connected" || !connection.encryptedAccessToken) {
    throw new Error("Connect GitHub before reading repositories");
  }

  return {
    connection,
    accessToken: decryptIntegrationToken(connection.encryptedAccessToken),
  };
}

export async function listGitHubRepositories(accessToken: string) {
  const repositories = await githubRequest<GitHubRepository[]>(
    "/user/repos?affiliation=owner,collaborator,organization_member&sort=updated&direction=desc&per_page=100",
    accessToken
  );

  return repositories
    .filter((repository) => repository.default_branch && repository.owner?.login)
    .map((repository) => ({
      repositoryId: String(repository.id),
      owner: repository.owner.login,
      name: repository.name,
      fullName: repository.full_name,
      private: Boolean(repository.private),
      defaultBranch: repository.default_branch,
      htmlUrl: repository.html_url,
      description: repository.description ?? null,
      language: repository.language ?? null,
      updatedAt: repository.updated_at ?? null,
    }));
}

export async function getGitHubRepository(input: { owner: string; name: string; accessToken: string }) {
  return githubRequest<GitHubRepository>(
    `/repos/${encodeURIComponent(input.owner)}/${encodeURIComponent(input.name)}`,
    input.accessToken
  );
}

export async function getGitHubRepositoryTree(input: {
  owner: string;
  name: string;
  branch: string;
  accessToken: string;
}) {
  return githubRequest<{ sha?: string; truncated?: boolean; tree?: GitHubTreeEntry[] }>(
    `/repos/${encodeURIComponent(input.owner)}/${encodeURIComponent(input.name)}/git/trees/${encodeURIComponent(input.branch)}?recursive=1`,
    input.accessToken
  );
}

export async function getGitHubFileContent(input: {
  owner: string;
  name: string;
  path: string;
  branch: string;
  accessToken: string;
}) {
  const data = await githubRequest<{ content?: string; encoding?: string; size?: number; sha?: string }>(
    `/repos/${encodeURIComponent(input.owner)}/${encodeURIComponent(input.name)}/contents/${input.path
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/")}?ref=${encodeURIComponent(input.branch)}`,
    input.accessToken
  );

  if (!data.content || data.encoding !== "base64") return null;

  return {
    content: Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf8"),
    size: data.size ?? 0,
    sha: data.sha ?? "",
  };
}

export async function getOpenGitHubPullRequests(input: {
  owner: string;
  name: string;
  accessToken: string;
}) {
  return githubRequest<GitHubPullRequest[]>(
    `/repos/${encodeURIComponent(input.owner)}/${encodeURIComponent(input.name)}/pulls?state=open&sort=updated&direction=desc&per_page=20`,
    input.accessToken
  );
}

export async function getGitHubPullRequestFiles(input: {
  owner: string;
  name: string;
  pullNumber: number;
  accessToken: string;
}) {
  return githubRequest<GitHubPullRequestFile[]>(
    `/repos/${encodeURIComponent(input.owner)}/${encodeURIComponent(input.name)}/pulls/${input.pullNumber}/files?per_page=100`,
    input.accessToken
  );
}

async function githubRequest<T>(path: string, accessToken: string): Promise<T> {
  const response = await fetch(new URL(path, GITHUB_API_URL), {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Rainfall-Docs",
    },
    cache: "no-store",
  });
  const data = (await response.json().catch(() => null)) as (T & { message?: string }) | null;

  if (!response.ok || !data) {
    throw new Error(data?.message || `GitHub request failed (${response.status})`);
  }

  return data;
}
