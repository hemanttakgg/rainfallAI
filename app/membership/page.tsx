import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Gauge,
  Layers3,
  PlugZap,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react"

import { Footer } from "../components/Footer"
import { MembershipPlanAction } from "../components/MembershipPlanAction"

type PlanCard = {
  name: "Free" | "Pro" | "Pro Yearly"
  price: string
  period: string
  note: string
  cta: string
  href?: string
  highlighted: boolean
  badge?: string
  features: readonly string[]
}

const plans: readonly PlanCard[] = [
  {
    name: "Free",
    price: "$0",
    period: "",
    note: "For exploring Rainfall with AI chat, docs, and basic system visualization.",
    cta: "Start free",
    href: "/signup",
    highlighted: false,
    features: [
      "AI chat",
      "Generate docs",
      "Basic visualization",
      "Lower usage limit",
      "Markdown export",
      "Best for trying Rainfall",
    ],
  },
  {
    name: "Pro",
    price: "INR 2,900",
    period: "/mo",
    note: "For builders using Rainfall as a daily documentation and visualization workspace.",
    cta: "Go Pro",
    highlighted: true,
    badge: "Most popular",
    features: [
      "Higher limits",
      "Advanced models",
      "File uploads",
      "Saved templates",
      "Connected app scans",
      "Zoho CRM documentation workflow",
    ],
  },
  {
    name: "Pro Yearly",
    price: "INR 29,000",
    period: "/yr",
    note: "The full Pro workspace with yearly billing and better long-term value.",
    cta: "Go Yearly",
    highlighted: false,
    badge: "Best value",
    features: [
      "Everything in Pro monthly",
      "Yearly billing",
      "Advanced models",
      "Uploads and templates",
      "Connected app documentation",
      "Save compared with monthly billing",
    ],
  },
]

const benefits = [
  {
    icon: Gauge,
    title: "Higher limits",
    body: "More room for long documentation, bigger prompts, deeper diagrams, and connected-app snapshots.",
  },
  {
    icon: UploadCloud,
    title: "Uploads",
    body: "Bring files, code snippets, requirements, and source material into the docs workflow.",
  },
  {
    icon: Layers3,
    title: "Saved templates",
    body: "Reuse team-ready structures for handovers, CRM audits, implementation plans, and delivery docs.",
  },
  {
    icon: PlugZap,
    title: "Connected app scans",
    body: "Use Zoho CRM metadata to document modules, fields, layouts, workflows, functions, and relationships.",
  },
]

const rows = [
  ["AI chat", "Included", "Higher limits"],
  ["Generate docs", "Starter", "Long-form output"],
  ["Visualization", "Basic diagrams", "Larger system maps"],
  ["File uploads", "Limited", "Unlocked"],
  ["Saved templates", "Preview", "Unlocked"],
  ["Connected apps", "Preview", "Zoho CRM workflow"],
  ["Security controls", "Authenticated workspace", "Encrypted integration tokens"],
]

const faqs = [
  {
    q: "Can I use Rainfall without paying?",
    a: "Yes. Free includes AI chat, docs, basic visualization, Markdown export, and a lower usage limit.",
  },
  {
    q: "When should I upgrade to Pro?",
    a: "Upgrade when you need higher limits, file uploads, saved templates, advanced models, connected-app scans, or the full Zoho CRM documentation workflow.",
  },
  {
    q: "What does the Zoho CRM workflow do?",
    a: "It lets Pro users connect Zoho CRM with read-only access, scan metadata, and generate documentation from modules, fields, layouts, workflows, functions, webhooks, and relationships.",
  },
  {
    q: "Is yearly different from monthly?",
    a: "Pro Yearly includes the same product access as Pro monthly, billed yearly for better value.",
  },
]

