import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type ZohoConnectionStatus = "connected" | "disconnected" | "error";

export interface IEncryptedToken {
  version: 1;
  iv: string;
  tag: string;
  ciphertext: string;
}

export interface IZohoConnection {
  userId: Types.ObjectId;
  zohoUserId: string;
  connectedUserEmail?: string | null;
  connectedUserName?: string | null;
  organizationId: string;
  organizationName: string;
  encryptedAccessToken?: IEncryptedToken | null;
  encryptedRefreshToken?: IEncryptedToken | null;
  apiDomain: string;
  accountsDomain: string;
  expiresAt: Date;
  status: ZohoConnectionStatus;
  lastRefreshedAt?: Date | null;
  disconnectedAt?: Date | null;
  lastError?: string | null;
  scopes: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IZohoConnectionDocument extends IZohoConnection, Document<Types.ObjectId> {}
export type IZohoConnectionModel = Model<IZohoConnectionDocument>;

const EncryptedTokenSchema = new Schema<IEncryptedToken>(
  {
    version: {
      type: Number,
      enum: [1],
      required: true,
    },
    iv: {
      type: String,
      required: true,
    },
    tag: {
      type: String,
      required: true,
    },
    ciphertext: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const ZohoConnectionSchema = new Schema<IZohoConnectionDocument, IZohoConnectionModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    zohoUserId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    connectedUserEmail: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
    },
    connectedUserName: {
      type: String,
      default: null,
      trim: true,
    },
    organizationId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    organizationName: {
      type: String,
      required: true,
      trim: true,
    },
    encryptedAccessToken: {
      type: EncryptedTokenSchema,
      default: null,
    },
    encryptedRefreshToken: {
      type: EncryptedTokenSchema,
      default: null,
    },
    apiDomain: {
      type: String,
      required: true,
      trim: true,
    },
    accountsDomain: {
      type: String,
      required: true,
      trim: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["connected", "disconnected", "error"] satisfies ZohoConnectionStatus[],
      default: "connected" satisfies ZohoConnectionStatus,
      index: true,
    },
    lastRefreshedAt: {
      type: Date,
      default: null,
    },
    disconnectedAt: {
      type: Date,
      default: null,
    },
    lastError: {
      type: String,
      default: null,
      maxlength: 1000,
    },
    scopes: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

ZohoConnectionSchema.index({ userId: 1, status: 1 });
ZohoConnectionSchema.index({ organizationId: 1, updatedAt: -1 });

const ZohoConnection: IZohoConnectionModel =
  (mongoose.models.ZohoConnection as IZohoConnectionModel) ||
  mongoose.model<IZohoConnectionDocument, IZohoConnectionModel>(
    "ZohoConnection",
    ZohoConnectionSchema
  );

export default ZohoConnection;
