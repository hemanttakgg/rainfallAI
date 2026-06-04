import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { ArrowRight, CheckCircle2, Sparkles, ShieldCheck, Zap } from "lucide-react";

const perks = [
  "Unlimited visual generations",
  "Priority processing",
  "Early access features",
  "Premium support",
];

const nextSteps = [
  {
    title: "Open your workspace",
    desc: "Jump straight into your dashboard and start using Pro features.",
    href: "/dashboard",
    primary: true,
  },
  {
    title: "Explore what’s unlocked",
    desc: "See the tools, limits, and features included in your plan.",
    href: "/features",
    primary: false,
  },
];

export default async function PaymentSuccessPage() {
  await auth.protect();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050816] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(120,119,198,0.22),_transparent_35%),radial-gradient(circle_at_80%_20%,_rgba(59,130,246,0.16),_transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.12),_transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.03),transparent_18%,transparent_82%,rgba(255,255,255,0.02))]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-14 sm:px-10 lg:px-12">
        <div className="grid w-full gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <section className="flex flex-col justify-center">
            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 backdrop-blur-md">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              Rainfall AI Pro is active
            </div>

            <div className="max-w-2xl">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Welcome to Rainfall Pro.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
                Your payment has been verified. The workspace is now unlocked,
                and your premium membership is ready.
              </p>
            </div>

            <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2">
              {perks.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-md"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  <span className="text-sm font-medium text-white/85">{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-[#050816] transition hover:-translate-y-0.5 hover:bg-white/90"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-2xl border border-white/12 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white/90 backdrop-blur-md transition hover:border-white/20 hover:bg-white/8"
              >
                Return Home
              </Link>
            </div>
          </section>

          <aside className="flex items-center">
            <div className="w-full rounded-[28px] border border-white/10 bg-white/7 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-6">
              <div className="rounded-3xl border border-white/10 bg-[#0b1020]/80 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-white/55">Membership</p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                      Pro Plan Active
                    </h2>
                  </div>
                  <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    Verified
                  </div>
                </div>

                <div className="mt-6 space-y-4 rounded-2xl border border-white/8 bg-white/5 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/55">Status</span>
                    <span className="font-medium text-white">Active</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/55">Plan</span>
                    <span className="font-medium text-white">Rainfall AI Pro</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/55">Access</span>
                    <span className="font-medium text-white">Full features</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/55">Support</span>
                    <span className="font-medium text-white">Priority queue</span>
                  </div>
                </div>

                <div className="mt-5 grid gap-3">
                  {nextSteps.map((step) => (
                    <Link
                      key={step.title}
                      href={step.href}
                      className={`group rounded-2xl border p-4 transition hover:-translate-y-0.5 ${
                        step.primary
                          ? "border-cyan-400/25 bg-cyan-400/10"
                          : "border-white/10 bg-white/5 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">{step.title}</p>
                          <p className="mt-1 text-sm leading-6 text-white/60">
                            {step.desc}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-white/50 transition group-hover:translate-x-0.5 group-hover:text-white" />
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/65">
                  <ShieldCheck className="h-4 w-4 text-cyan-300" />
                  Secure checkout completed successfully.
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between px-1 text-xs text-white/35">
                <div className="inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5" />
                  Fast activation
                </div>
                <div>Rainfall AI</div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
