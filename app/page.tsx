import Link from "next/link"
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  Check,
  CheckCircle2,
  FileText,
  LayoutTemplate,
  Network,
  PlugZap,
  ShieldCheck,
  Users,
} from "lucide-react"
import { Footer } from "./components/Footer"

const modes = [
  {
    icon: FileText,
    label: "Docs mode",
    color: "text-sky-400",
    bg: "bg-sky-500/[0.07] border-sky-500/20",
    pill: "bg-sky-500/10 text-sky-300 border-sky-500/20",
    headline: "Turn messy context into polished technical docs.",
    body: "Paste code, upload files, apply saved templates, and generate clean handovers, READMEs, API docs, specs, and implementation notes in a focused editor.",
    features: ["Docs workspace", "Saved templates", "Markdown export", "API and handover docs"],
  },
  {
    icon: PlugZap,
    label: "Connect apps",
    color: "text-emerald-400",
    bg: "bg-emerald-500/[0.07] border-emerald-500/20",
    pill: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    headline: "Connect business apps and document how the system works.",
    body: "Pro users can connect supported apps like Zoho CRM, scan metadata, chat with the source, and turn live configuration into clear documentation.",
    features: ["Pro integrations", "Read-only OAuth", "Metadata scans", "AI documentation source"],
  },
  {
    icon: Network,
    label: "Visualize mode",
    color: "text-violet-400",
    bg: "bg-violet-500/[0.07] border-violet-500/20",
    pill: "bg-violet-500/10 text-violet-300 border-violet-500/20",
    headline: "Draw architecture and system flows from plain language.",
    body: "Describe your backend, auth, queues, APIs, services, or database flow and Rainfall turns it into a readable architecture graph with clickable details.",
    features: ["Architecture graphs", "Flow charts", "Dependency maps", "Clickable node inspector"],
  },
]

const capabilities = [
  {
    icon: Bot,
    title: "Chat with Rainfall",
    body: "Ask engineering or app-context questions, paste code, debug flows, and reason through architecture without switching tools.",
  },
  {
    icon: Network,
    title: "Map architecture",
    body: "Generate readable system graphs for APIs, auth, middleware, services, queues, data models, and business processes.",
  },
  {
    icon: FileText,
    title: "Generate polished docs",
    body: "Create handovers, READMEs, system audits, implementation plans, API notes, and technical briefs in a dedicated docs workspace.",
  },
  {
    icon: PlugZap,
    title: "Document connected apps",
    body: "Turn app metadata, API names, fields, layouts, automation, and relationships into source-aware documentation. Zoho CRM is the first supported CRM integration.",
  },
  {
    icon: LayoutTemplate,
    title: "Save reusable templates",
    body: "Upload and reuse team-ready document templates so repeated docs follow your structure and style.",
  },
]

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "",
    note: "For trying Rainfall with chat, docs, and basic architecture visuals.",
    cta: "Start free",
    href: "/signup",
    highlighted: false,
    features: [
      "Lower limit",
      "Core model",
      "AI chat, docs, and visual mode",
      "Basic architecture diagrams",
      "Markdown export",
      "Integration preview only",
    ],
  },
  {
    name: "Pro",
    price: "INR 2,900",
    period: "/mo",
    note: "For builders using Rainfall as a daily technical workspace.",
    cta: "Go Pro",
    href: "/signup",
    highlighted: true,
    badge: "Most popular",
    features: [
      "Advanced models",
      "Higher limits than free",
      "File uploads for docs and code",
      "Saved template uploads",
      "Connected app scans",
      "Expanded Memory",
    ],
  },
  {
    name: "Pro Yearly",
    price: "INR 29,000",
    period: "/yr",
    note: "The same Pro workspace with yearly billing.",
    cta: "Go Yearly",
    href: "/signup",
    highlighted: false,
    badge: "Best value",
    features: [
      "Everything in Pro monthly",
      "Advanced models",
      "Uploads, templates, and connected app scans",
      "Connected app documentation workflow",
      "File uploads for docs",
      "Save compared with monthly billing",
    ],
  },
]

