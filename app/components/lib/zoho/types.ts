import type { Types } from "mongoose";

import type { IEncryptedToken, ZohoConnectionStatus } from "@/app/models/ZohoConnection";

export type ZohoStatusResponse = {
  connected: boolean;
  connection: {
    status: ZohoConnectionStatus;
    organizationName: string;
    organizationId: string;
    connectedUserName: string | null;
    connectedUserEmail: string | null;
    apiDomain: string;
    connectedAt: string;
    updatedAt: string;
    expiresAt: string;
  } | null;
};

export type ZohoTokenResponse = {
  access_token: string;
  refresh_token?: string;
  api_domain: string;
  token_type: string;
  expires_in: number;
  scope?: string;
};

export type ZohoUserRecord = {
  id?: string;
  zuid?: string;
  full_name?: string;
  email?: string;
};

export type ZohoUsersResponse = {
  users?: ZohoUserRecord[];
};

export type ZohoOrgRecord = {
  id?: string;
  company_name?: string;
  org_name?: string;
  primary_zuid?: string;
};

export type ZohoOrgResponse = {
  org?: ZohoOrgRecord[];
};

export type ZohoConnectionUpsert = {
  userId: Types.ObjectId;
  zohoUserId: string;
  connectedUserEmail: string | null;
  connectedUserName: string | null;
  organizationId: string;
  organizationName: string;
  encryptedAccessToken: IEncryptedToken;
  encryptedRefreshToken: IEncryptedToken;
  apiDomain: string;
  accountsDomain: string;
  expiresAt: Date;
  scopes: string[];
};

export type ZohoApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  retryOnUnauthorized?: boolean;
};

export type ZohoApiResult<T> = {
  data: T;
  status: number;
  rateLimitRemaining: string | null;
};
