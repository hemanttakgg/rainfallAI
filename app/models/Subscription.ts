import mongoose, { Document, Model, Schema, Types } from "mongoose";
import type { BillingInterval } from "@/app/models/Plan";

export type SubscriptionStatus =
  | "pending"
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "expired"
  | "paused";

export interface ISubscriptionChange {
  fromPlanId?: Types.ObjectId | null;
  toPlanId?: Types.ObjectId | null;
  changeType: "upgrade" | "downgrade" | "renewal" | "cancellation" | "reactivation" | "expiration";
  effectiveAt: Date;
  paymentId?: Types.ObjectId | null;
  note?: string;
}

export interface ISubscription {
  userId: Types.ObjectId;
  planId: Types.ObjectId;
  billingInterval: BillingInterval;
  status: SubscriptionStatus;
  provider: "razorpay";
  razorpaySubscriptionId?: string | null;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  canceledAt?: Date | null;
  expiredAt?: Date | null;
  trialEndsAt?: Date | null;
  gracePeriodEndsAt?: Date | null;
  nextBillingAt?: Date | null;
  scheduledPlanId?: Types.ObjectId | null;
  scheduledBillingInterval?: BillingInterval | null;
  lastPaymentId?: Types.ObjectId | null;
  changeLog: ISubscriptionChange[];
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISubscriptionDocument extends ISubscription, Document<Types.ObjectId> {}
export type ISubscriptionModel = Model<ISubscriptionDocument>;

const SubscriptionChangeSchema = new Schema<ISubscriptionChange>(
  {
    fromPlanId: { type: Schema.Types.ObjectId, ref: "Plan", default: null },
    toPlanId: { type: Schema.Types.ObjectId, ref: "Plan", default: null },
    changeType: {
      type: String,
      enum: ["upgrade", "downgrade", "renewal", "cancellation", "reactivation", "expiration"],
      required: true,
    },
    effectiveAt: { type: Date, required: true },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment", default: null },
    note: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { _id: false }
);

// Subscriptions are the user's current billing contract, separate from identity and payment history.
const SubscriptionSchema = new Schema<ISubscriptionDocument, ISubscriptionModel>(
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
    billingInterval: {
      type: String,
      enum: ["free", "month", "year"] satisfies BillingInterval[],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "trialing", "active", "past_due", "canceled", "expired", "paused"] satisfies SubscriptionStatus[],
      default: "pending",
      index: true,
    },
    provider: {
      type: String,
      enum: ["razorpay"],
      default: "razorpay",
    },
    razorpaySubscriptionId: {
      type: String,
      default: null,
      trim: true,
      index: { sparse: true },
    },
    currentPeriodStart: { type: Date, required: true },
    currentPeriodEnd: { type: Date, required: true },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    canceledAt: { type: Date, default: null },
    expiredAt: { type: Date, default: null },
    trialEndsAt: { type: Date, default: null },
    gracePeriodEndsAt: { type: Date, default: null },
    nextBillingAt: { type: Date, default: null, index: true },
    scheduledPlanId: { type: Schema.Types.ObjectId, ref: "Plan", default: null },
    scheduledBillingInterval: {
      type: String,
      enum: ["free", "month", "year"],
      default: null,
    },
    lastPaymentId: { type: Schema.Types.ObjectId, ref: "Payment", default: null },
    changeLog: { type: [SubscriptionChangeSchema], default: [] },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

SubscriptionSchema.index({ userId: 1, status: 1, currentPeriodEnd: -1 });
SubscriptionSchema.index({ userId: 1, status: 1, updatedAt: -1 });
SubscriptionSchema.index({ razorpaySubscriptionId: 1 }, { unique: true, sparse: true });

SubscriptionSchema.pre("validate", function () {
  if (this.currentPeriodEnd <= this.currentPeriodStart) {
    throw new Error("Current period end must be after current period start");
  }
});

const Subscription: ISubscriptionModel =
  (mongoose.models.Subscription as ISubscriptionModel) ||
  mongoose.model<ISubscriptionDocument, ISubscriptionModel>("Subscription", SubscriptionSchema);

export default Subscription;
