import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { ArrowRight, Clock3, RefreshCw, ShieldCheck } from "lucide-react";

export default async function PaymentProcessingPage() {
  await auth.protect();

  return (
    <main className="min-h-screen bg-[#040609] px-5 py-20 text-white sm:px-8">
      <section className="mx-auto grid min-h-[70vh] max-w-5xl place-items-center">
        <div className="w-full max-w-2xl border-y border-white/[0.08] py-12">
          <div className="inline-flex items-center gap-2 rounded-lg border border-amber-300/18 bg-amber-300/[0.08] px-3 py-2 text-xs font-medium text-amber-100">
            <Clock3 className="size-3.5" />
            Payment processing
          </div>

          <h1 className="mt-7 text-4xl font-semibold leading-tight text-white sm:text-5xl">
            Your payment is being confirmed.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-white/56">
            We are waiting for final confirmation from Razorpay before updating your membership. This usually completes quickly.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="border-l border-cyan-300/24 bg-white/[0.025] px-4 py-4">
              <ShieldCheck className="size-5 text-cyan-100" />
              <h2 className="mt-3 text-sm font-semibold text-white">Access stays protected</h2>
              <p className="mt-2 text-sm leading-6 text-white/46">
                Pro unlocks only after the payment is confirmed.
              </p>
            </div>
            <div className="border-l border-amber-300/24 bg-white/[0.025] px-4 py-4">
              <RefreshCw className="size-5 text-amber-100" />
              <h2 className="mt-3 text-sm font-semibold text-white">You can refresh later</h2>
              <p className="mt-2 text-sm leading-6 text-white/46">
                If confirmation completes in the background, your workspace will reflect the updated plan.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] px-6 text-sm font-semibold text-cyan-50 transition hover:border-cyan-100/36 hover:bg-cyan-200/[0.12]"
            >
              Check workspace
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/report-issue"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.025] px-6 text-sm font-semibold text-white/58 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white/82"
            >
              Report an issue
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
