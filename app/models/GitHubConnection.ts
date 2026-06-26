import mongoose, { Document, Model, Schema, Types } from "mongoose";

import type { IEncryptedToken } from "@/app/models/ZohoConnection";

export type GitHubConnectionStatus = "connected" | "disconnected" | "error";

export interface IGitHubRepositorySelection {
  repositoryId: string;
  owner: string;
  name: string;
  fullName: string;
  private: boolean;
  defaultBranch: string;
  htmlUrl: string;
}

export interface IGitHubConnection {
  userId: Types.ObjectId;
  githubUserId: string;
  githubLogin: string;
  avatarUrl?: string | null;
  encryptedAccessToken?: IEncryptedToken | null;
  status: GitHubConnectionStatus;
  scopes: string[];
  selectedRepository?: IGitHubRepositorySelection | null;
  lastScannedAt?: Date | null;
  disconnectedAt?: Date | null;
  lastError?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGitHubConnectionDocument extends IGitHubConnection, Document<Types.ObjectId> {}
export type IGitHubConnectionModel = Model<IGitHubConnectionDocument>;

const EncryptedTokenSchema = new Schema<IEncryptedToken>(
  {
    version: { type: Number, enum: [1], required: true },
    iv: { type: String, required: true },
    tag: { type: String, required: true },
    ciphertext: { type: String, required: true },
  },
  { _id: false }
);

const RepositorySelectionSchema = new Schema<IGitHubRepositorySelection>(
  {
    repositoryId: { type: String, required: true, trim: true },
    owner: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    private: { type: Boolean, required: true },
    defaultBranch: { type: String, required: true, trim: true },
    htmlUrl: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const GitHubConnectionSchema = new Schema<IGitHubConnectionDocument, IGitHubConnectionModel>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    githubUserId: { type: String, required: true, trim: true, index: true },
    githubLogin: { type: String, required: true, trim: true, index: true },
    avatarUrl: { type: String, default: null, trim: true },
    encryptedAccessToken: { type: EncryptedTokenSchema, default: null },
    status: {
      type: String,
      enum: ["connected", "disconnected", "error"] satisfies GitHubConnectionStatus[],
      default: "connected" satisfies GitHubConnectionStatus,
      index: true,
    },
    scopes: { type: [String], default: [] },
    selectedRepository: { type: RepositorySelectionSchema, default: null },
    lastScannedAt: { type: Date, default: null },
    disconnectedAt: { type: Date, default: null },
    lastError: { type: String, default: null, maxlength: 1000 },
  },
  { timestamps: true }
);

GitHubConnectionSchema.index({ userId: 1, status: 1 });

const GitHubConnection: IGitHubConnectionModel =
  (mongoose.models.GitHubConnection as IGitHubConnectionModel) ||
  mongoose.model<IGitHubConnectionDocument, IGitHubConnectionModel>("GitHubConnection", GitHubConnectionSchema);

export default GitHubConnection;
