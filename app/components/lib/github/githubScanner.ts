import type { Types } from "mongoose";

import {
  getGitHubAccessToken,
  getGitHubFileContent,
  getGitHubPullRequestFiles,
  getGitHubRepository,
  getGitHubRepositoryTree,
  getOpenGitHubPullRequests,
} from "@/app/components/lib/github/githubApiClient";
import { getGitHubConnectionByUserId, updateGitHubLastScannedAt } from "@/app/components/lib/github/githubConnectionRepository";
import {
  createGitHubRepositorySnapshot,
  getLatestGitHubRepositorySnapshotForRepository,
} from "@/app/components/lib/github/githubSnapshotRepository";
import type { GitHubPullRequest, GitHubPullRequestFile, GitHubTreeEntry } from "@/app/components/lib/github/types";

const MAX_TREE_ENTRIES = 8_000;
const MAX_SOURCE_FILES = 48;
const MAX_FILE_BYTES = 40_000;
const MAX_TOTAL_SOURCE_CHARS = 240_000;
const MAX_PULL_REQUESTS = 12;
const MAX_PULL_REQUEST_FILES = 24;

const SOURCE_EXTENSIONS = new Set([
  "ts", "tsx", "js", "jsx", "mjs", "cjs", "json", "md", "mdx", "yml", "yaml",
  "py", "java", "cs", "go", "rs", "rb", "php", "swift", "kt", "kts", "sql", "html",
  "css", "scss", "prisma", "graphql", "gql", "sh", "bash", "dockerfile",
]);

const EXCLUDED_PATH_PARTS = new Set([
  "node_modules", ".git", ".next", "dist", "build", "coverage", "vendor", ".turbo", ".cache",
]);

export type GitHubSourceFile = {
  path: string;
  sha: string;
  size: number;
  language: string;
  content: string;
};

export type GitHubPullRequestContext = {
  number: number;
  title: string;
  body: string | null;
  htmlUrl: string;
  state: string;
  draft: boolean;
  updatedAt: string;
  author: string | null;
  baseBranch: string | null;
  headBranch: string | null;
  files: Array<{
    path: string;
    status: string;
    additions: number;
    deletions: number;
    changes: number;
  }>;
};

export async function scanGitHubRepository(userId: Types.ObjectId) {
  const scanStartedAt = new Date();
  const { connection, accessToken } = await getGitHubAccessToken(userId);
  const selected = connection.selectedRepository;
  if (!selected) throw new Error("Select a GitHub repository before scanning");

  const [repository, treeResult, pullRequests, previousSnapshot] = await Promise.all([
    getGitHubRepository({ owner: selected.owner, name: selected.name, accessToken }),
    getGitHubRepositoryTree({
      owner: selected.owner,
      name: selected.name,
      branch: selected.defaultBranch,
      accessToken,
    }),
    getOpenGitHubPullRequests({ owner: selected.owner, name: selected.name, accessToken }),
    getLatestGitHubRepositorySnapshotForRepository({ userId, repositoryId: selected.repositoryId }),
  ]);

  const warnings: string[] = [];
  const scanErrors: string[] = [];
  const tree = (treeResult.tree ?? []).filter((entry) => entry.type === "blob");
  if (treeResult.truncated) warnings.push("GitHub truncated the recursive repository tree; the scan used the available entries.");
  if (tree.length > MAX_TREE_ENTRIES) warnings.push(`Repository has more than ${MAX_TREE_ENTRIES.toLocaleString()} files; only the highest-priority files were considered.`);

  const candidateFiles = tree
    .slice(0, MAX_TREE_ENTRIES)
    .filter(isSourceFile)
    .filter((entry) => (entry.size ?? 0) <= MAX_FILE_BYTES)
    .sort((a, b) => scoreSourceFile(b.path) - scoreSourceFile(a.path))
    .slice(0, MAX_SOURCE_FILES);

  const sourceFiles = await fetchSourceFiles({
    candidates: candidateFiles,
    owner: selected.owner,
    name: selected.name,
    branch: selected.defaultBranch,
    accessToken,
    warnings,
  });

  const pullRequestContext = await fetchPullRequestContext({
    pullRequests: pullRequests.slice(0, MAX_PULL_REQUESTS),
    owner: selected.owner,
    name: selected.name,
    accessToken,
    warnings,
  });

  const changes = calculateChanges(previousSnapshot?.data as { sourceFiles?: GitHubSourceFile[] } | undefined, sourceFiles);
  const snapshot = await createGitHubRepositorySnapshot({
    userId,
    githubConnectionId: connection._id,
    repositoryId: String(repository.id),
    repositoryFullName: repository.full_name,
    repositoryOwner: repository.owner.login,
    repositoryName: repository.name,
    defaultBranch: repository.default_branch,
    commitSha: treeResult.sha ?? null,
    status: "completed",
    summary: {
      repositoryFiles: tree.length,
      sourceFiles: sourceFiles.length,
      openPullRequests: pullRequestContext.length,
      changedFiles: changes.addedFiles.length + changes.changedFiles.length + changes.removedFiles.length,
      warnings: warnings.length,
    },
    changes,
    data: {
      repository: {
        description: repository.description ?? null,
        language: repository.language ?? null,
        htmlUrl: repository.html_url,
        private: Boolean(repository.private),
        updatedAt: repository.updated_at ?? null,
      },
      sourceFiles,
      pullRequests: pullRequestContext,
    },
    warnings,
    scanErrors,
    scanStartedAt,
    scanCompletedAt: new Date(),
  });

  await updateGitHubLastScannedAt(userId);
  return snapshot;
}

