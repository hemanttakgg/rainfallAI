import type { Types } from "mongoose";

import { connectDB } from "@/app/components/lib/mongodb";
import ZohoCrmSnapshot, {
  type IZohoCrmSnapshot,
  type IZohoCrmSnapshotDocument,
} from "@/app/models/ZohoCrmSnapshot";

export async function createZohoCrmSnapshot(
  snapshot: Omit<IZohoCrmSnapshot, "createdAt" | "updatedAt">
): Promise<IZohoCrmSnapshotDocument> {
  await connectDB();
  return ZohoCrmSnapshot.create(snapshot);
}

export async function getLatestZohoCrmSnapshot(
  userId: Types.ObjectId
): Promise<IZohoCrmSnapshotDocument | null> {
  await connectDB();
  return ZohoCrmSnapshot.findOne({ userId }).sort({ scanCompletedAt: -1 });
}

export async function deleteZohoCrmSnapshotsForUser(userId: Types.ObjectId) {
  await connectDB();
  return ZohoCrmSnapshot.deleteMany({ userId });
}
