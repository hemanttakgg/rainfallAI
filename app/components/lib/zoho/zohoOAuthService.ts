import crypto from "node:crypto";

import type { Types } from "mongoose";

import { connectDB } from "@/app/components/lib/mongodb";
import { encryptZohoToken } from "@/app/components/lib/zoho/encryption";
import {
  upsertZohoConnection,
} from "@/app/components/lib/zoho/zohoConnectionRepository";
import type {
  ZohoOrgResponse,
  ZohoTokenResponse,
  ZohoUserRecord,
  ZohoUsersResponse,
} from "@/app/components/lib/zoho/types";
import ZohoOAuthState from "@/app/models/ZohoOAuthState";

const STATE_TTL_MS = 10 * 60 * 1000;
const DEFAULT_ACCOUNTS_URL = "https://accounts.zoho.com";
const DEFAULT_SCOPES = [
  "ZohoCRM.users.READ",
  "ZohoCRM.org.READ",
  "ZohoCRM.apis.READ",
  "ZohoCRM.settings.modules.READ",
  "ZohoCRM.settings.fields.READ",
  "ZohoCRM.settings.layouts.READ",
  "ZohoCRM.settings.related_lists.READ",
  "ZohoCRM.settings.workflow_rules.READ",
  "ZohoCRM.settings.automation_actions.READ",
  "ZohoCRM.settings.custom_views.READ",
  "ZohoCRM.modules.READ",
];

export function getZohoAccountsUrl() {
  return normalizeOrigin(process.env.ZOHO_ACCOUNTS_URL || DEFAULT_ACCOUNTS_URL);
}

export function getZohoScopes() {
  const configured = process.env.ZOHO_OAUTH_SCOPES;
  if (!configured) return DEFAULT_SCOPES;

  return configured
    .split(/[,\s]+/)
    .map((scope) => scope.trim())
    .filter(Boolean);
}

export async function createZohoAuthorizationUrl(input: {
  userId: Types.ObjectId;
  redirectPath?: string;
}) {
  validateZohoOAuthConfig();
  await connectDB();

  const state = crypto.randomBytes(32).toString("base64url");
  const stateHash = hashOAuthState(state);
  const redirectPath = sanitizeRedirectPath(input.redirectPath);

  await ZohoOAuthState.create({
    userId: input.userId,
    stateHash,
    redirectPath,
    expiresAt: new Date(Date.now() + STATE_TTL_MS),
  });

  const url = new URL("/oauth/v2/auth", getZohoAccountsUrl());
  url.searchParams.set("scope", getZohoScopes().join(","));
  url.searchParams.set("client_id", process.env.ZOHO_CLIENT_ID || "");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("redirect_uri", getZohoRedirectUri());
  url.searchParams.set("state", state);

  return {
    authorizationUrl: url.toString(),
    state,
  };
}

export async function completeZohoOAuth(input: {
  clerkUserObjectId: Types.ObjectId;
  code: string;
  state: string;
  accountsServer?: string | null;
}) {
  validateZohoOAuthConfig();
  await connectDB();

  const stateRecord = await ZohoOAuthState.findOneAndUpdate(
    {
      userId: input.clerkUserObjectId,
      stateHash: hashOAuthState(input.state),
      consumedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { $set: { consumedAt: new Date() } },
    { new: true, runValidators: true }
  );

  if (!stateRecord) {
    throw new Error("Invalid or expired Zoho OAuth state");
  }

  const accountsDomain = normalizeOrigin(input.accountsServer || getZohoAccountsUrl());
  const token = await exchangeZohoCodeForToken({
    code: input.code,
    accountsDomain,
  });

  if (!token.refresh_token) {
    throw new Error("Zoho did not return a refresh token. Reconnect with offline access.");
  }

  const accessToken = token.access_token;
  const apiDomain = normalizeOrigin(token.api_domain);
  const [currentUser, organization] = await Promise.all([
    fetchZohoCurrentUser({ apiDomain, accessToken }),
    fetchZohoOrganization({ apiDomain, accessToken }),
  ]);

  await upsertZohoConnection({
    userId: input.clerkUserObjectId,
    zohoUserId: currentUser.id || currentUser.zuid || "unknown",
    connectedUserEmail: currentUser.email || null,
    connectedUserName: currentUser.full_name || null,
    organizationId: organization.id || organization.primary_zuid || "unknown",
    organizationName: organization.company_name || organization.org_name || "Zoho CRM",
    encryptedAccessToken: encryptZohoToken(accessToken),
    encryptedRefreshToken: encryptZohoToken(token.refresh_token),
    apiDomain,
    accountsDomain,
    expiresAt: getTokenExpiry(token.expires_in),
    scopes: token.scope ? token.scope.split(/[,\s]+/).filter(Boolean) : getZohoScopes(),
  });

  return {
    redirectPath: stateRecord.redirectPath,
  };
}

export async function exchangeZohoCodeForToken(input: {
  code: string;
  accountsDomain: string;
}): Promise<ZohoTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: process.env.ZOHO_CLIENT_ID || "",
    client_secret: process.env.ZOHO_CLIENT_SECRET || "",
    redirect_uri: getZohoRedirectUri(),
    code: input.code,
  });

  return postZohoToken(input.accountsDomain, body);
}