export async function getGitHubSnapshotStatus(userId: Types.ObjectId) {
  const connection = await getGitHubConnectionByUserId(userId);
  const selectedRepository = connection?.status === "connected" ? connection.selectedRepository : null;
  if (!selectedRepository) return { hasSnapshot: false, snapshot: null };

  const snapshot = await getLatestGitHubRepositorySnapshotForRepository({
    userId,
    repositoryId: selectedRepository.repositoryId,
  });
  if (!snapshot) return { hasSnapshot: false, snapshot: null };

  return {
    hasSnapshot: true,
    snapshot: {
      id: snapshot._id.toString(),
      repositoryFullName: snapshot.repositoryFullName,
      status: snapshot.status,
      summary: snapshot.summary,
      changes: snapshot.changes,
      warnings: snapshot.warnings,
      scanErrors: snapshot.scanErrors,
      scanStartedAt: snapshot.scanStartedAt.toISOString(),
      scanCompletedAt: snapshot.scanCompletedAt.toISOString(),
    },
  };
}

async function fetchSourceFiles(input: {
  candidates: GitHubTreeEntry[];
  owner: string;
  name: string;
  branch: string;
  accessToken: string;
  warnings: string[];
}) {
  const sourceFiles: GitHubSourceFile[] = [];
  let usedChars = 0;

  for (const entry of input.candidates) {
    if (usedChars >= MAX_TOTAL_SOURCE_CHARS) {
      input.warnings.push("Source capture reached its size limit; ask chat about a specific file after refreshing the repository scan.");
      break;
    }

    try {
      const file = await getGitHubFileContent({
        owner: input.owner,
        name: input.name,
        path: entry.path,
        branch: input.branch,
        accessToken: input.accessToken,
      });
      if (!file || !isTextContent(file.content)) continue;

      const remaining = MAX_TOTAL_SOURCE_CHARS - usedChars;
      const content = file.content.length > remaining ? file.content.slice(0, remaining) : file.content;
      sourceFiles.push({
        path: entry.path,
        sha: file.sha || entry.sha,
        size: file.size || entry.size || 0,
        language: getLanguage(entry.path),
        content,
      });
      usedChars += content.length;
    } catch (error) {
      input.warnings.push(`Could not read ${entry.path}: ${error instanceof Error ? error.message : "GitHub request failed"}`);
    }
  }

  return sourceFiles;
}

