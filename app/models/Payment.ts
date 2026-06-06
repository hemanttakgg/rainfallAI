import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type PaymentStatus =
  | "created"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded"
  | "partially_refunded"
  | "expired";

export interface IPaymentTimelineEvent {
  status: PaymentStatus;
  at: Date;
  message?: string;
  gatewayPayload?: Record<string, unknown>;
}

export interface IPayment {
  userId: Types.ObjectId;
  subscriptionId?: Types.ObjectId | null;
  planId?: Types.ObjectId | null;
  provider: "razorpay" | "promo";
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;
  razorpaySignatureVerified: boolean;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method?: string | null;
  invoice: {
    number?: string | null;
    url?: string | null;
    pdfUrl?: string | null;
    issuedAt?: Date | null;
    taxAmount: number;
    metadata: Record<string, unknown>;
  };
  timeline: IPaymentTimelineEvent[];
  metadata: Record<string, unknown>;
  gatewayResponse: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPaymentDocument extends IPayment, Document<Types.ObjectId> {}
export type IPaymentModel = Model<IPaymentDocument>;

const PaymentTimelineSchema = new Schema<IPaymentTimelineEvent>(
  {
    status: {
      type: String,
      enum: ["created", "authorized", "captured", "failed", "refunded", "partially_refunded", "expired"],
      required: true,
    },
    at: { type: Date, required: true, default: Date.now },
    message: { type: String, trim: true, maxlength: 500, default: "" },
    gatewayPayload: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

// Payments are an append-friendly billing ledger for history, analytics, and reconciliation.
const PaymentSchema = new Schema<IPaymentDocument, IPaymentModel>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subscriptionId: { type: Schema.Types.ObjectId, ref: "Subscription", default: null, index: true },
    planId: { type: Schema.Types.ObjectId, ref: "Plan", default: null, index: true },
    provider: { type: String, enum: ["razorpay", "promo"], default: "razorpay" },
    razorpayOrderId: { type: String, required: true, unique: true, trim: true },
    razorpayPaymentId: { type: String, trim: true },
    razorpaySignatureVerified: { type: Boolean, default: false },
    amount: { type: Number, required: true, min: 0 },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },
    status: {
      type: String,
      enum: ["created", "authorized", "captured", "failed", "refunded", "partially_refunded", "expired"] satisfies PaymentStatus[],
      required: true,
      index: true,
    },
    method: { type: String, default: null, trim: true },
    invoice: {
      number: { type: String, default: null, trim: true },
      url: { type: String, default: null, trim: true },
      pdfUrl: { type: String, default: null, trim: true },
      issuedAt: { type: Date, default: null },
      taxAmount: { type: Number, default: 0, min: 0 },
      metadata: { type: Schema.Types.Mixed, default: {} },
    },
    timeline: { type: [PaymentTimelineSchema], default: [] },
    metadata: { type: Schema.Types.Mixed, default: {} },
    gatewayResponse: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

PaymentSchema.index(
  { razorpayPaymentId: 1 },
  {
    unique: true,
    partialFilterExpression: { razorpayPaymentId: { $type: "string" } },
  }
);
PaymentSchema.index({ subscriptionId: 1, createdAt: -1 });
PaymentSchema.index({ userId: 1, createdAt: -1 });
PaymentSchema.index({ status: 1, createdAt: -1 });

const Payment: IPaymentModel =
  (mongoose.models.Payment as IPaymentModel) ||
  mongoose.model<IPaymentDocument, IPaymentModel>("Payment", PaymentSchema);

export async function ensurePaymentIndexes() {
  const indexes = await Payment.collection.indexes();
  const legacyPaymentIdIndex = indexes.find(
    (index) => index.name === "razorpayPaymentId_1" && !index.partialFilterExpression
  );

  if (legacyPaymentIdIndex) {
    await Payment.collection.dropIndex("razorpayPaymentId_1").catch((error: unknown) => {
      if (!isIgnorableIndexError(error)) throw error;
    });
  }

  await Payment.collection
    .createIndex(
      { razorpayPaymentId: 1 },
      {
        unique: true,
        name: "razorpayPaymentId_1",
        partialFilterExpression: { razorpayPaymentId: { $type: "string" } },
      }
    )
    .catch((error: unknown) => {
      if (!isIgnorableIndexError(error)) throw error;
    });
}

function isIgnorableIndexError(error: unknown) {
  if (!error || typeof error !== "object") return false;

  const codeName = "codeName" in error ? String(error.codeName) : "";
  const message = "message" in error ? String(error.message) : "";

  return (
    codeName === "IndexNotFound" ||
    codeName === "IndexOptionsConflict" ||
    message.includes("index not found") ||
    message.includes("already exists")
  );
}

export default Payment;
