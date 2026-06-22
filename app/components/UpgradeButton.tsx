"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";

type RazorpayCheckoutResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayFailureResponse = {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
};

type RazorpayConstructor = new (options: Record<string, unknown>) => {
  open: () => void;
  on: (event: "payment.failed", callback: (response: RazorpayFailureResponse) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

type UpgradeButtonProps = {
  interval?: "month" | "year";
  label?: string;
}

const RAZORPAY_CHECKOUT_URL = "https://checkout.razorpay.com/v1/checkout.js";
let razorpayCheckoutPromise: Promise<void> | null = null;

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();

  if (!razorpayCheckoutPromise) {
    razorpayCheckoutPromise = new Promise<void>((resolve, reject) => {
      const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_CHECKOUT_URL}"]`);

      if (existingScript) {
        existingScript.addEventListener("load", () => resolve(), { once: true });
        existingScript.addEventListener("error", () => reject(new Error("Payment checkout could not be loaded")), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = RAZORPAY_CHECKOUT_URL;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Payment checkout could not be loaded"));
      document.body.appendChild(script);
    });
  }

  return razorpayCheckoutPromise;
}

export default function UpgradeButton({ interval = "month", label = "Go Pro" }: UpgradeButtonProps) {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const [pending, setPending] = useState(false);
  const checkoutKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

  const handlePayment = async () => {
    if (!isLoaded || pending) return;

    if (!isSignedIn) {
      router.push("/login");
      return;
    }

    if (!checkoutKey) {
      toast.error("Payment checkout is not configured yet.");
      return;
    }

    setPending(true);

    try {
      await loadRazorpayCheckout();

      if (!window.Razorpay) {
        throw new Error("Payment checkout could not be loaded");
      }

      console.log("[Rainfall payment] Starting checkout", { interval });

      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ interval }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (!res.ok) {
        throw new Error("Could not start checkout");
      }

      const order = await res.json();

      console.log("[Rainfall payment] Razorpay order received", {
        orderId: order?.id,
        amount: order?.amount,
        currency: order?.currency,
        status: order?.status,
        receipt: order?.receipt,
      });

      if (!order?.id) {
        throw new Error("Payment order was not created");
      }

      async function recordPaymentAttempt(input: {
        status: "failed" | "expired";
        reason: string;
        razorpayPaymentId?: string;
        gatewayPayload?: Record<string, unknown>;
      }) {
        await fetch("/api/payment-attempt", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            razorpayOrderId: order.id,
            razorpayPaymentId: input.razorpayPaymentId,
            status: input.status,
            reason: input.reason,
            gatewayPayload: input.gatewayPayload ?? {},
          }),
        }).catch(() => null);
      }

      const options = {
        key: checkoutKey,
        amount: order.amount,
        currency: order.currency,
        name: "Rainfall AI",
        description: interval === "year" ? "Pro Yearly Membership" : "Pro Membership",
        order_id: order.id,

        handler: async (response: RazorpayCheckoutResponse) => {
          try {
            console.log("[Rainfall payment] Checkout success callback", {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              hasSignature: Boolean(response.razorpay_signature),
            });

            const verify = await fetch("/api/verify-payment", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(response),
            });

            const result = await verify.json();

            console.log("[Rainfall payment] Verification response", {
              ok: verify.ok,
              status: verify.status,
              result,
            });

            if (verify.status === 202 && result.status === "authorized") {
              toast.info(result.error || "Payment is processing. Access will unlock once Razorpay confirms capture.");
              window.location.href = "/payment-processing";
              return;
            }

            if (!verify.ok || !result.success) {
              throw new Error(result.error || "Payment verification failed");
            }

            window.location.href = "/payment-success";
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Payment verification failed");
            setPending(false);
          }
        },
        modal: {
          ondismiss: async () => {
            console.log("[Rainfall payment] Checkout dismissed", {
              orderId: order.id,
              interval,
            });

            await recordPaymentAttempt({
              status: "expired",
              reason: "Checkout was closed before payment completion.",
            });
            toast.info("Checkout closed. No payment was completed.");
            setPending(false);
          },
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on("payment.failed", async (response: RazorpayFailureResponse) => {
        const description = response.error?.description || response.error?.reason || "Payment failed. Please try again.";

        console.log("[Rainfall payment] Checkout failed", {
          orderId: response.error?.metadata?.order_id || order.id,
          paymentId: response.error?.metadata?.payment_id,
          code: response.error?.code,
          reason: response.error?.reason,
          description,
          raw: response,
        });

        await recordPaymentAttempt({
          status: "failed",
          reason: description,
          razorpayPaymentId: response.error?.metadata?.payment_id,
          gatewayPayload: response as Record<string, unknown>,
        });
        toast.error(description);
        setPending(false);
      });

      paymentObject.open();
    } catch (error) {
      console.log("[Rainfall payment] Checkout start error", {
        message: error instanceof Error ? error.message : "Could not start checkout",
        error,
      });
      toast.error(error instanceof Error ? error.message : "Could not start checkout");
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePayment}
      disabled={!isLoaded || pending}
      className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-white text-[#040609] font-semibold transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Opening checkout..." : label}
    </button>
  );
}
