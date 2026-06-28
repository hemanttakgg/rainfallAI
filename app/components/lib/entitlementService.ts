import { Types } from "mongoose";

import { connectDB } from "@/app/components/lib/mongodb";
import Payment from "@/app/models/Payment";
import Plan, { type BillingInterval, type IFeatureRule, type IPlanDocument } from "@/app/models/Plan";
import Subscription from "@/app/models/Subscription";
import TokenUsage, { type ITokenUsageDocument } from "@/app/models/TokenUsage";
import User, { type IUserDocument } from "@/app/models/User";
import { estimateTokensFromText as estimateTokensFromTextValue } from "@/lib/tokenUsage";
import { sendInvoiceEmailAfterPayment } from "@/app/components/lib/invoiceEmailService";

const DEFAULT_TOKEN_WINDOW_DAYS = 2;
const SOFTILY_PROMO_MAX_REDEMPTIONS = 5;

type UsagePreview = {
  used: number;
  limit: number;
  remaining: number;
  resetsAt: Date;
  exhausted: boolean;
};

type AccessSnapshot = {
  userId: string;
  plan: {
    id: string;
    code: string;
    name: string;
    version: number;
  };
  subscription: {
    id: string;
    billingInterval: BillingInterval;
    status: string;
    provider: string;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
  } | null;
  features: Record<string, IFeatureRule>;
  tokenUsage: UsagePreview;
};

const DEFAULT_PLANS = [
  {
    code: "free",
    version: 1,
    name: "Free",
    description: "Starter access with a small AI token allowance.",
    isDefault: true,
    isActive: true,
    entitlements: {
      ai_generation: { enabled: true, limit: null, resetEveryDays: null, unit: "none", metadata: {} },
      template_upload: { enabled: false, limit: 0, resetEveryDays: null, unit: "upload", metadata: {} },
      advanced_export: { enabled: false, limit: 0, resetEveryDays: null, unit: "export", metadata: {} },
      custom_branding: { enabled: false, limit: 0, resetEveryDays: null, unit: "branding", metadata: {} },
      unlimited_projects: { enabled: false, limit: 3, resetEveryDays: null, unit: "project", metadata: {} },
      zoho_crm: { enabled: false, limit: 0, resetEveryDays: null, unit: "custom", metadata: {} },
      github_integration: { enabled: false, limit: 0, resetEveryDays: null, unit: "custom", metadata: {} },
      token_quota: { enabled: true, limit: 50000, resetEveryDays: 2, unit: "token", metadata: {} },
    },
    prices: [{ interval: "free", amount: 0, currency: "INR", active: true }],
    metadata: {},
  },
  {
    code: "pro",
    version: 1,
    name: "Pro",
    description: "Paid access with 3 million AI tokens every 30 days, uploads, templates, and advanced exports.",
    isDefault: false,
    isActive: true,
    entitlements: {
      ai_generation: { enabled: true, limit: null, resetEveryDays: null, unit: "none", metadata: {} },
      template_upload: { enabled: true, limit: null, resetEveryDays: null, unit: "upload", metadata: {} },
      advanced_export: { enabled: true, limit: null, resetEveryDays: null, unit: "export", metadata: {} },
      custom_branding: { enabled: true, limit: null, resetEveryDays: null, unit: "branding", metadata: {} },
      unlimited_projects: { enabled: true, limit: null, resetEveryDays: null, unit: "project", metadata: {} },
      zoho_crm: { enabled: true, limit: null, resetEveryDays: null, unit: "custom", metadata: {} },
      github_integration: { enabled: true, limit: null, resetEveryDays: null, unit: "custom", metadata: {} },
      token_quota: { enabled: true, limit: 3000000, resetEveryDays: 30, unit: "token", metadata: {} },
    },
    prices: [
      { interval: "month", amount: 59900, currency: "INR", active: true },
      { interval: "year", amount: 599000, currency: "INR", active: true },
    ],
    metadata: {},
  },
] as const;

