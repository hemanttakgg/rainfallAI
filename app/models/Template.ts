import mongoose, { Document, Model, Schema, Types } from "mongoose";

const TEMPLATE_CONTENT_MAX_LENGTH = 1000000;

export interface ITemplate {
  userId: Types.ObjectId;
  name: string;
  content: string;
  fileName?: string | null;
  mimeType?: string | null;
  size: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITemplateDocument extends ITemplate, Document<Types.ObjectId> {}
export type ITemplateModel = Model<ITemplateDocument>;

const TemplateSchema = new Schema<ITemplateDocument, ITemplateModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    content: {
      type: String,
      required: true,
      maxlength: TEMPLATE_CONTENT_MAX_LENGTH,
    },
    fileName: {
      type: String,
      default: null,
      trim: true,
      maxlength: 240,
    },
    mimeType: {
      type: String,
      default: null,
      trim: true,
      maxlength: 120,
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

TemplateSchema.index({ userId: 1, updatedAt: -1 });
TemplateSchema.index({ userId: 1, name: 1 });

const Template: ITemplateModel =
  process.env.NODE_ENV === "development"
    ? mongoose.model<ITemplateDocument, ITemplateModel>(
        "Template",
        TemplateSchema,
        undefined,
        { overwriteModels: true }
      )
    : (mongoose.models.Template as ITemplateModel) ||
      mongoose.model<ITemplateDocument, ITemplateModel>("Template", TemplateSchema);

export default Template;