async function fetchPullRequestContext(input: {
  pullRequests: GitHubPullRequest[];
  owner: string;
  name: string;
  accessToken: string;
  warnings: string[];
}) {
  const result: GitHubPullRequestContext[] = [];

  for (const pullRequest of input.pullRequests) {
    let files: GitHubPullRequestFile[] = [];
    try {
      files = await getGitHubPullRequestFiles({
        owner: input.owner,
        name: input.name,
        pullNumber: pullRequest.number,
        accessToken: input.accessToken,
      });
    } catch (error) {
      input.warnings.push(`Could not list files for pull request #${pullRequest.number}: ${error instanceof Error ? error.message : "GitHub request failed"}`);
    }

    result.push({
      number: pullRequest.number,
      title: pullRequest.title,
      body: pullRequest.body?.slice(0, 4_000) ?? null,
      htmlUrl: pullRequest.html_url,
      state: pullRequest.state,
      draft: Boolean(pullRequest.draft),
      updatedAt: pullRequest.updated_at,
      author: pullRequest.user?.login ?? null,
      baseBranch: pullRequest.base?.ref ?? null,
      headBranch: pullRequest.head?.ref ?? null,
      files: files.slice(0, MAX_PULL_REQUEST_FILES).map((file) => ({
        path: file.filename,
        status: file.status,
        additions: file.additions,
        deletions: file.deletions,
        changes: file.changes,
      })),
    });
  }

  return result;
}

function calculateChanges(previous: { sourceFiles?: GitHubSourceFile[] } | undefined, current: GitHubSourceFile[]) {
  if (!previous?.sourceFiles?.length) {
    return { addedFiles: current.map((file) => file.path), changedFiles: [], removedFiles: [] };
  }

  const previousByPath = new Map(previous.sourceFiles.map((file) => [file.path, file]));
  const currentByPath = new Map(current.map((file) => [file.path, file]));
  const addedFiles = current.filter((file) => !previousByPath.has(file.path)).map((file) => file.path);
  const changedFiles = current
    .filter((file) => {
      const previousFile = previousByPath.get(file.path);
      return previousFile && previousFile.sha !== file.sha;
    })
    .map((file) => file.path);
  const removedFiles = previous.sourceFiles.filter((file) => !currentByPath.has(file.path)).map((file) => file.path);

  return { addedFiles, changedFiles, removedFiles };
}

function isSourceFile(entry: GitHubTreeEntry) {
  if (!entry.path || entry.path.split("/").some((part) => EXCLUDED_PATH_PARTS.has(part))) return false;
  const fileName = entry.path.split("/").at(-1)?.toLowerCase() || "";
  if (["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lockb"].includes(fileName)) return false;
  if (fileName === "dockerfile" || fileName === "makefile" || fileName === ".gitignore") return true;
  const extension = fileName.includes(".") ? fileName.split(".").at(-1) || "" : "";
  return SOURCE_EXTENSIONS.has(extension);
}

function scoreSourceFile(path: string) {
  const normalized = path.toLowerCase();
  let score = 0;
  if (/^(readme|architecture|docs?|contributing)/.test(normalized)) score += 100;
  if (/^(package\.json|next\.config|tsconfig|dockerfile|docker-compose|prisma\/schema)/.test(normalized)) score += 90;
  if (/^(app|src|pages|server|api|lib|components|services|backend)\//.test(normalized)) score += 60;
  if (/(route|controller|service|model|schema|config|middleware|auth|workflow)/.test(normalized)) score += 25;
  if (/(__tests__|\.test\.|\.spec\.)/.test(normalized)) score -= 30;
  return score - Math.min(path.length / 100, 10);
}

function getLanguage(path: string) {
  const fileName = path.split("/").at(-1)?.toLowerCase() || "";
  if (fileName === "dockerfile") return "dockerfile";
  if (fileName === "makefile") return "makefile";
  const extension = fileName.split(".").at(-1) || "text";
  const languageByExtension: Record<string, string> = {
    ts: "typescript", tsx: "tsx", js: "javascript", jsx: "jsx", mjs: "javascript", cjs: "javascript",
    yml: "yaml", py: "python", cs: "csharp", rb: "ruby", rs: "rust", kt: "kotlin", kts: "kotlin",
    md: "markdown", mdx: "mdx", prisma: "prisma", sh: "bash", bash: "bash",
  };
  return languageByExtension[extension] || extension;
}

function isTextContent(value: string) {
  return !value.includes("\u0000");
}
