import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IZohoFunctionSource {
  userId: Types.ObjectId;
  organizationId: string;
  functionKey: string;
  functionName: string;
  apiName?: string | null;
  sourceCode: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IZohoFunctionSourceDocument extends IZohoFunctionSource, Document<Types.ObjectId> {}
export type IZohoFunctionSourceModel = Model<IZohoFunctionSourceDocument>;

const ZohoFunctionSourceSchema = new Schema<IZohoFunctionSourceDocument, IZohoFunctionSourceModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    organizationId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    functionKey: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    functionName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    apiName: {
      type: String,
      default: null,
      trim: true,
    },
    sourceCode: {
      type: String,
      required: true,
      maxlength: 500000,
    },
  },
  { timestamps: true }
);

ZohoFunctionSourceSchema.index(
  { userId: 1, organizationId: 1, functionKey: 1 },
  { unique: true }
);

const ZohoFunctionSource: IZohoFunctionSourceModel =
  (mongoose.models.ZohoFunctionSource as IZohoFunctionSourceModel) ||
  mongoose.model<IZohoFunctionSourceDocument, IZohoFunctionSourceModel>(
    "ZohoFunctionSource",
    ZohoFunctionSourceSchema
  );

export default ZohoFunctionSource;
