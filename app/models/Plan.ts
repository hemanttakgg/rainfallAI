import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type BillingInterval = "free" | "month" | "year";
export type FeatureKey =
  | "ai_generation"
  | "template_upload"
  | "advanced_export"
  | "custom_branding"
  | "unlimited_projects"
  | "github_integration"
  | "token_quota"
  | string;

export interface IFeatureRule {
  enabled: boolean;
  limit?: number | null;
  resetEveryDays?: number | null;
  unit: "none" | "token" | "project" | "upload" | "export" | "branding" | "custom";
  metadata: Record<string, unknown>;
}

export interface IPlanPrice {
  interval: BillingInterval;
  amount: number;
  currency: string;
  razorpayPlanId?: string | null;
  active: boolean;
}

export interface IPlan {
  code: "free" | "pro" | string;
  version: number;
  name: string;
  description: string;
  isDefault: boolean;
  isActive: boolean;
  entitlements: Map<FeatureKey, IFeatureRule>;
  prices: IPlanPrice[];
  metadata: Record<string, unknown>;
  archivedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPlanDocument extends IPlan, Document<Types.ObjectId> {}
export type IPlanModel = Model<IPlanDocument>;

const FeatureRuleSchema = new Schema<IFeatureRule>(
  {
    enabled: { type: Boolean, default: false },
    limit: { type: Number, min: 0, default: null },
    resetEveryDays: { type: Number, min: 1, default: null },
    unit: {
      type: String,
      enum: ["none", "token", "project", "upload", "export", "branding", "custom"],
      default: "none",
    },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const PlanPriceSchema = new Schema<IPlanPrice>(
  {
    interval: {
      type: String,
      enum: ["free", "month", "year"] satisfies BillingInterval[],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0, "Price amount cannot be negative"],
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },
    razorpayPlanId: {
      type: String,
      default: null,
      trim: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

// Plans are the database source of truth for features and quotas.
const PlanSchema = new Schema<IPlanDocument, IPlanModel>(
  {
    code: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    version: {
      type: Number,
      required: true,
      min: 1,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    isDefault: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    entitlements: {
      type: Map,
      of: FeatureRuleSchema,
      default: {},
    },
    prices: {
      type: [PlanPriceSchema],
      default: [],
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    archivedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

PlanSchema.index({ code: 1, version: 1 }, { unique: true });
PlanSchema.index({ "prices.razorpayPlanId": 1 }, { unique: true, sparse: true });
PlanSchema.index({ isActive: 1, code: 1 });

const Plan: IPlanModel =
  (mongoose.models.Plan as IPlanModel) ||
  mongoose.model<IPlanDocument, IPlanModel>("Plan", PlanSchema);

export default Plan;
