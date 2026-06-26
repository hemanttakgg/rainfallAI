import crypto from "node:crypto";

import type { Types } from "mongoose";

import { connectDB } from "@/app/components/lib/mongodb";
import { encryptIntegrationToken } from "@/app/components/lib/zoho/encryption";
import { upsertGitHubConnection } from "@/app/components/lib/github/githubConnectionRepository";
import type { GitHubUser } from "@/app/components/lib/github/types";
import GitHubOAuthState from "@/app/models/GitHubOAuthState";

const STATE_TTL_MS = 10 * 60 * 1000;
const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
const GITHUB_API_URL = "https://api.github.com";
const DEFAULT_SCOPES = ["read:user", "repo"];

export async function createGitHubAuthorizationUrl(input: {
  userId: Types.ObjectId;
  redirectPath?: string;
}) {
  validateGitHubOAuthConfig();
  await connectDB();

  const state = crypto.randomBytes(32).toString("base64url");
  const redirectPath = sanitizeRedirectPath(input.redirectPath);

  await GitHubOAuthState.create({
    userId: input.userId,
    stateHash: hashOAuthState(state),
    redirectPath,
    expiresAt: new Date(Date.now() + STATE_TTL_MS),
  });

  const url = new URL(GITHUB_AUTHORIZE_URL);
  url.searchParams.set("client_id", process.env.GITHUB_CLIENT_ID || "");
  url.searchParams.set("redirect_uri", getGitHubRedirectUri());
  url.searchParams.set("scope", getGitHubScopes().join(" "));
  url.searchParams.set("state", state);
  url.searchParams.set("allow_signup", "false");

  return { authorizationUrl: url.toString() };
}

export async function completeGitHubOAuth(input: {
  userId: Types.ObjectId;
  code: string;
  state: string;
}) {
  validateGitHubOAuthConfig();
  await connectDB();

  const stateRecord = await GitHubOAuthState.findOneAndUpdate(
    {
      userId: input.userId,
      stateHash: hashOAuthState(input.state),
      consumedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { $set: { consumedAt: new Date() } },
    { new: true, runValidators: true }
  );

  if (!stateRecord) throw new Error("Invalid or expired GitHub OAuth state");

  const token = await exchangeGitHubCodeForToken(input.code);
  const profile = await fetchGitHubProfile(token.accessToken);

  await upsertGitHubConnection({
    userId: input.userId,
    githubUserId: String(profile.id),
    githubLogin: profile.login,
    avatarUrl: profile.avatar_url ?? null,
    encryptedAccessToken: encryptIntegrationToken(token.accessToken),
    scopes: token.scope?.split(/[\s,]+/).filter(Boolean) ?? getGitHubScopes(),
  });

  return { redirectPath: stateRecord.redirectPath };
}

export function getGitHubScopes() {
  const configured = process.env.GITHUB_OAUTH_SCOPES;
  if (!configured) return DEFAULT_SCOPES;

  return configured.split(/[\s,]+/).map((scope) => scope.trim()).filter(Boolean);
}

async function exchangeGitHubCodeForToken(code: string): Promise<{ accessToken: string; scope?: string }> {
  const response = await fetch(GITHUB_TOKEN_URL, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: getGitHubRedirectUri(),
    }),
    cache: "no-store",
  });
  const data = (await response.json().catch(() => null)) as {
    access_token?: string;
    scope?: string;
    error_description?: string;
    error?: string;
  } | null;

  if (!response.ok || !data?.access_token) {
    throw new Error(data?.error_description || data?.error || "GitHub token exchange failed");
  }

  return { accessToken: data.access_token, scope: data.scope };
}

async function fetchGitHubProfile(accessToken: string) {
  const response = await fetch(new URL("/user", GITHUB_API_URL), {
    headers: githubHeaders(accessToken),
    cache: "no-store",
  });
  const data = (await response.json().catch(() => null)) as GitHubUser | null;

  if (!response.ok || !data?.login || !data.id) {
    throw new Error("Could not read the GitHub account profile");
  }

  return data;
}

function validateGitHubOAuthConfig() {
  const missing = ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET", "GITHUB_REDIRECT_URI"].filter(
    (key) => !process.env[key]
  );
  if (missing.length) throw new Error(`Missing GitHub OAuth environment variables: ${missing.join(", ")}`);
}

function getGitHubRedirectUri() {
  return process.env.GITHUB_REDIRECT_URI || "";
}

function hashOAuthState(state: string) {
  return crypto.createHash("sha256").update(state).digest("hex");
}

function sanitizeRedirectPath(path?: string) {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return "/dashboard";
  return path.slice(0, 300);
}

function githubHeaders(accessToken: string) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${accessToken}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Rainfall-Docs",
  };
}
