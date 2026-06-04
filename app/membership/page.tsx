import Link from "next/link"
import { ArrowRight, Check, FileText, Gauge, Network, ShieldCheck, Sparkles, Users } from "lucide-react"
import UpgradeButton from "../components/UpgradeButton"
import { Footer } from "../components/Footer"
import { PromoCodeForm } from "../components/PromoCodeForm"

const modes = [
  {
    icon: FileText,
    label: "Docs mode",
    color: "text-sky-400",
    bg: "bg-sky-500/[0.07] border-sky-500/20",
    pill: "bg-sky-500/10 text-sky-300 border-sky-500/20",
    headline: "Turn messy context into clean documentation.",
    body:
      "Paste a codebase, upload a spec, or describe a system — Rainfall writes the handover doc, README, or technical brief for you. Fast, structured, and ready to ship.",
    features: ["Handover docs", "README generation", "API documentation", "Technical briefs"],
  },
  {
    icon: Network,
    label: "Visualize mode",
    color: "text-violet-400",
    bg: "bg-violet-500/[0.07] border-violet-500/20",
    pill: "bg-violet-500/10 text-violet-300 border-violet-500/20",
    headline: "See your code, architecture, and systems as diagrams.",
    body:
      "Drop in any code, describe a system, or reference a repo — Rainfall renders it as a live diagram: flow charts, architecture maps, dependency graphs, ERDs, and more.",
    features: ["Architecture diagrams", "Flow charts", "Dependency graphs", "ERD & data models"],
  },
]

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "",
    note: "For exploring both modes with lightweight inputs.",
    cta: "Start free",
    href: "/signup",
    highlighted: false,
    features: [
      "Docs mode — manual paste input",
      "Visualize mode — basic diagrams",
      "Markdown export",
      "Starter templates",
    ],
  },
  {
    name: "Pro",
    price: "$29",
    period: "/mo",
    note: "For operators, founders, and builders shipping serious work.",
    cta: "Go Pro",
    href: "/signup",
    highlighted: true,
    badge: "Most popular",
    features: [
      "File uploads for docs & code",
      "Longer generations in both modes",
      "Premium handover formatting",
      "Complex diagram rendering",
      "Priority AI capacity",
    ],
  },
  {
  name: "Pro Yearly",
  price: "$290",
  period: "/yr",
  note: "Everything in Pro with 2 months free when billed annually.",
  cta: "Go Yearly",
  href: "/signup",
  highlighted: false,
  badge: "Best value",
  features: [
    "Everything in Pro",
    "File uploads for docs & code",
    "Longer generations",
    "Complex diagram rendering",
    "Priority AI capacity",
    "Save 17% vs monthly billing",
  ],
}
]

const faqs = [
  {
    q: "What's the difference between Docs mode and Visualize mode?",
    a: "Docs mode produces written output — handovers, READMEs, technical briefs. Visualize mode produces diagrams — architecture maps, flow charts, ERDs, dependency graphs. Both run in the same workspace; you switch between them per session.",
  },
  {
    q: "Can I use Rainfall without a membership?",
    a: "Yes. The free plan covers lightweight use of both modes with manual paste input and basic diagram exports.",
  },
  {
    q: "Do Pro and Scale unlock both modes?",
    a: "Yes. All paid plans apply to both Docs and Visualize — file uploads, longer outputs, and priority capacity work across both.",
  },
  {
    q: "Do teams get shared templates?",
    a: "Yes. Scale is built around repeatable patterns: shared doc templates, diagram templates, and workspace controls.",
  },
]

