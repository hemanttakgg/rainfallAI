"use client";

type RazorpayCheckoutResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayConstructor = new (options: Record<string, unknown>) => {
  open: () => void;
};

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

export default function UpgradeButton() {
  const handlePayment = async () => {
    const res = await fetch("/api/create-order", {
      method: "POST",
    });

    const order = await res.json();

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: "Rainfall AI",
      description: "Pro Membership",
      order_id: order.id,

      handler: async (response: RazorpayCheckoutResponse) => {
       const verify = await fetch("/api/verify-payment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(response),
  });

  const result = await verify.json();
  console.log("Payment verification result:", result);

  if (result.success) {
    window.location.href = "/payment-success";
  }
      },
    };

    if (!window.Razorpay) {
      console.error("Razorpay checkout script is not loaded");
      return;
    }

    const paymentObject = new window.Razorpay(options);

    paymentObject.open();
  };

  return (
    <button
      onClick={handlePayment}
      className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-white text-[#040609] font-semibold"
    >
      Go Pro
    </button>
  );
}
