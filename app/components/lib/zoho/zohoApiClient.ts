import type { Types } from "mongoose";

import type {
  ZohoApiRequestOptions,
  ZohoApiResult,
} from "@/app/components/lib/zoho/types";
import {
  getValidZohoAccessToken,
  refreshConnectionAccessToken,
} from "@/app/components/lib/zoho/zohoTokenService";

export class ZohoApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly payload: unknown
  ) {
    super(message);
    this.name = "ZohoApiError";
  }
}

export async function zohoApiRequest<T>(
  userId: Types.ObjectId,
  options: ZohoApiRequestOptions
): Promise<ZohoApiResult<T>> {
  const context = await getValidZohoAccessToken(userId);
  return executeZohoRequest<T>({
    ...options,
    userId,
    accessToken: context.accessToken,
    apiDomain: context.connection.apiDomain,
    retryOnUnauthorized: options.retryOnUnauthorized ?? true,
  });
}

async function executeZohoRequest<T>(
  options: ZohoApiRequestOptions & {
    userId: Types.ObjectId;
    accessToken: string;
    apiDomain: string;
  }
): Promise<ZohoApiResult<T>> {
  const url = new URL(options.path, options.apiDomain);

  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const response = await fetch(url, {
    method: options.method || "GET",
    headers: {
      Authorization: `Zoho-oauthtoken ${options.accessToken}`,
      "Content-Type": "application/json",
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  if (response.status === 401 && options.retryOnUnauthorized) {
    const refreshedContext = await refreshConnectionAccessToken(
      (await getValidZohoAccessToken(options.userId)).connection
    );

    return executeZohoRequest<T>({
      ...options,
      accessToken: refreshedContext.accessToken,
      apiDomain: refreshedContext.connection.apiDomain,
      retryOnUnauthorized: false,
    });
  }

  const payload = (await response.json().catch(() => null)) as T | null;

  if (response.status === 429) {
    const retryAfter = response.headers.get("retry-after");
    throw new ZohoApiError(
      retryAfter
        ? `Zoho CRM rate limit reached. Retry after ${retryAfter} seconds.`
        : "Zoho CRM rate limit reached.",
      response.status,
      payload
    );
  }

  if (!response.ok) {
    throw new ZohoApiError("Zoho CRM API request failed", response.status, payload);
  }

  return {
    data: payload as T,
    status: response.status,
    rateLimitRemaining: response.headers.get("x-ratelimit-remaining"),
  };
}
