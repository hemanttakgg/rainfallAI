import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface ITokenUsage {
  userId: Types.ObjectId;
  planId: Types.ObjectId;
  scope: "ai_tokens";
  used: number;
  limit: number;
  windowStartedAt: Date;
  resetsAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITokenUsageDocument extends ITokenUsage, Document<Types.ObjectId> {}
export type ITokenUsageModel = Model<ITokenUsageDocument>;

// TokenUsage keeps quota counters out of User so billing and identity stay easy to evolve.
const TokenUsageSchema = new Schema<ITokenUsageDocument, ITokenUsageModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    planId: {
      type: Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
      index: true,
    },
    scope: {
      type: String,
      enum: ["ai_tokens"],
      default: "ai_tokens",
      required: true,
    },
    used: {
      type: Number,
      default: 0,
      min: 0,
    },
    limit: {
      type: Number,
      required: true,
      min: 0,
    },
    windowStartedAt: {
      type: Date,
      required: true,
    },
    resetsAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

TokenUsageSchema.index({ userId: 1, scope: 1 }, { unique: true });
TokenUsageSchema.index({ scope: 1, resetsAt: 1 });

const TokenUsage: ITokenUsageModel =
  (mongoose.models.TokenUsage as ITokenUsageModel) ||
  mongoose.model<ITokenUsageDocument, ITokenUsageModel>("TokenUsage", TokenUsageSchema);

export default TokenUsage;
