import Link from "next/link"
import { Activity, AlertTriangle, ArrowRight, CheckCircle2, Clock3, Sparkles } from "lucide-react"

import { Footer } from "../components/Footer"

const liveSystems = [
  ["AI chat", "Live", "Responds to engineering questions, code prompts, and technical debugging."],
  ["Docs generation", "Live", "Generate handovers, READMEs, and API docs from your pasted context or templates."],
  ["Architecture graphs", "Beta", "Visual graph mode is live. Layout quality is still being refined."],
  ["Accounts & plans", "Live", "Free and Pro accounts, usage tracking, templates, and billing all work end-to-end."],
  ["Pro checkout", "Live", "Yearly subscriptions are created and activated correctly at checkout."],
  ["Advanced exports", "Planned", "The feature exists in the product, but full export behavior is still being wired up."],
]

const betaNotes = [
  "Rainfall is in early access — the UI and some behaviors may still change.",
  "Several Pro features are fully working today, like usage limits and template uploads. A few others are still being refined before they're considered fully shipped.",
  "The current focus is reliability: better graph layouts, cleaner mode switching, stronger billing sync, and persistent workspace state.",
]

const workInProgress = [
  "Billing event handling for renewals, cancellations, failed payments, and refunds.",
  "More resilient usage tracking under heavy concurrent load.",
  "A full project and workspace system before unlimited projects is advertised as a core feature.",
  "Additional export formats and custom branding controls.",
  "Cleaner automated incident and status reporting as the product grows.",
]

function statusStyles(status: string) {
  if (status === "Live") return "border-emerald-300/18 bg-emerald-300/[0.08] text-emerald-100"
  if (status === "Beta") return "border-cyan-300/18 bg-cyan-300/[0.08] text-cyan-100"
  return "border-amber-300/18 bg-amber-300/[0.08] text-amber-100"
}

export default function StatusPage() {
  return (
    <main className="min-h-screen bg-[#05070b] text-white">
      <section className="relative overflow-hidden border-b border-white/10 px-5 py-20 sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div className="relative mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3.5 py-1.5 text-xs font-medium text-cyan-100">
            <Activity className="size-3.5" />
            Rainfall beta status
          </span>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-end">
            <div>
              <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">
                Core features are live. We're still improving the experience.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg">
                A plain-English look at what works today, what's in beta, and what's coming next.
              </p>
            </div>
            <div className="rounded-lg border border-emerald-300/18 bg-emerald-300/[0.07] p-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="size-5 text-emerald-300" />
                <div>
                  <p className="text-sm font-semibold text-white">Current public state</p>
                  <p className="mt-1 text-xs text-emerald-50/55">Beta, early access, open to new users.</p>
                </div>
              </div>
              <div className="mt-5 rounded-md border border-white/10 bg-black/20 p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/30">Last updated</p>
                <p className="mt-1 text-sm text-white/70">June 5, 2026</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/30">System snapshot</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">What is live right now.</h2>
          </div>
          <div className="grid gap-3">
            {liveSystems.map(([name, status, detail]) => (
              <div
                key={name}
                className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-[14rem_7rem_1fr] sm:items-center"
              >
                <span className="text-sm font-semibold text-white">{name}</span>
                <span className={`w-fit rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyles(status)}`}>
                  {status}
                </span>
                <p className="text-sm leading-6 text-white/48">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-cyan-300/18 bg-cyan-300/[0.06] p-6">
            <div className="flex items-center gap-3">
              <Sparkles className="size-5 text-cyan-200" />
              <h2 className="text-xl font-semibold text-white">Beta notes</h2>
            </div>
            <div className="mt-5 space-y-3">
              {betaNotes.map((item) => (
                <p key={item} className="rounded-md border border-cyan-300/12 bg-cyan-950/20 px-3 py-2 text-sm leading-6 text-cyan-50/65">
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-amber-300/18 bg-amber-300/[0.06] p-6">
            <div className="flex items-center gap-3">
              <Clock3 className="size-5 text-amber-300" />
              <h2 className="text-xl font-semibold text-white">Work in progress</h2>
            </div>
            <div className="mt-5 space-y-3">
              {workInProgress.map((item) => (
                <p key={item} className="rounded-md border border-amber-300/12 bg-black/20 px-3 py-2 text-sm leading-6 text-amber-50/65">
                  {item}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 rounded-lg border border-white/10 bg-white/[0.03] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-300" />
            <div>
              <h2 className="text-base font-semibold text-white">Need to report a problem?</h2>
              <p className="mt-1 text-sm leading-6 text-white/48">
                If checkout, generation, templates, or your workspace behaves unexpectedly, let us know.
              </p>
            </div>
          </div>
          <Link
            href="mailto:hello@rainfall.dev?subject=Rainfall%20status%20issue"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#05070b] transition hover:bg-white/90"
          >
            Report issue
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}