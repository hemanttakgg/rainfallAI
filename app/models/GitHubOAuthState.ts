import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IGitHubOAuthState {
  userId: Types.ObjectId;
  stateHash: string;
  redirectPath: string;
  expiresAt: Date;
  consumedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGitHubOAuthStateDocument extends IGitHubOAuthState, Document<Types.ObjectId> {}
export type IGitHubOAuthStateModel = Model<IGitHubOAuthStateDocument>;

const GitHubOAuthStateSchema = new Schema<IGitHubOAuthStateDocument, IGitHubOAuthStateModel>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    stateHash: { type: String, required: true, unique: true, index: true },
    redirectPath: { type: String, required: true, default: "/dashboard", maxlength: 300 },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    consumedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

GitHubOAuthStateSchema.index({ userId: 1, createdAt: -1 });

const GitHubOAuthState: IGitHubOAuthStateModel =
  (mongoose.models.GitHubOAuthState as IGitHubOAuthStateModel) ||
  mongoose.model<IGitHubOAuthStateDocument, IGitHubOAuthStateModel>("GitHubOAuthState", GitHubOAuthStateSchema);

export default GitHubOAuthState;