export default function MembershipPage() {
  return (
    <main className="bg-[#040609] text-white antialiased">

      {/* ─── HERO ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-5 pb-20 pt-20 sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
          style={{
            width: 1000,
            height: 420,
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(139,92,246,0.09) 0%, rgba(14,165,233,0.07) 40%, transparent 70%)",
          }}
        />

        <div className="relative mx-auto max-w-7xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/50">
            <Sparkles className="size-3 text-violet-400" />
            One workspace. Two modes. Unlimited leverage.
          </span>

          <h1 className="mt-7 max-w-4xl text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white">
            Write the docs.{" "}
            <span
              style={{
                background: "linear-gradient(120deg, #818cf8 0%, #38bdf8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Draw the architecture.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-white/45 sm:text-lg">
            Rainfall gives you a Docs mode for clean, AI-written documentation and a
            Visualize mode for architecture diagrams, flow charts, and dependency maps —
            both powered by the same context-aware workspace.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-95"
            >
              Get started free
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="#plans"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 text-sm font-medium text-white/60 transition hover:bg-white/[0.07] hover:text-white"
            >
              View plans
            </Link>
          </div>
        </div>
      </section>

      {/* ─── TWO MODES ────────────────────────────────────── */}
      <section className="border-y border-white/[0.06] px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="mb-8 text-xs font-medium uppercase tracking-widest text-white/25">
            What&apos;s inside
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            {modes.map(({ icon: Icon, label, color, bg, pill, headline, body, features }) => (
              <div
                key={label}
                className={`rounded-2xl border p-7 ${bg}`}
              >
                <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${pill}`}>
                  <Icon className={`size-3 ${color}`} />
                  {label}
                </span>
                <h2 className="mt-5 text-xl font-semibold leading-snug tracking-tight text-white">
                  {headline}
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-white/45">{body}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {features.map((f) => (
                    <li
                      key={f}
                      className="rounded-md border border-white/[0.07] bg-white/[0.04] px-3 py-1 text-xs text-white/50"
                    >
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── UPGRADE BANNER ───────────────────────────────── */}
      <div className="bg-white/[0.02] px-5 py-4 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05]">
              <Gauge className="size-4 text-sky-400" />
            </span>
            <div>
              <p className="text-sm font-medium text-white">
                Membership unlocks the full workspace.
              </p>
              <p className="text-xs text-white/35">
                File uploads, longer outputs, and complex diagrams — across both modes.
              </p>
            </div>
          </div>
          <Link
            href="/signup"
            className="inline-flex h-9 shrink-0 items-center rounded-full bg-white px-5 text-sm font-semibold text-[#040609] transition hover:bg-white/90"
          >
            Create account
          </Link>
        </div>
      </div>

      {/* ─── PLANS ────────────────────────────────────────── */}
      <section id="plans" className="px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-white">
              Simple, transparent pricing
            </h2>
            <p className="mt-2 text-sm text-white/35">
              Every plan covers both modes. No seat minimums. Cancel any time.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`relative rounded-2xl border p-7 transition-all ${
                  plan.highlighted
                    ? "border-violet-500/30 bg-violet-500/[0.06] shadow-2xl shadow-violet-900/10"
                    : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.12] hover:bg-white/[0.04]"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-6 rounded-full border border-violet-500/30 bg-violet-500/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                    {plan.badge}
                  </span>
                )}

                <h3 className="text-base font-semibold text-white">{plan.name}</h3>
                <p className="mt-2 min-h-[3.25rem] text-sm leading-6 text-white/40">
                  {plan.note}
                </p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-5xl font-semibold tracking-tight text-white">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-sm text-white/30">{plan.period}</span>
                  )}
                </div>

                {plan.name === "Pro" ? (
  <>
    <UpgradeButton />
    <PromoCodeForm />
  </>
) : (
  <Link
    href={plan.href}
    className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition active:scale-95 ${
      plan.highlighted
        ? "bg-white text-[#040609] hover:bg-white/90"
        : "border border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.09]"
    }`}
  >
    {plan.cta}
    <ArrowRight className="size-4" />
  </Link>
)}

                <ul className="mt-7 space-y-3.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                          plan.highlighted
                            ? "bg-violet-400/20 text-violet-300"
                            : "bg-white/[0.06] text-emerald-400"
                        }`}
                      >
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                      <span className="text-white/55">{f}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TRUST ────────────────────────────────────────── */}
      <section className="border-y border-white/[0.06] bg-white/[0.015] px-5 py-16 sm:px-10">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2">
          {[
            {
              icon: ShieldCheck,
              color: "text-emerald-400",
              title: "Built for private technical work",
              body: "Authenticated workspaces, uploaded source files, and controlled exports — Rainfall is designed for real engineering teams.",
            },
            {
              icon: Users,
              color: "text-sky-400",
              title: "Both modes grow with the team",
              body: "Start solo writing docs and sketching architecture. Add shared templates, diagram libraries, and team controls as your workflow matures.",
            },
          ].map(({ icon: Icon, color, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-7"
            >
              <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] ${color}`}>
                <Icon className="size-5" />
              </span>
              <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/45">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FAQ ──────────────────────────────────────────── */}
      <section className="px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white">Questions</h2>
          <p className="mt-2 text-sm text-white/35">
            Everything you need to know before upgrading.
          </p>

          <div className="mt-10 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]">
            {faqs.map((item) => (
              <div key={item.q} className="px-6 py-6">
                <p className="text-sm font-semibold text-white">{item.q}</p>
                <p className="mt-2 text-sm leading-6 text-white/45">{item.a}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm text-white/30">
            Still have questions?{" "}
            <Link href="/contact" className="text-sky-400/80 underline-offset-4 hover:underline">
              Reach out to the team →
            </Link>
          </p>
        </div>
      </section>

      {/* ─── BOTTOM CTA ───────────────────────────────────── */}
      <section className="relative overflow-hidden border-t border-white/[0.06] px-5 py-24 sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 100%, rgba(139,92,246,0.08) 0%, rgba(14,165,233,0.05) 40%, transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            Write better docs. Build clearer architecture.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-white/40">
            One workspace that handles both — from first context drop to shipped documentation
            and live diagrams.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-95"
            >
              Get started free
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex h-12 items-center rounded-full border border-white/10 px-8 text-sm font-medium text-white/55 transition hover:text-white"
            >
              Book a demo
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
