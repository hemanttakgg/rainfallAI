import type { ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  FileStack,
  GitPullRequest,
  LockKeyhole,
  Network,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react"
import { FaGithub } from "react-icons/fa6"

import { Footer } from "../components/Footer"
import { MembershipPlanAction } from "../components/MembershipPlanAction"
import { pageMetadata } from "../seo"

export const metadata: Metadata = pageMetadata({
  title: "Membership",
  description:
    "Compare Rainfall Free and Pro plans for AI documentation, GitHub repository context, Zoho CRM metadata scans, uploads, templates, and larger system maps.",
  path: "/membership",
})

type PlanCard = {
  name: "Free" | "Pro" | "Pro Yearly"
  eyebrow: string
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
    eyebrow: "Explore",
    price: "₹0",
    period: "forever",
    note: "A practical way to try Rainfall with your own prompts, documents, and diagrams.",
    cta: "Start free",
    href: "/signup",
    highlighted: false,
    features: ["AI chat workspace", "Starter document generation", "Basic system visualization", "Markdown export", "Lower usage limits"],
  },
  {
    name: "Pro",
    eyebrow: "Build",
    price: "₹999",
    period: "per month",
    note: "For builders who need a higher limit, plus connected source context.",
    cta: "Upgrade to Pro",
    highlighted: true,
    badge: "Most popular",
    features: [
      "Everything in Free",
      "Higher limit",
      "GitHub repository and pull request context",
      "Zoho CRM metadata scans",
      "File uploads and saved templates",
      "Larger system maps",
    ],
  },
  {
    name: "Pro Yearly",
    eyebrow: "Commit",
    price: "₹9,990",
    period: "per year",
    note: "The complete Pro workspace with one annual payment and a lower effective monthly cost.",
    cta: "Choose yearly",
    highlighted: false,
    badge: "Save ₹1,998",
    features: [
      "Everything in Pro",
      "Equivalent to ₹832.50 per month",
      "One annual payment",
      "GitHub and Zoho CRM workflows",
      "Uploads, templates, and exports",
      "Best long-term value",
    ],
  },
]

const workflows = [
  {
    icon: FaGithub,
    title: "GitHub context",
    body: "Scan repository source and open pull requests, then explain architecture, review changes, or prepare a technical handover.",
    label: "Source + PRs",
  },
  {
    icon: Workflow,
    title: "Zoho CRM context",
    body: "Document modules, fields, layouts, relationships, workflows, and functions from a captured CRM metadata snapshot.",
    label: "CRM metadata",
  },
  {
    icon: FileStack,
    title: "Reusable documents",
    body: "Create longer handovers, implementation plans, guides, and internal documentation with reusable saved templates.",
    label: "Docs + templates",
  },
  {
    icon: Network,
    title: "Deeper visualization",
    body: "Turn larger systems into architecture views, workflow diagrams, and dependency maps that are easier to hand over.",
    label: "System maps",
  },
]

const comparisonRows = [
  ["AI chat", "Included", "Higher limits"],
  ["Document generation", "Starter output", "Long-form output"],
  ["System visualization", "Basic diagrams", "Larger system maps"],
  ["File uploads", "Limited", "Included"],
  ["Saved templates", "Preview", "Included"],
  ["GitHub repositories", "Preview", "Source and pull request scans"],
  ["Zoho CRM", "Preview", "Metadata scans"],
  ["Integration security", "Authenticated workspace", "Encrypted integration tokens"],
]

const faqs = [
  {
    q: "Can I use Rainfall without paying?",
    a: "Yes. Free includes AI chat, starter document generation, basic visualization, Markdown export, and a lower usage allowance. No card is required to begin.",
  },
  {
    q: "What does the GitHub integration include?",
    a: "Pro can capture repository source and open pull request context for grounded explanations, change reviews, diagrams, and technical handovers. Rainfall does not silently write changes back to your repository.",
  },
  {
    q: "What does the Zoho CRM integration include?",
    a: "Pro can securely connect to Zoho CRM, scan metadata, and document modules, fields, layouts, relationships, workflows, and functions from the latest captured snapshot.",
  },
  {
    q: "Is Pro Yearly different from Pro monthly?",
    a: "The product access is the same. Pro Yearly is billed once per year and saves ₹1,998 compared with twelve monthly payments.",
  },
  {
    q: "How are Pro payments processed?",
    a: "Pro checkout is handled through Razorpay. Rainfall activates paid access only after the payment is confirmed on the server, so billing and workspace access stay aligned.",
  },
  {
    q: "How are connected accounts protected?",
    a: "Connected-app tokens are encrypted, access is tied to an authenticated workspace, and integration requests are handled on the server. You remain in control of what is connected and scanned.",
  },
]

