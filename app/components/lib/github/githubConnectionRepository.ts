import type { Types } from "mongoose";

import { connectDB } from "@/app/components/lib/mongodb";
import GitHubConnection, {
  type IGitHubConnectionDocument,
  type IGitHubRepositorySelection,
} from "@/app/models/GitHubConnection";

export async function getGitHubConnectionByUserId(userId: Types.ObjectId) {
  await connectDB();
  return GitHubConnection.findOne({ userId });
}

export async function upsertGitHubConnection(input: {
  userId: Types.ObjectId;
  githubUserId: string;
  githubLogin: string;
  avatarUrl?: string | null;
  encryptedAccessToken: IGitHubConnectionDocument["encryptedAccessToken"];
  scopes: string[];
}) {
  await connectDB();

  return GitHubConnection.findOneAndUpdate(
    { userId: input.userId },
    {
      $set: {
        githubUserId: input.githubUserId,
        githubLogin: input.githubLogin,
        avatarUrl: input.avatarUrl ?? null,
        encryptedAccessToken: input.encryptedAccessToken,
        scopes: input.scopes,
        status: "connected",
        disconnectedAt: null,
        lastError: null,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );
}

export async function selectGitHubRepository(input: {
  userId: Types.ObjectId;
  repository: IGitHubRepositorySelection;
}) {
  await connectDB();

  return GitHubConnection.findOneAndUpdate(
    { userId: input.userId, status: "connected" },
    // A scan belongs to one repository. Do not show a previous repository's
    // scan time after the user changes the selection.
    { $set: { selectedRepository: input.repository, lastScannedAt: null, lastError: null } },
    { new: true, runValidators: true }
  );
}

export async function updateGitHubLastScannedAt(userId: Types.ObjectId) {
  await connectDB();
  return GitHubConnection.findOneAndUpdate(
    { userId, status: "connected" },
    { $set: { lastScannedAt: new Date(), lastError: null } },
    { new: true }
  );
}

export async function disconnectGitHubConnection(userId: Types.ObjectId) {
  await connectDB();
  return GitHubConnection.findOneAndUpdate(
    { userId },
    {
      $set: {
        status: "disconnected",
        encryptedAccessToken: null,
        selectedRepository: null,
        disconnectedAt: new Date(),
      },
    },
    { new: true }
  );
}

export function toGitHubStatusResponse(connection: IGitHubConnectionDocument | null) {
  if (!connection || connection.status !== "connected") {
    return { connected: false, connection: null };
  }

  return {
    connected: true,
    connection: {
      status: connection.status,
      githubLogin: connection.githubLogin,
      avatarUrl: connection.avatarUrl ?? null,
      scopes: connection.scopes,
      selectedRepository: connection.selectedRepository ?? null,
      connectedAt: connection.createdAt.toISOString(),
      updatedAt: connection.updatedAt.toISOString(),
      lastScannedAt: connection.lastScannedAt?.toISOString() ?? null,
    },
  };
}