export async function refreshZohoToken(input: {
  refreshToken: string;
  accountsDomain: string;
}): Promise<ZohoTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: process.env.ZOHO_CLIENT_ID || "",
    client_secret: process.env.ZOHO_CLIENT_SECRET || "",
    refresh_token: input.refreshToken,
  });

  return postZohoToken(input.accountsDomain, body);
}

export function getTokenExpiry(expiresInSeconds: number) {
  const expiresInMs = Math.max(60, expiresInSeconds) * 1000;
  return new Date(Date.now() + expiresInMs);
}

function validateZohoOAuthConfig() {
  const missing = ["ZOHO_CLIENT_ID", "ZOHO_CLIENT_SECRET", "ZOHO_REDIRECT_URI"].filter(
    (key) => !process.env[key]
  );

  if (missing.length) {
    throw new Error(`Missing Zoho OAuth environment variables: ${missing.join(", ")}`);
  }
}

function getZohoRedirectUri() {
  return process.env.ZOHO_REDIRECT_URI || "";
}

function hashOAuthState(state: string) {
  return crypto.createHash("sha256").update(state).digest("hex");
}

function sanitizeRedirectPath(path?: string) {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return "/dashboard";
  return path.slice(0, 300);
}

function normalizeOrigin(value: string) {
  const url = new URL(value);
  return url.origin;
}

async function postZohoToken(accountsDomain: string, body: URLSearchParams): Promise<ZohoTokenResponse> {
  const response = await fetch(new URL("/oauth/v2/token", accountsDomain), {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    cache: "no-store",
  });

  const data = (await response.json().catch(() => null)) as Partial<ZohoTokenResponse> & {
    error?: string;
  } | null;

  if (!response.ok || !data?.access_token || !data.api_domain) {
    throw new Error(data?.error || "Zoho token exchange failed");
  }

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    api_domain: data.api_domain,
    token_type: data.token_type || "Bearer",
    expires_in: typeof data.expires_in === "number" ? data.expires_in : 3600,
    scope: data.scope,
  };
}

async function fetchZohoCurrentUser(input: {
  apiDomain: string;
  accessToken: string;
}): Promise<ZohoUserRecord> {
  const response = await fetch(new URL("/crm/v8/users?type=CurrentUser", input.apiDomain), {
    headers: {
      Authorization: `Zoho-oauthtoken ${input.accessToken}`,
    },
    cache: "no-store",
  });

  const data = (await response.json().catch(() => null)) as ZohoUsersResponse | null;
  const user = data?.users?.[0];

  if (!response.ok || !user) {
    throw new Error("Could not read Zoho CRM user information");
  }

  return user;
}

async function fetchZohoOrganization(input: {
  apiDomain: string;
  accessToken: string;
}) {
  const response = await fetch(new URL("/crm/v8/org", input.apiDomain), {
    headers: {
      Authorization: `Zoho-oauthtoken ${input.accessToken}`,
    },
    cache: "no-store",
  });

  const data = (await response.json().catch(() => null)) as ZohoOrgResponse | null;
  const org = data?.org?.[0];

  if (!response.ok || !org) {
    throw new Error(
      "This Zoho login does not have access to a Zoho CRM organization. Open Zoho CRM with this account first, or ask the CRM admin to add this user."
    );
  }

  return org;
}
