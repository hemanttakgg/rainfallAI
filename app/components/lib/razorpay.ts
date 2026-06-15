import crypto from "crypto";
import Razorpay from "razorpay";

export type RazorpayMode = "test" | "live" | "unknown";

export type RazorpayPaymentEntity = {
  id?: string;
  order_id?: string;
  status?: string;
  amount?: number;
  currency?: string;
  method?: string;
  captured?: boolean;
  created_at?: number;
  notes?: Record<string, unknown>;
  [key: string]: unknown;
};

export class RazorpayConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RazorpayConfigurationError";
  }
}

export function getRazorpayModeFromKey(key: string | undefined): RazorpayMode {
  if (!key) return "unknown";
  if (key.startsWith("rzp_test_")) return "test";
  if (key.startsWith("rzp_live_")) return "live";
  return "unknown";
}

export function getRazorpayReadiness() {
  const checkoutKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const serverKeyId = process.env.RAZORPAY_KEY_ID;
  const serverKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const checkoutMode = getRazorpayModeFromKey(checkoutKeyId);
  const serverMode = getRazorpayModeFromKey(serverKeyId);
  const missing = [
    !checkoutKeyId && "NEXT_PUBLIC_RAZORPAY_KEY_ID",
    !serverKeyId && "RAZORPAY_KEY_ID",
    !serverKeySecret && "RAZORPAY_KEY_SECRET",
  ].filter(Boolean) as string[];

  return {
    checkoutKeyId,
    serverKeyId,
    serverKeySecret,
    webhookSecret,
    checkoutMode,
    serverMode,
    missing,
    checkoutConfigured: Boolean(checkoutKeyId),
    serverConfigured: Boolean(serverKeyId && serverKeySecret),
    webhookConfigured: Boolean(webhookSecret),
    keyIdMatches: Boolean(checkoutKeyId && serverKeyId && checkoutKeyId === serverKeyId),
    modeMismatch:
      checkoutMode !== "unknown" &&
      serverMode !== "unknown" &&
      checkoutMode !== serverMode,
  };
}

export function assertRazorpayCheckoutReady() {
  const readiness = getRazorpayReadiness();

  if (!readiness.checkoutConfigured || !readiness.serverConfigured) {
    throw new RazorpayConfigurationError(
      `Razorpay is missing required environment variables: ${readiness.missing.join(", ")}`
    );
  }

  if (!readiness.keyIdMatches) {
    throw new RazorpayConfigurationError(
      "Razorpay checkout key and server key must use the same Key ID."
    );
  }

  if (readiness.modeMismatch) {
    throw new RazorpayConfigurationError(
      "Razorpay checkout key and server key must both be Test keys or both be Live keys."
    );
  }

  return readiness as typeof readiness & {
    checkoutKeyId: string;
    serverKeyId: string;
    serverKeySecret: string;
  };
}

export function getRazorpayClient() {
  const readiness = assertRazorpayCheckoutReady();

  return new Razorpay({
    key_id: readiness.serverKeyId,
    key_secret: readiness.serverKeySecret,
  });
}

export function verifyRazorpayCheckoutSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}) {
  const readiness = assertRazorpayCheckoutReady();
  const expected = crypto
    .createHmac("sha256", readiness.serverKeySecret)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");

  return timingSafeEqualHex(expected, input.signature);
}

export function verifyRazorpayWebhookSignature(rawBody: string, signature: string | null) {
  const readiness = getRazorpayReadiness();

  if (!readiness.webhookSecret) {
    throw new RazorpayConfigurationError("RAZORPAY_WEBHOOK_SECRET is not configured.");
  }

  if (!signature) return false;

  const expected = crypto
    .createHmac("sha256", readiness.webhookSecret)
    .update(rawBody)
    .digest("hex");

  return timingSafeEqualHex(expected, signature);
}

function timingSafeEqualHex(expected: string, received: string) {
  if (!received || expected.length !== received.length) return false;

  try {
    const expectedBuffer = Buffer.from(expected, "hex");
    const receivedBuffer = Buffer.from(received, "hex");
    if (expectedBuffer.length !== receivedBuffer.length) return false;

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  } catch {
    return false;
  }
}
