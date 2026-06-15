import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  LifeBuoy,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import { Footer } from "@/app/components/Footer";

const assurance = [
  {
    icon: CreditCard,
    title: "Secure Razorpay checkout",
    body: "Payments for Rainfall Pro are completed through Razorpay's hosted checkout experience.",
  },
  {
    icon: ShieldCheck,
    title: "Verified activation",
    body: "Pro access is activated only after Rainfall confirms the payment status on the server.",
  },
  {
    icon: FileText,
    title: "Account-level records",
    body: "Successful payments are linked to your Rainfall account for membership and support history.",
  },
  {
    icon: LifeBuoy,
    title: "Clear support path",
    body: "If payment and access ever fall out of sync, the issue page gives support the details they need.",
  },
];

const flow = [
  ["Choose a plan", "Select monthly or yearly Pro membership from the pricing page."],
  ["Complete checkout", "Confirm the payment in Razorpay using your preferred supported method."],
  ["Rainfall verifies", "The payment is checked before membership access is changed."],
  ["Start using Pro", "Once confirmed, your workspace unlocks the Pro feature set."],
];

const questions = [
  {
    q: "When does Pro activate?",
    a: "Usually immediately after a successful checkout. If a payment is authorized but still processing, access unlocks after payment confirmation.",
  },
  {
    q: "What happens if checkout is closed?",
    a: "No Pro access is activated unless Razorpay confirms a successful payment.",
  },
  {
    q: "Where can I report a billing issue?",
    a: "Use the Report an Issue page and include your account email, plan, payment time, and Razorpay payment id if available.",
  },
  {
    q: "Which currency is used?",
    a: "Rainfall Pro is currently priced in INR for monthly and yearly memberships.",
  },
];

export default function PaymentsPage() {
  return (
    <main className="min-h-screen bg-[#040609] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-45" aria-hidden />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,6,9,0.76), #040609 92%), radial-gradient(ellipse at 18% 0%, rgba(14,165,233,0.14), transparent 44%), radial-gradient(ellipse at 82% 8%, rgba(16,185,129,0.10), transparent 40%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/18 bg-cyan-300/[0.08] px-3 py-2 text-xs font-medium text-cyan-100">
              <CreditCard className="size-3.5" />
              Billing
            </div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.06] text-white sm:text-6xl">
              Payments handled with the same care as your workspace.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/56 sm:text-lg">
              Rainfall Pro checkout is processed securely through Razorpay. Your membership is updated after payment confirmation, so access and billing stay aligned.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/membership#plans"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] px-6 text-sm font-semibold text-cyan-50 transition hover:border-cyan-100/36 hover:bg-cyan-200/[0.12]"
              >
                View plans
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/report-issue"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.025] px-6 text-sm font-semibold text-white/58 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white/82"
              >
                Billing support
              </Link>
            </div>
          </div>

          <div className="rainfall-edge-glow overflow-hidden rounded-lg border border-white/[0.10] bg-[#080c12]/95">
            <div className="flex h-11 items-center gap-2 border-b border-white/[0.08] bg-white/[0.035] px-4">
              <span className="size-2.5 rounded-full bg-rose-300/80" />
              <span className="size-2.5 rounded-full bg-amber-300/80" />
              <span className="size-2.5 rounded-full bg-emerald-300/80" />
              <span className="ml-3 text-xs text-white/38">Membership status</span>
            </div>
            <div className="grid gap-4 p-5">
              {[
                ["Provider", "Razorpay"],
                ["Plan", "Rainfall Pro"],
                ["Activation", "After payment confirmation"],
                ["Support", "Account-linked payment history"],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-[0.82fr_1fr] gap-4 border-l border-cyan-300/24 bg-white/[0.025] px-4 py-3 text-sm">
                  <span className="text-white/42">{label}</span>
                  <span className="font-medium text-white/82">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.78fr_1.22fr]">
          <div>
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Checkout flow</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              A straightforward path from plan to access.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/52">
              The payment experience is intentionally simple: select a plan, complete checkout, wait for confirmation, and continue in the workspace.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {flow.map(([title, body], index) => (
              <article key={title} className="border-l border-white/[0.10] bg-white/[0.02] px-5 py-4">
                <span className="flex size-7 items-center justify-center rounded-md border border-cyan-300/18 bg-cyan-300/[0.08] text-xs font-semibold text-cyan-100">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/48">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase text-emerald-200/62">Payment assurance</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Built for clean activation and traceable support.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-white/52">
              Rainfall does not store sensitive card, UPI, or banking credentials. Payment completion happens through Razorpay, while Rainfall keeps only the account and membership records needed to operate the product.
            </p>
          </div>
          <div className="grid gap-3">
            {assurance.map(({ icon: Icon, title, body }) => (
              <article key={title} className="border-l border-white/[0.10] bg-white/[0.02] px-5 py-4">
                <Icon className="size-5 text-cyan-100" />
                <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/48">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Billing questions</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Clear answers before and after checkout.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/52">
              For account-specific payment help, use the dedicated issue page so the team can trace the checkout and membership state.
            </p>
          </div>
          <div className="divide-y divide-white/[0.07] overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.032]">
            {questions.map((item) => (
              <div key={item.q} className="px-5 py-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-white">
                  <CheckCircle2 className="size-4 text-emerald-200" />
                  {item.q}
                </p>
                <p className="mt-2 text-sm leading-6 text-white/50">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-3 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-100/80">
            <LockKeyhole className="size-4" />
            Secure checkout, verified activation, and support-ready records.
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/membership#plans"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-[0.98]"
            >
              Choose plan
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/payment-processing"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/[0.09] bg-white/[0.025] px-6 text-sm font-semibold text-white/58 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white/82"
            >
              Processing status
              <Clock3 className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