export default function MembershipPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#05070b] text-white antialiased">
      <section className="relative border-b border-white/[0.08] px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
        <div className="rainfall-grid absolute inset-0 opacity-30" aria-hidden />
        <div
          className="absolute inset-0"
          aria-hidden
          style={{
            background:
              "linear-gradient(180deg,rgba(5,7,11,0.68),#05070b 94%),radial-gradient(ellipse at 18% 0%,rgba(14,165,233,0.17),transparent 42%),radial-gradient(ellipse at 82% 4%,rgba(16,185,129,0.10),transparent 38%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-3 py-1.5 text-xs font-semibold text-cyan-100">
              <Sparkles className="size-3.5" /> Simple, transparent plans
            </div>
            <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">
              Plans for turning real systems into reliable documentation.
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-white/55 sm:text-lg">
              Start with the core workspace. Upgrade when you need deeper context from GitHub, Zoho CRM, files, and reusable templates.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white/38">
              <TrustItem icon={<Check className="size-3.5 text-emerald-200/75" />} label="No card to start" />
              <TrustItem icon={<LockKeyhole className="size-3.5 text-cyan-200/70" />} label="Encrypted integration tokens" />
              <TrustItem icon={<BadgeCheck className="size-3.5 text-sky-200/70" />} label="Server-verified access" />
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-2.5">
            <ContextPill icon={<FaGithub className="size-3.5" />} label="GitHub source" />
            <ContextPill icon={<GitPullRequest className="size-3.5" />} label="Pull requests" />
            <ContextPill icon={<Workflow className="size-3.5" />} label="Zoho CRM" />
            <ContextPill icon={<FileStack className="size-3.5" />} label="Docs and diagrams" />
          </div>
        </div>
      </section>

      <section id="plans" className="scroll-mt-24 border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-5 lg:grid-cols-3 lg:items-end">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`relative flex h-full flex-col rounded-xl border p-6 sm:p-7 ${
                  plan.highlighted
                    ? "border-cyan-300/30 bg-[linear-gradient(180deg,rgba(34,211,238,0.09),rgba(255,255,255,0.025))] shadow-[0_28px_90px_rgba(8,145,178,0.12)] lg:-translate-y-2"
                    : "border-white/[0.09] bg-white/[0.025]"
                }`}
              >
                {plan.badge && (
                  <span className={`absolute -top-3 left-6 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${plan.highlighted ? "border-cyan-300/25 bg-[#08212a] text-cyan-100" : "border-emerald-300/20 bg-[#0b211d] text-emerald-100"}`}>
                    {plan.badge}
                  </span>
                )}
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30">{plan.eyebrow}</p>
                <h2 className="mt-3 text-xl font-semibold text-white">{plan.name}</h2>
                <p className="mt-3 min-h-[4.5rem] text-sm leading-6 text-white/48">{plan.note}</p>
                <div className="mt-6 border-y border-white/[0.07] py-5">
                  <span className="text-4xl font-semibold tracking-[-0.03em] text-white">{plan.price}</span>
                  <span className="ml-2 text-xs text-white/34">{plan.period}</span>
                </div>
                <MembershipPlanAction planName={plan.name} cta={plan.cta} href={plan.href} />
                <ul className="mt-7 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-emerald-300/12 text-emerald-200">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                      <span className="text-white/58">{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 text-xs text-white/38 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-emerald-200/70" />Secure checkout and server-side plan verification.</span>
            <Link href="/security" className="inline-flex items-center gap-1.5 font-semibold text-cyan-100/70 transition hover:text-white">
              Review security <ChevronRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] bg-[#07090e] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/60">What Pro adds</p>
              <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">One workspace for the context behind delivery.</h2>
            </div>
            <p className="max-w-2xl text-base leading-7 text-white/50 lg:justify-self-end">
              Pro is for the point where documentation needs to reflect the system as it exists, not just the prompt you happened to write.
            </p>
          </div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2">
            {workflows.map(({ icon: Icon, title, body, label }) => (
              <article key={title} className="bg-[#0a0d13] p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-10 place-items-center rounded-lg border border-cyan-300/16 bg-cyan-300/[0.07] text-cyan-100"><Icon className="size-5" /></span>
                  <span className="rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/30">{label}</span>
                </div>
                <h3 className="mt-7 text-xl font-semibold text-white">{title}</h3>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/48">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200/60">Compare access</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">Free to explore. Pro for real delivery work.</h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/50">The core experience stays familiar. Pro expands the amount of work you can do and the sources Rainfall can use.</p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-white/[0.09] bg-white/[0.025]">
            <div className="min-w-[42rem]">
              <div className="grid grid-cols-[1.15fr_0.8fr_1.15fr] border-b border-white/[0.08] bg-white/[0.035] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/32">
                <span>Capability</span><span>Free</span><span>Pro</span>
              </div>
              {comparisonRows.map(([capability, free, pro]) => (
                <div key={capability} className="grid grid-cols-[1.15fr_0.8fr_1.15fr] border-b border-white/[0.06] px-5 py-4 text-sm last:border-b-0">
                  <span className="font-medium text-white/78">{capability}</span><span className="text-white/40">{free}</span><span className="text-cyan-100/78">{pro}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-9 lg:grid-cols-[0.72fr_1.28fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/60">Questions</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">Clear before you commit.</h2>
          </div>
          <div className="divide-y divide-white/[0.07] overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.025]">
            {faqs.map((item) => (
              <details key={item.q} className="group px-5 py-5 open:bg-white/[0.018]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-sm font-semibold text-white/82 marker:hidden">
                  {item.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-md border border-white/[0.08] text-white/38 transition group-open:rotate-90 group-open:text-cyan-100"><ChevronRight className="size-3.5" /></span>
                </summary>
                <p className="mt-3 max-w-3xl pr-10 text-sm leading-6 text-white/48">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-2xl border border-white/[0.09] bg-[linear-gradient(120deg,rgba(34,211,238,0.08),rgba(255,255,255,0.025)_44%,rgba(16,185,129,0.06))] p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100/65"><BadgeCheck className="size-4" />Start with the core workflow</div>
            <h2 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-4xl">Give your next handover a reliable source of truth.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/48">Begin free, then add connected context when Rainfall becomes part of your delivery process.</p>
          </div>
          <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#05070b] transition hover:bg-white/90 active:scale-[0.98]">
            Start free <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}

function TrustItem({ icon, label }: { icon: ReactNode; label: string }) {
  return <span className="flex items-center gap-1.5">{icon}{label}</span>
}

function ContextPill({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-xs font-medium text-white/48">
      <span className="text-cyan-100/75">{icon}</span>{label}
    </span>
  )
}
