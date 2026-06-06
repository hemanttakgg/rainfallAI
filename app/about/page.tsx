import Link from "next/link"
import { ArrowRight, Bot, FileText, Network, PlugZap, ShieldCheck, Sparkles } from "lucide-react"

import { Footer } from "../components/Footer"

const pillars = [
  {
    icon: PlugZap,
    title: "Connect the systems your team depends on",
    body: "Bring structured context from supported business apps into Rainfall, starting with CRM metadata, so documentation reflects how the system is actually configured.",
  },
  {
    icon: Bot,
    title: "Chat with source-aware context",
    body: "Ask questions across code, uploaded files, CRM metadata, templates, and architecture notes without rebuilding context from scratch every time.",
  },
  {
    icon: FileText,
    title: "Generate documentation that teams can use",
    body: "Create handovers, READMEs, implementation plans, CRM audits, API notes, and operating documentation in a focused writing workspace.",
  },
  {
    icon: Network,
    title: "Visualize complex systems",
    body: "Turn workflows, services, auth paths, queues, dependencies, and business processes into readable diagrams for planning and review.",
  },
]

const standards = [
  "Authenticated workspaces for every user",
  "Server-side plan and feature enforcement",
  "Encrypted storage for integration tokens",
  "Usage limits and billing state managed from the backend",
  "Reusable templates for repeatable documentation workflows",
  "Export-ready Markdown documentation",
]

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#05070b] text-white">
      <section className="relative overflow-hidden border-b border-white/10 px-5 py-20 sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.024) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.024) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 18% 0%, rgba(34,211,238,0.13), transparent 48%), radial-gradient(ellipse at 82% 12%, rgba(16,185,129,0.09), transparent 42%)",
          }}
        />

        <div className="relative mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3.5 py-1.5 text-xs font-medium text-cyan-100">
            <Sparkles className="size-3.5" />
            AI documentation and visualization platform
          </span>
          <h1 className="mt-7 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">
            Rainfall helps teams understand, document, and explain the systems they run.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg">
            Modern teams work across codebases, CRMs, templates, diagrams, and scattered notes. Rainfall brings that
            context into one workspace so teams can chat with it, generate documentation, and visualize how everything fits together.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#05070b] transition hover:bg-white/90"
            >
              Open Rainfall
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/membership#plans"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/70 transition hover:bg-white/[0.07] hover:text-white"
            >
              View membership
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/30">The product</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-white">
              Built for the real work around software and business systems.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {pillars.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-lg border border-white/10 bg-white/[0.035] p-5">
                <span className="inline-flex size-10 items-center justify-center rounded-lg border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/48">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/30">Platform standards</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Designed with control and clarity.</h2>
            <p className="mt-4 text-sm leading-7 text-white/45">
              Rainfall combines flexible AI workflows with account-level controls, feature gates, and integration security.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {standards.map((item) => (
              <div key={item} className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                <p className="text-sm leading-6 text-white/58">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white">Create clearer docs from the systems you already use.</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/48">
            Start with chat, docs, visualizations, and connected-app context in one workspace.
          </p>
          <Link
            href="/dashboard"
            className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#05070b] transition hover:bg-white/90"
          >
            Get started
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}