export async function ensureDefaultPlans() {
  await connectDB();

  for (const plan of DEFAULT_PLANS) {
    await Plan.updateOne(
      { code: plan.code, version: plan.version },
      {
        $set: {
          name: plan.name,
          description: plan.description,
          isDefault: plan.isDefault,
          isActive: plan.isActive,
          entitlements: plan.entitlements,
          prices: plan.prices,
          metadata: plan.metadata,
        },
        $setOnInsert: {
          code: plan.code,
          version: plan.version,
        },
      },
      { upsert: true, runValidators: true }
    );
  }
}

export async function getOrCreateUserByClerkId(clerkId: string) {
  await connectDB();
  let user = await User.findByClerkId(clerkId);

  if (!user) {
    // Clerk webhooks should normally create the user. This fallback prevents quota checks from crashing.
    user = await User.create({
      clerkId,
      email: `${clerkId}@placeholder.rainfall.local`,
      name: "Rainfall User",
      status: "active",
    });
  }

  return user;
}

export async function getActivePlanForUser(userId: Types.ObjectId) {
  await ensureDefaultPlans();
  const subscription = await getActiveSubscriptionForUser(userId);

  if (subscription?.planId) return subscription.planId;

  const freePlan = await Plan.findOne({ code: "free", isActive: true }).sort({ version: -1 });
  if (!freePlan) throw new Error("Free plan is not configured");
  return freePlan;
}

export async function canAccessFeature(clerkId: string, featureKey: string) {
  const user = await getOrCreateUserByClerkId(clerkId);
  const plan = await getActivePlanForUser(user._id);
  const feature = getFeatureRule(plan, featureKey);

  return Boolean(feature?.enabled);
}

export async function getAccessSnapshot(clerkId: string): Promise<AccessSnapshot> {
  const user = await getOrCreateUserByClerkId(clerkId);
  await ensureDefaultPlans();

  const subscription = await getActiveSubscriptionForUser(user._id);
  const plan =
    subscription?.planId ||
    (await Plan.findOne({ code: "free", isActive: true }).sort({ version: -1 }));
  if (!plan) throw new Error("Free plan is not configured");

  const tokenUsage = await getTokenUsagePreview(user, plan);

  return {
    userId: user._id.toString(),
    plan: {
      id: plan._id.toString(),
      code: plan.code,
      name: plan.name,
      version: plan.version,
    },
    subscription: subscription
      ? {
          id: subscription._id.toString(),
          billingInterval: subscription.billingInterval,
          status: subscription.status,
          provider: subscription.provider,
          currentPeriodStart: subscription.currentPeriodStart.toISOString(),
          currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        }
      : null,
    features: Object.fromEntries(plan.entitlements ?? []),
    tokenUsage,
  };
}

async function getActiveSubscriptionForUser(userId: Types.ObjectId) {
  const now = new Date();

  return Subscription.findOne({
    userId,
    status: { $in: ["trialing", "active", "past_due"] },
    currentPeriodEnd: { $gt: now },
  })
    .sort({ currentPeriodEnd: -1 })
    .populate<{ planId: IPlanDocument }>("planId");
}

export async function consumeAiTokens(clerkId: string, estimatedTokens: number) {
  return recordAiTokenUsage(clerkId, estimatedTokens);
}

export async function getAiTokenQuota(clerkId: string, requestedTokens = 1) {
  const user = await getOrCreateUserByClerkId(clerkId);
  const plan = await getActivePlanForUser(user._id);
  const usage = await getFreshTokenUsage(user, plan);
  const remaining = Math.max(0, usage.limit - usage.used);
  const requested = Math.max(1, Math.ceil(requestedTokens));

  return {
    allowed: requested <= remaining,
    used: usage.used,
    limit: usage.limit,
    remaining,
    resetsAt: usage.resetsAt,
  };
}

