import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type ZohoCrmSnapshotStatus = "completed" | "failed";

export interface IZohoCrmSnapshotSummary {
  modules: number;
  fields: number;
  layouts: number;
  relatedLists: number;
  customViews: number;
  workflows: number;
  customFunctions: number;
  automationActions: number;
  warnings: number;
}

export interface IZohoCrmSnapshot {
  userId: Types.ObjectId;
  zohoConnectionId: Types.ObjectId;
  organizationId: string;
  organizationName: string;
  status: ZohoCrmSnapshotStatus;
  summary: IZohoCrmSnapshotSummary;
  data: Record<string, unknown>;
  warnings: string[];
  scanErrors: string[];
  scanStartedAt: Date;
  scanCompletedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IZohoCrmSnapshotDocument extends IZohoCrmSnapshot, Document<Types.ObjectId> {}
export type IZohoCrmSnapshotModel = Model<IZohoCrmSnapshotDocument>;

const SnapshotSummarySchema = new Schema<IZohoCrmSnapshotSummary>(
  {
    modules: { type: Number, default: 0, min: 0 },
    fields: { type: Number, default: 0, min: 0 },
    layouts: { type: Number, default: 0, min: 0 },
    relatedLists: { type: Number, default: 0, min: 0 },
    customViews: { type: Number, default: 0, min: 0 },
    workflows: { type: Number, default: 0, min: 0 },
    customFunctions: { type: Number, default: 0, min: 0 },
    automationActions: { type: Number, default: 0, min: 0 },
    warnings: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const ZohoCrmSnapshotSchema = new Schema<IZohoCrmSnapshotDocument, IZohoCrmSnapshotModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    zohoConnectionId: {
      type: Schema.Types.ObjectId,
      ref: "ZohoConnection",
      required: true,
      index: true,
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
    status: {
      type: String,
      enum: ["completed", "failed"] satisfies ZohoCrmSnapshotStatus[],
      required: true,
      index: true,
    },
    summary: {
      type: SnapshotSummarySchema,
      required: true,
      default: {},
    },
    data: {
      type: Schema.Types.Mixed,
      required: true,
      default: {},
    },
    warnings: {
      type: [String],
      default: [],
    },
    scanErrors: {
      type: [String],
      default: [],
    },
    scanStartedAt: {
      type: Date,
      required: true,
    },
    scanCompletedAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

ZohoCrmSnapshotSchema.index({ userId: 1, scanCompletedAt: -1 });
ZohoCrmSnapshotSchema.index({ zohoConnectionId: 1, scanCompletedAt: -1 });

const ZohoCrmSnapshot: IZohoCrmSnapshotModel =
  (mongoose.models.ZohoCrmSnapshot as IZohoCrmSnapshotModel) ||
  mongoose.model<IZohoCrmSnapshotDocument, IZohoCrmSnapshotModel>(
    "ZohoCrmSnapshot",
    ZohoCrmSnapshotSchema
  );

export default ZohoCrmSnapshot;
