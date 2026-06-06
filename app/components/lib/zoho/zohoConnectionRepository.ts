import type { Types } from "mongoose";

import { connectDB } from "@/app/components/lib/mongodb";
import ZohoConnection, {
  type IZohoConnectionDocument,
} from "@/app/models/ZohoConnection";
import type { ZohoConnectionUpsert, ZohoStatusResponse } from "@/app/components/lib/zoho/types";

export async function getZohoConnectionByUserId(
  userId: Types.ObjectId
): Promise<IZohoConnectionDocument | null> {
  await connectDB();
  return ZohoConnection.findOne({ userId });
}

export async function upsertZohoConnection(
  input: ZohoConnectionUpsert
): Promise<IZohoConnectionDocument> {
  await connectDB();

  return ZohoConnection.findOneAndUpdate(
    { userId: input.userId },
    {
      $set: {
        zohoUserId: input.zohoUserId,
        connectedUserEmail: input.connectedUserEmail,
        connectedUserName: input.connectedUserName,
        organizationId: input.organizationId,
        organizationName: input.organizationName,
        encryptedAccessToken: input.encryptedAccessToken,
        encryptedRefreshToken: input.encryptedRefreshToken,
        apiDomain: input.apiDomain,
        accountsDomain: input.accountsDomain,
        expiresAt: input.expiresAt,
        status: "connected",
        lastRefreshedAt: new Date(),
        disconnectedAt: null,
        lastError: null,
        scopes: input.scopes,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );
}

export async function updateZohoAccessToken(input: {
  connectionId: Types.ObjectId;
  encryptedAccessToken: IZohoConnectionDocument["encryptedAccessToken"];
  apiDomain: string;
  expiresAt: Date;
}) {
  await connectDB();

  return ZohoConnection.findByIdAndUpdate(
    input.connectionId,
    {
      $set: {
        encryptedAccessToken: input.encryptedAccessToken,
        apiDomain: input.apiDomain,
        expiresAt: input.expiresAt,
        status: "connected",
        lastRefreshedAt: new Date(),
        lastError: null,
      },
    },
    { new: true, runValidators: true }
  );
}

export async function disconnectZohoConnection(userId: Types.ObjectId) {
  await connectDB();

  return ZohoConnection.findOneAndUpdate(
    { userId },
    {
      $set: {
        status: "disconnected",
        encryptedAccessToken: null,
        encryptedRefreshToken: null,
        disconnectedAt: new Date(),
      },
    },
    { new: true, runValidators: true }
  );
}

export function toZohoStatusResponse(
  connection: IZohoConnectionDocument | null
): ZohoStatusResponse {
  if (!connection || connection.status !== "connected") {
    return {
      connected: false,
      connection: null,
    };
  }

  return {
    connected: true,
    connection: {
      status: connection.status,
      organizationName: connection.organizationName,
      organizationId: connection.organizationId,
      connectedUserName: connection.connectedUserName ?? null,
      connectedUserEmail: connection.connectedUserEmail ?? null,
      apiDomain: connection.apiDomain,
      connectedAt: connection.createdAt.toISOString(),
      updatedAt: connection.updatedAt.toISOString(),
      expiresAt: connection.expiresAt.toISOString(),
    },
  };
}