const faqs = [
  {
    q: "What's the difference between Docs mode and Visualize mode?",
    a: "Docs mode produces written output like handovers, READMEs, specs, and API notes. Visualize mode produces diagrams like architecture maps, flow charts, ERDs, and dependency graphs. Chat stays available for normal questions too.",
  },
  {
    q: "Can I use Rainfall without a membership?",
    a: "Yes. Free includes AI chat, docs, visual mode, basic diagrams, up to 3 projects, and a lower generation limit. App integrations such as Zoho CRM are available on Pro and Pro Yearly.",
  },
  {
    q: "What does Pro unlock?",
    a: "Pro raises your generation limit and unlocks app integrations, file uploads, saved template uploads, and full CRM documentation workflows.",
  },
  {
    q: "What integrations does Rainfall support?",
    a: "Rainfall is built around a connected-app workflow. Zoho CRM is the first supported CRM integration, using read-only OAuth to prepare documentation from metadata such as modules, fields, layouts, related lists, workflows, custom function references, webhooks, and relationships.",
  },
  {
    q: "Do teams get shared templates?",
    a: "Yes. Pro includes saved template uploads so repeated docs can follow your own structure instead of starting from scratch.",
  },
]

export default function HomePage() {
  return (
    <main className="bg-[#040609] text-white antialiased">

      {/* ① HERO */}
      <section className="relative isolate min-h-[88svh] overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: "radial-gradient(ellipse at 20% 0%, rgba(14,165,233,0.10) 0%, transparent 55%), radial-gradient(ellipse at 80% 0%, rgba(139,92,246,0.10) 0%, transparent 55%)" }} />
        <WorkspaceBackdrop />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(4,6,9,1)_0%,rgba(4,6,9,0.88)_42%,rgba(4,6,9,0.18)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute bottom-0 inset-x-0 h-32 -z-10 bg-[linear-gradient(180deg,transparent,rgba(4,6,9,1))]" />

        <div className="relative mx-auto flex max-w-7xl flex-col px-5 pb-16 pt-20 sm:px-10 lg:pt-24">
          <div className="max-w-[42rem]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/50">
              <BrainCircuit className="size-3 text-violet-400" />
              Connect apps, chat with context, generate docs, and map systems.
            </span>

            <h1 className="mt-7 text-[clamp(2.5rem,5.5vw,4.25rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-white">
              Connect your apps.{" "}
              <br className="hidden sm:block" />
              <span style={{ background: "linear-gradient(125deg, #818cf8 0%, #38bdf8 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Document and visualize the system behind it.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-7 text-white/48 sm:text-lg">
              Rainfall is an visualization and AI Documentation workspace for builders and operations teams. Connect supported apps like Zoho CRM, scan metadata, chat with the source, generate polished docs, and turn complex systems into architecture maps your team can understand.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-95">
                Get started free <ArrowRight className="size-4" />
              </Link>
              <Link href="/membership#plans" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 text-sm font-medium text-white/60 transition hover:bg-white/[0.07] hover:text-white">
                View plans
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
              {["Connected apps for Pro", "AI chatbot with source context", "Docs workspace", "Architecture visualization"].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs text-white/35">
                  <CheckCircle2 className="size-3.5 text-emerald-400/70" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT */}
      <section className="border-b border-white/[0.06] px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-3 text-xs font-medium uppercase tracking-widest text-white/22">Product</div>
          <h2 className="mb-10 max-w-2xl text-3xl font-semibold tracking-tight text-white">One workspace for connected-app documentation, engineering docs, and system understanding.</h2>
          <div className="grid gap-5 lg:grid-cols-3">
            {modes.map(({ icon: Icon, label, color, bg, pill, headline, body, features }) => (
              <div key={label} className={`rounded-2xl border p-7 ${bg}`}>
                <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${pill}`}>
                  <Icon className={`size-3 ${color}`} /> {label}
                </span>
                <h3 className="mt-5 text-xl font-semibold leading-snug tracking-tight text-white">{headline}</h3>
                <p className="mt-2.5 text-sm leading-6 text-white/45">{body}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {features.map((f) => (
                    <li key={f} className="rounded-md border border-white/[0.07] bg-white/[0.04] px-3 py-1 text-xs text-white/50">{f}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {capabilities.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] text-sky-300">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/42">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ③ PRICING */}
      <section id="plans" className="border-b border-white/[0.06] px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-3 text-xs font-medium uppercase tracking-widest text-white/22">Pricing</div>
          <div className="mb-12 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-3xl font-semibold tracking-tight text-white">Simple, transparent pricing.</h2>
            <p className="text-sm text-white/35">Chat, docs, and diagrams on every plan. Pro unlocks app integrations, uploads, templates, CRM documentation, and higher limits.</p>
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
                <p className="mt-2 min-h-[3.25rem] text-sm leading-6 text-white/40">{plan.note}</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-5xl font-semibold tracking-tight text-white">{plan.price}</span>
                  {plan.period && <span className="text-sm text-white/30">{plan.period}</span>}
                </div>
                <Link
                  href={plan.href}
                  className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition active:scale-95 ${
                    plan.highlighted
                      ? "bg-white text-[#040609] hover:bg-white/90"
                      : "border border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.09]"
                  }`}
                >
                  {plan.cta} <ArrowRight className="size-4" />
                </Link>
                <ul className="mt-7 space-y-3.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm">
                      <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${plan.highlighted ? "bg-violet-400/20 text-violet-300" : "bg-white/[0.06] text-emerald-400"}`}>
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

      {/* ④ TRUST */}
      <section className="border-b border-white/[0.06] px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-3 text-xs font-medium uppercase tracking-widest text-white/22">Built for teams</div>
          <h2 className="mb-10 max-w-xl text-3xl font-semibold tracking-tight text-white">Designed for real technical work.</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                icon: ShieldCheck,
                color: "text-emerald-400",
                title: "Private by default",
                body: "Authenticated workspaces, encrypted integration tokens, uploaded source files, and controlled exports. Rainfall is designed for real engineering and operations teams.",
              },
              {
                icon: Users,
                color: "text-sky-400",
                title: "Grows with the team",
                body: "Start with docs and connected-app scans. Add shared templates, architecture maps, diagram libraries, and team controls as your workflow matures.",
              },
            ].map(({ icon: Icon, color, title, body }) => (
              <div key={title} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-7">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] ${color}`}>
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/45">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ⑤ FAQ */}
      <section className="border-b border-white/[0.06] px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-16 lg:grid-cols-[1fr_1.6fr] lg:items-start">
            <div>
              <div className="mb-3 text-xs font-medium uppercase tracking-widest text-white/22">FAQ</div>
              <h2 className="text-3xl font-semibold tracking-tight text-white">Questions answered.</h2>
              <p className="mt-4 text-sm leading-6 text-white/35">
                Still have questions?{" "}
                <Link href="/contact" className="text-sky-400/80 underline-offset-4 hover:underline">
                  Reach out →
                </Link>
              </p>
            </div>
            <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]">
              {faqs.map((item) => (
                <div key={item.q} className="px-6 py-6">
                  <p className="text-sm font-semibold text-white">{item.q}</p>
                  <p className="mt-2 text-sm leading-6 text-white/45">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ⑥ BOTTOM CTA
      <section className="relative overflow-hidden px-5 py-28 sm:px-10">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(139,92,246,0.08) 0%, rgba(14,165,233,0.05) 40%, transparent 70%)" }} />
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
        <div className="relative mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            Chat better.<br />Map faster. Ship clearer docs.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-white/40">
            One workspace for AI chat, architecture graphs, uploaded context, saved templates, and polished documentation.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-95">
              Get started free <ArrowRight className="size-4" />
            </Link>
            <Link href="/demo" className="inline-flex h-12 items-center rounded-full border border-white/10 px-8 text-sm font-medium text-white/55 transition hover:text-white">
              Book a demo
            </Link>
          </div>
        </div>
      </section> */}

      <Footer />
    </main>
  )
}

function WorkspaceBackdrop() {
  return (
    <div className="absolute inset-0 -z-20 overflow-hidden">
      <div className="absolute right-[-21rem] top-28 w-[42rem] rotate-[-2deg] rounded-2xl border border-white/[0.08] bg-[#080c14]/90 shadow-[0_32px_80px_rgba(0,0,0,0.6)] sm:right-[-18rem] sm:top-20 sm:w-[48rem] lg:right-[-2rem] lg:top-12 lg:w-[54rem] xl:right-[2rem]">
        <div className="flex h-11 items-center gap-2 border-b border-white/[0.07] px-4">
          <span className="size-2.5 rounded-full bg-rose-400/60" />
          <span className="size-2.5 rounded-full bg-amber-400/60" />
          <span className="size-2.5 rounded-full bg-emerald-400/60" />
          <div className="ml-4 flex items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-md border border-sky-500/25 bg-sky-500/[0.10] px-2.5 py-1 text-[11px] font-medium text-sky-300">
              <svg className="size-3" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="8" rx="1" stroke="currentColor" strokeWidth="1.2"/><rect x="9" y="1" width="6" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/><rect x="9" y="8" width="6" height="7" rx="1" stroke="currentColor" strokeWidth="1.2"/><rect x="1" y="11" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.2"/></svg>
              Docs
            </span>
            <span className="flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/[0.10] px-2.5 py-1 text-[11px] font-medium text-emerald-300">
              Apps
            </span>
            <span className="flex items-center gap-1.5 rounded-md border border-violet-500/25 bg-violet-500/[0.10] px-2.5 py-1 text-[11px] font-medium text-violet-300">
              <svg className="size-3" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="4" r="2.5" stroke="currentColor" strokeWidth="1.2"/><circle cx="2.5" cy="12" r="2" stroke="currentColor" strokeWidth="1.2"/><circle cx="13.5" cy="12" r="2" stroke="currentColor" strokeWidth="1.2"/><line x1="8" y1="6.5" x2="4" y2="10.5" stroke="currentColor" strokeWidth="1.2"/><line x1="8" y1="6.5" x2="12" y2="10.5" stroke="currentColor" strokeWidth="1.2"/></svg>
              Visualize
            </span>
          </div>
          <span className="ml-auto text-[10px] text-white/25">Rainfall workspace</span>
        </div>
        <div className="grid grid-cols-[9rem_1fr] lg:grid-cols-[13rem_1fr]">
          <div className="border-r border-white/[0.06] p-3">
            {[
              { label: "Dashboard", active: false },
              { label: "Connect Apps", active: true },
              { label: "Docs mode", active: false },
              { label: "Visualize mode", active: false },
              { label: "Templates", active: false },
              { label: "Settings", active: false },
            ].map(({ label, active }) => (
              <div key={label} className={`mb-1.5 rounded-lg border px-3 py-2 text-[11px] font-medium ${active ? "border-sky-500/20 bg-sky-500/10 text-sky-300" : "border-transparent text-white/30"}`}>
                {label}
              </div>
            ))}
            <div className="mt-4 rounded-lg border border-white/[0.06] bg-white/[0.025] p-3">
              <p className="text-[9px] font-medium uppercase tracking-wider text-white/25">Active plan</p>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                <svg className="size-3" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1l2 4.5L15 6l-3.5 3.5 1 5L8 12l-4.5 2.5 1-5L1 6l5-.5z"/></svg>
                Pro
              </p>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[62%] rounded-full bg-amber-400/50" />
              </div>
              <p className="mt-1 text-[9px] text-white/20">Integrations enabled</p>
            </div>
          </div>
          <div className="grid min-h-[26rem] grid-cols-2 divide-x divide-white/[0.06] lg:min-h-[30rem]">
            <div className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-wider text-sky-400/60">App documentation</span>
                <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] text-emerald-400">Generated</span>
              </div>
              <div className="h-5 w-4/5 rounded bg-white/[0.12]" />
              <div className="mt-3 flex gap-2"><div className="h-3 w-16 rounded bg-sky-400/15" /><div className="h-3 w-12 rounded bg-white/[0.07]" /></div>
              <div className="mt-5 space-y-2"><div className="h-3 w-full rounded bg-white/[0.08]" /><div className="h-3 w-11/12 rounded bg-white/[0.08]" /><div className="h-3 w-9/12 rounded bg-white/[0.08]" /></div>
              <div className="mt-5 h-3.5 w-2/5 rounded bg-sky-300/[0.18]" />
              <div className="mt-3 space-y-2"><div className="h-3 w-full rounded bg-white/[0.07]" /><div className="h-3 w-10/12 rounded bg-white/[0.07]" /><div className="h-3 w-full rounded bg-white/[0.07]" /></div>
              <div className="mt-5 rounded-lg border border-white/[0.07] bg-white/[0.03] p-3">
                <div className="mb-2 h-2.5 w-16 rounded bg-violet-400/20" />
                <div className="space-y-1.5"><div className="h-2.5 w-full rounded bg-white/[0.06]" /><div className="h-2.5 w-4/5 rounded bg-white/[0.06]" /><div className="h-2.5 w-3/5 rounded bg-white/[0.06]" /></div>
              </div>
              <div className="mt-5 flex gap-2"><div className="h-7 w-20 rounded-lg border border-sky-500/20 bg-sky-500/10" /><div className="h-7 w-16 rounded-lg border border-white/[0.07] bg-white/[0.04]" /></div>
            </div>
            <div className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-wider text-violet-400/60">Diagram output</span>
                <span className="rounded border border-violet-500/20 bg-violet-500/10 px-1.5 py-0.5 text-[9px] text-violet-400">Live</span>
              </div>
              <svg viewBox="0 0 240 200" className="w-full opacity-90" xmlns="http://www.w3.org/2000/svg">
                <line x1="120" y1="42" x2="60" y2="88" stroke="rgba(139,92,246,0.3)" strokeWidth="1" strokeDasharray="3 3"/>
                <line x1="120" y1="42" x2="180" y2="88" stroke="rgba(139,92,246,0.3)" strokeWidth="1" strokeDasharray="3 3"/>
                <line x1="60" y1="108" x2="60" y2="148" stroke="rgba(139,92,246,0.2)" strokeWidth="1" strokeDasharray="3 3"/>
                <line x1="180" y1="108" x2="120" y2="148" stroke="rgba(139,92,246,0.2)" strokeWidth="1" strokeDasharray="3 3"/>
                <line x1="180" y1="108" x2="180" y2="148" stroke="rgba(139,92,246,0.2)" strokeWidth="1" strokeDasharray="3 3"/>
                <rect x="78" y="18" width="84" height="24" rx="5" fill="rgba(139,92,246,0.12)" stroke="rgba(139,92,246,0.35)" strokeWidth="0.75"/>
                <text x="120" y="33" textAnchor="middle" fontSize="8" fill="rgba(196,181,253,0.9)" fontFamily="monospace">API Gateway</text>
                <rect x="20" y="88" width="80" height="20" rx="4" fill="rgba(14,165,233,0.10)" stroke="rgba(14,165,233,0.30)" strokeWidth="0.75"/>
                <text x="60" y="101" textAnchor="middle" fontSize="7.5" fill="rgba(125,211,252,0.85)" fontFamily="monospace">Auth Service</text>
                <rect x="140" y="88" width="80" height="20" rx="4" fill="rgba(14,165,233,0.10)" stroke="rgba(14,165,233,0.30)" strokeWidth="0.75"/>
                <text x="180" y="101" textAnchor="middle" fontSize="7.5" fill="rgba(125,211,252,0.85)" fontFamily="monospace">Core API</text>
                <rect x="18" y="148" width="84" height="20" rx="4" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.75"/>
                <text x="60" y="161" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.45)" fontFamily="monospace">User DB</text>
                <rect x="110" y="148" width="56" height="20" rx="4" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.75"/>
                <text x="138" y="161" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.45)" fontFamily="monospace">Cache</text>
                <rect x="172" y="148" width="56" height="20" rx="4" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.75"/>
                <text x="200" y="161" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.45)" fontFamily="monospace">Queue</text>
                <text x="12" y="194" fontSize="6.5" fill="rgba(255,255,255,0.18)" fontFamily="monospace">Generated from app metadata and codebase</text>
              </svg>
              <div className="mt-3 flex items-center gap-2">
                <div className="h-6 w-14 rounded-md border border-violet-500/20 bg-violet-500/10" />
                <div className="h-6 w-14 rounded-md border border-white/[0.07] bg-white/[0.03]" />
                <div className="ml-auto h-6 w-6 rounded-md border border-white/[0.07] bg-white/[0.03]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
