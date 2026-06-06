import type { Types } from "mongoose";

import { decryptZohoToken, encryptZohoToken } from "@/app/components/lib/zoho/encryption";
import {
  getZohoConnectionByUserId,
  updateZohoAccessToken,
} from "@/app/components/lib/zoho/zohoConnectionRepository";
import { getTokenExpiry, refreshZohoToken } from "@/app/components/lib/zoho/zohoOAuthService";
import type { IZohoConnectionDocument } from "@/app/models/ZohoConnection";

const REFRESH_BUFFER_MS = 5 * 60 * 1000;

export type ZohoAccessContext = {
  connection: IZohoConnectionDocument;
  accessToken: string;
};

export async function getValidZohoAccessToken(userId: Types.ObjectId): Promise<ZohoAccessContext> {
  const connection = await getZohoConnectionByUserId(userId);

  if (!connection || connection.status !== "connected") {
    throw new Error("Zoho CRM is not connected");
  }

  if (!connection.encryptedAccessToken || !connection.encryptedRefreshToken) {
    throw new Error("Zoho CRM connection is missing tokens");
  }

  const shouldRefresh = connection.expiresAt.getTime() - Date.now() <= REFRESH_BUFFER_MS;
  if (!shouldRefresh) {
    return {
      connection,
      accessToken: decryptZohoToken(connection.encryptedAccessToken),
    };
  }

  return refreshConnectionAccessToken(connection);
}

export async function refreshConnectionAccessToken(
  connection: IZohoConnectionDocument
): Promise<ZohoAccessContext> {
  if (!connection.encryptedRefreshToken) {
    throw new Error("Zoho CRM refresh token is missing");
  }

  const refreshToken = decryptZohoToken(connection.encryptedRefreshToken);
  const token = await refreshZohoToken({
    refreshToken,
    accountsDomain: connection.accountsDomain,
  });

  const updated = await updateZohoAccessToken({
    connectionId: connection._id,
    encryptedAccessToken: encryptZohoToken(token.access_token),
    apiDomain: token.api_domain || connection.apiDomain,
    expiresAt: getTokenExpiry(token.expires_in),
  });

  if (!updated) {
    throw new Error("Could not update Zoho CRM access token");
  }

  return {
    connection: updated,
    accessToken: token.access_token,
  };
}
