import Link from "next/link"
import { ArrowRight, Bot, FileText, HeartHandshake, Network, Zap } from "lucide-react"

import { Footer } from "../components/Footer"

const pillars = [
  {
    icon: Bot,
    title: "Chat built for engineering context",
    body: "Ask questions with pasted code, architecture notes, or half-finished ideas. Rainfall understands the way engineers actually work.",
  },
  {
    icon: Network,
    title: "Architecture you can see",
    body: "Turn flows, services, auth layers, queues, and failure paths into visual graphs — faster to read than a wall of text, easier to share than a diagram tool.",
  },
  {
    icon: FileText,
    title: "Documentation that writes itself",
    body: "Generate handovers, READMEs, API references, and implementation plans from your own context and templates.",
  },
]

const shipped = [
  "AI chat with full engineering context — code, architecture, implementation questions.",
  "Visual graph mode for services, flows, auth, queues, and system boundaries.",
  "Docs generation from pasted context, uploaded files, and saved templates.",
  "Free and Pro plans with real usage limits, billing, and account management.",
  "Template library — upload, save, and reuse your own document structures.",
]

const roadmap = [
  "Improved graph layout with better vertical flow and minimap navigation.",
  "Expanded export formats and custom branding for Pro accounts.",
  "Full project and workspace organization.",
  "Persistent workspace state across sessions.",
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
            <HeartHandshake className="size-3.5" />
            Built by Hemant Tak
          </span>
          <h1 className="mt-7 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">
            Rainfall brings together chat, architecture, and documentation in one workspace for engineers.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg">
            Built for the moments when code, architecture decisions, and documentation are all tangled together.
            Rainfall helps you understand systems faster, generate better docs, and communicate technical work clearly.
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
              href="/status"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/70 transition hover:bg-white/[0.07] hover:text-white"
            >
              View beta status
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/30">The product</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-white">
              Three modes. One workspace.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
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
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-lg border border-emerald-300/18 bg-emerald-300/[0.06] p-6">
            <div className="flex items-center gap-3">
              <Zap className="size-5 text-emerald-300" />
              <h2 className="text-xl font-semibold text-white">Shipped and working</h2>
            </div>
            <ul className="mt-5 space-y-3">
              {shipped.map((item) => (
                <li key={item} className="flex gap-3 rounded-md border border-emerald-300/12 bg-black/20 px-3 py-2 text-sm leading-6 text-emerald-50/70">
                  <span className="mt-0.5 text-emerald-400">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-cyan-300/20 bg-cyan-300/[0.055] p-6">
            <div className="flex items-center gap-3">
              <Network className="size-5 text-cyan-200" />
              <h2 className="text-xl font-semibold text-white">Coming next</h2>
            </div>
            <ul className="mt-5 space-y-3">
              {roadmap.map((item) => (
                <li key={item} className="rounded-md border border-cyan-300/14 bg-cyan-950/20 px-3 py-2 text-sm leading-6 text-cyan-50/68">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white">Early access is open.</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/48">
            Rainfall is in beta. The core product is live and the experience keeps getting sharper.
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