import type { Types } from "mongoose";

import { connectDB } from "@/app/components/lib/mongodb";
import GitHubRepositorySnapshot, {
  type IGitHubRepositorySnapshot,
} from "@/app/models/GitHubRepositorySnapshot";

export async function createGitHubRepositorySnapshot(
  snapshot: Omit<IGitHubRepositorySnapshot, "createdAt" | "updatedAt">
) {
  await connectDB();
  return GitHubRepositorySnapshot.create(snapshot);
}

export async function getLatestGitHubRepositorySnapshot(userId: Types.ObjectId) {
  await connectDB();
  return GitHubRepositorySnapshot.findOne({ userId, status: "completed" }).sort({ scanCompletedAt: -1 });
}

export async function getLatestGitHubRepositorySnapshotForRepository(input: {
  userId: Types.ObjectId;
  repositoryId: string;
}) {
  await connectDB();
  return GitHubRepositorySnapshot.findOne({
    userId: input.userId,
    repositoryId: input.repositoryId,
    status: "completed",
  }).sort({ scanCompletedAt: -1 });
}

export async function deleteGitHubRepositorySnapshotsForUser(userId: Types.ObjectId) {
  await connectDB();
  return GitHubRepositorySnapshot.deleteMany({ userId });
}
