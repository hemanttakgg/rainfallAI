import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IZohoOAuthState {
  userId: Types.ObjectId;
  stateHash: string;
  redirectPath: string;
  expiresAt: Date;
  consumedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IZohoOAuthStateDocument extends IZohoOAuthState, Document<Types.ObjectId> {}
export type IZohoOAuthStateModel = Model<IZohoOAuthStateDocument>;

const ZohoOAuthStateSchema = new Schema<IZohoOAuthStateDocument, IZohoOAuthStateModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    stateHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    redirectPath: {
      type: String,
      required: true,
      default: "/dashboard",
      maxlength: 300,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
    consumedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

ZohoOAuthStateSchema.index({ userId: 1, createdAt: -1 });

const ZohoOAuthState: IZohoOAuthStateModel =
  (mongoose.models.ZohoOAuthState as IZohoOAuthStateModel) ||
  mongoose.model<IZohoOAuthStateDocument, IZohoOAuthStateModel>(
    "ZohoOAuthState",
    ZohoOAuthStateSchema
  );

export default ZohoOAuthState;
