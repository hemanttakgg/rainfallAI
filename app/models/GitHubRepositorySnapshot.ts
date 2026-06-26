import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type GitHubRepositorySnapshotStatus = "completed" | "failed";

export interface IGitHubRepositorySnapshotSummary {
  repositoryFiles: number;
  sourceFiles: number;
  openPullRequests: number;
  changedFiles: number;
  warnings: number;
}

export interface IGitHubRepositorySnapshotChanges {
  addedFiles: string[];
  changedFiles: string[];
  removedFiles: string[];
}

export interface IGitHubRepositorySnapshot {
  userId: Types.ObjectId;
  githubConnectionId: Types.ObjectId;
  repositoryId: string;
  repositoryFullName: string;
  repositoryOwner: string;
  repositoryName: string;
  defaultBranch: string;
  commitSha?: string | null;
  status: GitHubRepositorySnapshotStatus;
  summary: IGitHubRepositorySnapshotSummary;
  changes: IGitHubRepositorySnapshotChanges;
  data: Record<string, unknown>;
  warnings: string[];
  scanErrors: string[];
  scanStartedAt: Date;
  scanCompletedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGitHubRepositorySnapshotDocument extends IGitHubRepositorySnapshot, Document<Types.ObjectId> {}
export type IGitHubRepositorySnapshotModel = Model<IGitHubRepositorySnapshotDocument>;

const SnapshotSummarySchema = new Schema<IGitHubRepositorySnapshotSummary>(
  {
    repositoryFiles: { type: Number, default: 0, min: 0 },
    sourceFiles: { type: Number, default: 0, min: 0 },
    openPullRequests: { type: Number, default: 0, min: 0 },
    changedFiles: { type: Number, default: 0, min: 0 },
    warnings: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const SnapshotChangesSchema = new Schema<IGitHubRepositorySnapshotChanges>(
  {
    addedFiles: { type: [String], default: [] },
    changedFiles: { type: [String], default: [] },
    removedFiles: { type: [String], default: [] },
  },
  { _id: false }
);

const GitHubRepositorySnapshotSchema = new Schema<IGitHubRepositorySnapshotDocument, IGitHubRepositorySnapshotModel>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    githubConnectionId: { type: Schema.Types.ObjectId, ref: "GitHubConnection", required: true, index: true },
    repositoryId: { type: String, required: true, trim: true, index: true },
    repositoryFullName: { type: String, required: true, trim: true },
    repositoryOwner: { type: String, required: true, trim: true },
    repositoryName: { type: String, required: true, trim: true },
    defaultBranch: { type: String, required: true, trim: true },
    commitSha: { type: String, default: null, trim: true },
    status: {
      type: String,
      enum: ["completed", "failed"] satisfies GitHubRepositorySnapshotStatus[],
      required: true,
      index: true,
    },
    summary: { type: SnapshotSummarySchema, required: true, default: {} },
    changes: { type: SnapshotChangesSchema, required: true, default: {} },
    data: { type: Schema.Types.Mixed, required: true, default: {} },
    warnings: { type: [String], default: [] },
    scanErrors: { type: [String], default: [] },
    scanStartedAt: { type: Date, required: true },
    scanCompletedAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

GitHubRepositorySnapshotSchema.index({ userId: 1, repositoryId: 1, scanCompletedAt: -1 });
GitHubRepositorySnapshotSchema.index({ githubConnectionId: 1, scanCompletedAt: -1 });

const GitHubRepositorySnapshot: IGitHubRepositorySnapshotModel =
  (mongoose.models.GitHubRepositorySnapshot as IGitHubRepositorySnapshotModel) ||
  mongoose.model<IGitHubRepositorySnapshotDocument, IGitHubRepositorySnapshotModel>(
    "GitHubRepositorySnapshot",
    GitHubRepositorySnapshotSchema
  );

export default GitHubRepositorySnapshot;
