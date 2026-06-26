export type GitHubRepository = {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  default_branch: string;
  html_url: string;
  description?: string | null;
  language?: string | null;
  updated_at?: string;
  owner: { login: string };
};

export type GitHubUser = {
  id: number;
  login: string;
  avatar_url?: string | null;
};

export type GitHubTreeEntry = {
  path: string;
  mode: string;
  type: "blob" | "tree" | "commit";
  sha: string;
  size?: number;
};

export type GitHubPullRequest = {
  number: number;
  title: string;
  body?: string | null;
  html_url: string;
  state: string;
  draft?: boolean;
  updated_at: string;
  user?: { login?: string };
  base?: { ref?: string };
  head?: { ref?: string };
};

export type GitHubPullRequestFile = {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
};