export default function MembershipPage() {
  return (
    <main className="min-h-screen bg-[#040609] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-55" aria-hidden />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,6,9,0.78), #040609 92%), radial-gradient(ellipse at 20% 0%, rgba(14,165,233,0.16), transparent 44%), radial-gradient(ellipse at 82% 10%, rgba(245,158,11,0.10), transparent 40%)",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/18 bg-cyan-300/[0.08] px-3 py-2 text-xs font-medium text-cyan-100">
              <Sparkles className="size-3.5" />
              Membership
            </div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.06] text-white sm:text-6xl">
              Choose the workspace depth your team needs.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/56 sm:text-lg">
              Start with chat, docs, and basic visualization. Upgrade when Rainfall becomes the place where you document apps, upload source, save templates, and map bigger systems.
            </p>
          </div>

          <div className="rainfall-edge-glow rounded-lg border border-white/[0.10] bg-white/[0.035] p-5">
            <p className="text-xs font-semibold uppercase text-emerald-200/62">Pro unlocks</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {benefits.map(({ icon: Icon, title, body }) => (
                <div key={title} className="rounded-lg border border-white/[0.08] bg-black/18 p-4">
                  <Icon className="size-5 text-cyan-100" />
                  <h2 className="mt-4 text-sm font-semibold text-white">{title}</h2>
                  <p className="mt-2 text-sm leading-6 text-white/46">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="plans" className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Plans</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">Simple plans for real product work.</h2>
            <p className="mt-4 text-base leading-7 text-white/52">
              Every plan starts with the core Rainfall workspace. Pro expands limits and unlocks the deeper workflows.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`relative rounded-lg border p-6 ${
                  plan.highlighted
                    ? "border-cyan-300/28 bg-cyan-300/[0.07] shadow-[0_24px_80px_rgba(8,145,178,0.12)]"
                    : "border-white/[0.09] bg-white/[0.032]"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-5 rounded-md border border-white/[0.10] bg-[#08131a] px-3 py-1 text-[11px] font-semibold uppercase text-cyan-100">
                    {plan.badge}
                  </span>
                )}

                <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                <p className="mt-3 min-h-[4.5rem] text-sm leading-6 text-white/50">{plan.note}</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-white">{plan.price}</span>
                  {plan.period && <span className="text-sm text-white/38">{plan.period}</span>}
                </div>

                <MembershipPlanAction planName={plan.name} cta={plan.cta} href={plan.href} />

                <ul className="mt-7 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-300/14 text-emerald-200">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                      <span className="text-white/62">{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase text-emerald-200/62">Compare</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Free shows the workflow. Pro removes the ceiling.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/52">
              Use Free to understand the product. Move to Pro when your docs, diagrams, uploads, and connected-app work become part of delivery.
            </p>
          </div>
          <div className="overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.035]">
            <div className="grid grid-cols-[1fr_0.8fr_0.95fr] border-b border-white/[0.08] bg-white/[0.035] px-5 py-3 text-xs font-semibold text-white/52">
              <span>Capability</span>
              <span>Free</span>
              <span>Pro</span>
            </div>
            {rows.map(([capability, free, pro]) => (
              <div key={capability} className="grid grid-cols-[1fr_0.8fr_0.95fr] border-b border-white/[0.06] px-5 py-4 text-sm last:border-b-0">
                <span className="font-medium text-white/82">{capability}</span>
                <span className="text-white/48">{free}</span>
                <span className="text-cyan-100/82">{pro}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="text-xs font-semibold uppercase text-cyan-200/62">FAQ</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white">Plan questions.</h2>
          </div>
          <div className="divide-y divide-white/[0.07] overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.032]">
            {faqs.map((item) => (
              <div key={item.q} className="px-5 py-5">
                <p className="text-sm font-semibold text-white">{item.q}</p>
                <p className="mt-2 text-sm leading-6 text-white/50">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6  py-10 lg:grid-cols-[1fr_0.78fr] lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-100/80">
              <BadgeCheck className="size-4" />
              Authenticated workspace, encrypted integration tokens, and server-side gates.
            </div>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Build docs from real context without losing control.
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-[0.98]"
            >
              Start free
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/security"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/[0.10] bg-white/[0.04] px-6 text-sm font-semibold text-white/68 transition hover:bg-white/[0.075] hover:text-white"
            >
              Security
              <ShieldCheck className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