export async function recordAiTokenUsage(
  clerkId: string,
  tokens: number,
  options: { allowOverage?: boolean; capAtLimit?: boolean } = {}
) {
  const user = await getOrCreateUserByClerkId(clerkId);
  const plan = await getActivePlanForUser(user._id);
  const usage = await getFreshTokenUsage(user, plan);
  const requested = Math.max(1, Math.ceil(tokens));
  const remaining = Math.max(0, usage.limit - usage.used);

  if (!options.allowOverage && requested > remaining && !options.capAtLimit) {
    return {
      allowed: false,
      used: usage.used,
      limit: usage.limit,
      remaining,
      resetsAt: usage.resetsAt,
    };
  }

  const charged = options.allowOverage ? requested : Math.min(requested, remaining);
  if (charged <= 0) {
    return {
      allowed: false,
      used: usage.used,
      limit: usage.limit,
      remaining,
      resetsAt: usage.resetsAt,
    };
  }

  usage.used += charged;
  usage.planId = plan._id;
  usage.limit = getTokenLimit(plan);
  await usage.save();

  return {
    allowed: requested <= remaining || Boolean(options.allowOverage),
    used: usage.used,
    limit: usage.limit,
    remaining: Math.max(0, usage.limit - usage.used),
    resetsAt: usage.resetsAt,
  };
}

export async function activateProSubscriptionFromPayment(input: {
  clerkId: string;
  customerEmail?: string;
  customerName?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amount: number;
  currency: string;
  billingInterval?: "month" | "year";
  method?: string | null;
  gatewayResponse: Record<string, unknown>;
}) {
  const user = await getOrCreateUserByClerkId(input.clerkId);
  await syncUserProfileFromPayment(user, {
    email: input.customerEmail,
    name: input.customerName,
  });
  await ensureDefaultPlans();

  const proPlan = await Plan.findOne({ code: "pro", isActive: true }).sort({ version: -1 });
  if (!proPlan) throw new Error("Pro plan is not configured");

  const existingPayment = await Payment.findOne({ razorpayOrderId: input.razorpayOrderId });
  const metadataInterval = existingPayment?.metadata?.billingInterval;
  const billingInterval = input.billingInterval || (metadataInterval === "year" ? "year" : "month");

  if (
    existingPayment?.status === "captured" &&
    existingPayment.razorpayPaymentId === input.razorpayPaymentId &&
    existingPayment.subscriptionId
  ) {
    const existingSubscription = await Subscription.findById(existingPayment.subscriptionId);

    if (existingSubscription) {
      return { user, plan: proPlan, subscription: existingSubscription, payment: existingPayment };
    }
  }

  const now = new Date();
  const currentPeriodEnd = new Date(now);
  if (billingInterval === "year") {
    currentPeriodEnd.setFullYear(currentPeriodEnd.getFullYear() + 1);
  } else {
    currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);
  }

  const subscription = await Subscription.findOneAndUpdate(
    { userId: user._id, status: { $in: ["active", "trialing", "past_due"] } },
    {
      $set: {
        planId: proPlan._id,
        billingInterval,
        status: "active",
        provider: "razorpay",
        currentPeriodStart: now,
        currentPeriodEnd,
        nextBillingAt: currentPeriodEnd,
        cancelAtPeriodEnd: false,
        canceledAt: null,
        expiredAt: null,
      },
      $push: {
        changeLog: {
          toPlanId: proPlan._id,
          changeType: "upgrade",
          effectiveAt: now,
          note: "Activated from Razorpay checkout verification.",
        },
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  const amount = input.amount || existingPayment?.amount || 0;
  const currency = input.currency || existingPayment?.currency || "INR";

  const payment = await Payment.findOneAndUpdate(
    { razorpayOrderId: input.razorpayOrderId },
    {
      $set: {
        userId: user._id,
        subscriptionId: subscription._id,
        planId: proPlan._id,
        provider: "razorpay",
        razorpayPaymentId: input.razorpayPaymentId,
        razorpaySignatureVerified: true,
        amount,
        currency,
        method: input.method ?? existingPayment?.method ?? null,
        status: "captured",
        metadata: {
          ...(existingPayment?.metadata ?? {}),
          billingInterval,
        },
        gatewayResponse: input.gatewayResponse,
      },
      $setOnInsert: {
        invoice: { taxAmount: 0, metadata: {} },
      },
      $push: {
        timeline: {
          status: "captured",
          at: now,
          message: "Payment verified and Pro subscription activated.",
          gatewayPayload: input.gatewayResponse,
        },
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  subscription.lastPaymentId = payment._id;
  await subscription.save();
  await resetTokenWindowForPlan(user._id, proPlan);

  try {
    await sendInvoiceEmailAfterPayment({
      user,
      plan: proPlan,
      payment,
      recipientEmail: input.customerEmail,
      recipientName: input.customerName,
    });
  } catch (error) {
    console.error("Invoice email error:", error);
  }

  return { user, plan: proPlan, subscription, payment };
}

export async function activateProSubscriptionFromPromo(input: {
  clerkId: string;
  promoCode: string;
  customerEmail?: string;
  customerName?: string;
}) {
  const normalizedPromoCode = input.promoCode.trim().toUpperCase();

  if (normalizedPromoCode !== "SOFTILY") {
    throw new Error("Invalid promo code");
  }

  const user = await getOrCreateUserByClerkId(input.clerkId);
  await syncUserProfileFromPayment(user, {
    email: input.customerEmail,
    name: input.customerName,
  });
  await ensureDefaultPlans();

  const proPlan = await Plan.findOne({ code: "pro", isActive: true }).sort({ version: -1 });
  if (!proPlan) throw new Error("Pro plan is not configured");

  const existingRedemption = await Payment.findOne({
    userId: user._id,
    "metadata.promoCode": normalizedPromoCode,
  });

  if (existingRedemption) {
    const subscription = await Subscription.findOne({
      userId: user._id,
      lastPaymentId: existingRedemption._id,
    }).sort({ updatedAt: -1 });

    return {
      user,
      plan: proPlan,
      subscription,
      payment: existingRedemption,
      alreadyRedeemed: true,
    };
  }

  const redeemedUserIds = await Payment.distinct("userId", {
    status: "captured",
    "metadata.promoCode": normalizedPromoCode,
  });

  if (redeemedUserIds.length >= SOFTILY_PROMO_MAX_REDEMPTIONS) {
    throw new Error("This promo code has reached its 5-user limit");
  }

  const now = new Date();
  const currentPeriodEnd = new Date(now);
  currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);

  const subscription = await Subscription.findOneAndUpdate(
    { userId: user._id, status: { $in: ["active", "trialing", "past_due"] } },
    {
      $set: {
        planId: proPlan._id,
        billingInterval: "month",
        status: "active",
        provider: "promo",
        currentPeriodStart: now,
        currentPeriodEnd,
        nextBillingAt: null,
        cancelAtPeriodEnd: true,
        canceledAt: null,
        expiredAt: null,
        metadata: {
          promoCode: normalizedPromoCode,
          promoActivatedAt: now.toISOString(),
          promoAccessEndsAt: currentPeriodEnd.toISOString(),
        },
      },
      $push: {
        changeLog: {
          toPlanId: proPlan._id,
          changeType: "upgrade",
          effectiveAt: now,
          note: `Activated from ${normalizedPromoCode} promo code.`,
        },
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  const payment = await Payment.create({
    userId: user._id,
    subscriptionId: subscription._id,
    planId: proPlan._id,
    provider: "promo",
    razorpayOrderId: `promo_${normalizedPromoCode}_${user._id.toString()}_${Date.now()}`,
    razorpayPaymentId: null,
    razorpaySignatureVerified: true,
    amount: 0,
    currency: "INR",
    status: "captured",
    method: "promo",
    invoice: {
      taxAmount: 0,
      metadata: {
        promoCode: normalizedPromoCode,
        customerEmail: input.customerEmail || user.email,
        accessEndsAt: currentPeriodEnd.toISOString(),
      },
    },
    metadata: {
      promoCode: normalizedPromoCode,
      promoMaxRedemptions: SOFTILY_PROMO_MAX_REDEMPTIONS,
      accessEndsAt: currentPeriodEnd.toISOString(),
      receipt: `promo_${normalizedPromoCode.toLowerCase()}_${Date.now()}`,
    },
    gatewayResponse: {
      provider: "promo",
      promoCode: normalizedPromoCode,
    },
    timeline: [
      {
        status: "captured",
        at: now,
        message: `Promo code ${normalizedPromoCode} activated one month of Pro.`,
        gatewayPayload: { promoCode: normalizedPromoCode },
      },
    ],
  });

  subscription.lastPaymentId = payment._id;
  await subscription.save();
  await resetTokenWindowForPlan(user._id, proPlan);

  try {
    await sendInvoiceEmailAfterPayment({
      user,
      plan: proPlan,
      payment,
      recipientEmail: input.customerEmail,
      recipientName: input.customerName,
    });
  } catch (error) {
    console.error("Promo confirmation email error:", error);
  }

  return { user, plan: proPlan, subscription, payment };
}

async function syncUserProfileFromPayment(
  user: IUserDocument,
  profile: { email?: string; name?: string }
) {
  const email = profile.email;
  const name = profile.name?.trim();
  const hasRealEmail = Boolean(email && !email.endsWith("@placeholder.rainfall.local"));
  const hasUsefulName = Boolean(name && name.length >= 2);
  let changed = false;

  if (hasRealEmail && email && user.email.endsWith("@placeholder.rainfall.local")) {
    const existingUserWithEmail = await User.exists({
      _id: { $ne: user._id },
      email,
    });

    if (!existingUserWithEmail) {
      user.email = email;
      changed = true;
    }
  }

  if (hasUsefulName && name && user.name === "Rainfall User") {
    user.name = name;
    changed = true;
  }

  if (changed) {
    await user.save();
  }
}

export function estimateTokensFromText(text: string, maxOutputTokens: number) {
  return estimateTokensFromTextValue(text, maxOutputTokens);
}

function getFeatureRule(plan: IPlanDocument, featureKey: string) {
  return plan.entitlements?.get(featureKey) ?? null;
}

function getTokenLimit(plan: IPlanDocument) {
  const rule = getFeatureRule(plan, "token_quota");
  return Number(rule?.limit ?? 0);
}

function getResetDays(plan: IPlanDocument) {
  const rule = getFeatureRule(plan, "token_quota");
  return Number(rule?.resetEveryDays ?? DEFAULT_TOKEN_WINDOW_DAYS);
}

async function getTokenUsagePreview(user: IUserDocument, plan: IPlanDocument): Promise<UsagePreview> {
  const usage = await getFreshTokenUsage(user, plan);

  return {
    used: usage.used,
    limit: usage.limit,
    remaining: Math.max(0, usage.limit - usage.used),
    resetsAt: usage.resetsAt,
    exhausted: usage.used >= usage.limit,
  };
}

async function getFreshTokenUsage(user: IUserDocument, plan: IPlanDocument): Promise<ITokenUsageDocument> {
  const now = new Date();
  const limit = getTokenLimit(plan);
  const resetMs = getResetDays(plan) * 24 * 60 * 60 * 1000 || DEFAULT_TOKEN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

  let usage = await TokenUsage.findOne({ userId: user._id, scope: "ai_tokens" });

  if (!usage || usage.resetsAt <= now) {
    usage = await TokenUsage.findOneAndUpdate(
      { userId: user._id, scope: "ai_tokens" },
      {
        $set: {
          planId: plan._id,
          used: 0,
          limit,
          windowStartedAt: now,
          resetsAt: new Date(now.getTime() + resetMs),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    if (!usage) throw new Error("Could not create token usage window");
  } else if (!usage.planId.equals(plan._id) || usage.limit !== limit) {
    usage.planId = plan._id;
    usage.limit = limit;
    const expectedResetAt = new Date(usage.windowStartedAt.getTime() + resetMs);
    if (usage.resetsAt < expectedResetAt) usage.resetsAt = expectedResetAt;
    await usage.save();
  }

  return usage;
}

async function resetTokenWindowForPlan(userId: Types.ObjectId, plan: IPlanDocument) {
  const now = new Date();
  const resetMs = getResetDays(plan) * 24 * 60 * 60 * 1000 || DEFAULT_TOKEN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

  await TokenUsage.findOneAndUpdate(
    { userId, scope: "ai_tokens" },
    {
      $set: {
        planId: plan._id,
        used: 0,
        limit: getTokenLimit(plan),
        windowStartedAt: now,
        resetsAt: new Date(now.getTime() + resetMs),
      },
    },
    { upsert: true, runValidators: true }
  );
}
