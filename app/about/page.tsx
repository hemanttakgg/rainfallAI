import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Bot,
  FileText,
  GitBranch,
  Network,
  PlugZap,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import { Footer } from "../components/Footer"
import { pageMetadata } from "../seo"

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Learn how Rainfall helps teams turn scattered source code, CRM configuration, notes, templates, and product context into trusted documentation.",
  path: "/about",
})

const beliefs = [
  {
    icon: FileText,
    title: "Documentation should be close to the source",
    body: "Docs are more useful when they are generated from actual context: code, requirements, templates, connected-app metadata, and the decisions around the work.",
  },
  {
    icon: Network,
    title: "Systems need pictures, not only paragraphs",
    body: "Architecture maps, dependency diagrams, workflow visuals, and CRM relationship maps help teams understand a system faster than long notes alone.",
  },
  {
    icon: Bot,
    title: "AI should help teams explain work clearly",
    body: "Rainfall is not built to replace judgment. It is built to turn messy context into drafts, diagrams, and answers that teams can review and improve.",
  },
  {
    icon: PlugZap,
    title: "Business apps deserve real documentation",
    body: "CRMs and internal tools often become critical systems without clear docs. Rainfall starts with Zoho CRM to help teams document how those systems are configured.",
  },
]

const principles = [
  "Bring scattered context into one workspace.",
  "Generate docs that are useful after export.",
  "Make diagrams readable enough for handovers and reviews.",
  "Keep connected-app workflows controlled and server-side.",
  "Let templates preserve team-specific documentation style.",
  "Design for builders, operators, and technical teams doing real work.",
]

const timeline = [
  ["Context", "Project notes, files, app metadata, templates, and code snippets."],
  ["Understanding", "Rainfall structures that context for answers, docs, and diagrams."],
  ["Output", "Readable documentation, architecture maps, workflow visuals, and handover-ready artifacts."],
]

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#040609] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-55" aria-hidden />
        
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,6,9,0.76), #040609 94%), radial-gradient(ellipse at 20% 0%, rgba(14,165,233,0.15), transparent 44%), radial-gradient(ellipse at 82% 8%, rgba(16,185,129,0.12), transparent 42%)",
          }}
        />

        

        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/18 bg-cyan-300/[0.08] px-3 py-2 text-xs font-medium text-cyan-100">
              <Sparkles className="size-3.5" />
              About Rainfall
            </div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.06] text-white sm:text-6xl">
              Rainfall helps teams stop losing knowledge inside messy systems.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/56 sm:text-lg">
              Modern work is spread across codebases, CRMs, workflows, documents, templates, and memory. Rainfall turns that scattered context into clear docs, visual maps, and answers teams can trust.
            </p>
            
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] px-6 text-sm font-semibold text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_34px_rgba(14,165,233,0.10)] transition hover:border-cyan-100/36 hover:bg-cyan-200/[0.12] active:scale-[0.98]"
              >
                Open workspace
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/features"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.10] bg-white/[0.045] px-6 text-sm font-semibold text-white/70 transition hover:bg-white/[0.075] hover:text-white"
              >
                Explore features
              </Link>
              
            </div>
            
          </div>

          <MissionVisual />
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Why it exists</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              The hardest part of documentation is not writing. It is finding the truth.
            </h2>
            <p className="mt-4 text-base leading-7 text-white/52">
              Teams know how to ship. The problem is that knowledge gets trapped in scattered tools and old conversations. Rainfall exists to make that knowledge visible, reusable, and easier to explain.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {beliefs.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-lg border border-white/[0.09] bg-white/[0.032] p-5">
                <div className="inline-flex size-10 items-center justify-center rounded-lg border border-cyan-300/16 bg-cyan-300/[0.08] text-cyan-100">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/50">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-fine-grid absolute inset-0 opacity-25" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase text-emerald-200/62">Product principles</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Built for clarity, source context, and practical output.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/52">
              Rainfall should feel useful inside real delivery work, not just impressive in a demo.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {principles.map((item) => (
              <div key={item} className="flex gap-3 rounded-lg border border-white/[0.09] bg-white/[0.032] p-4">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-200" />
                <p className="text-sm leading-6 text-white/58">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-cyan-200/62">How we think about output</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Rainfall is useful when the next person understands faster.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/52">
              A good Rainfall output should explain what exists, why it exists, how it connects, and what someone should know before changing it.
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.035]">
            {timeline.map(([title, body], index) => (
              <div key={title} className="grid gap-3 border-b border-white/[0.07] px-5 py-5 last:border-b-0 md:grid-cols-[12rem_1fr]">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-cyan-300/18 bg-cyan-300/[0.08] text-xs font-semibold text-cyan-100">
                    {index + 1}
                  </span>
                  <span className="min-w-0 text-sm font-semibold text-white">{title}</span>
                </div>
                <p className="text-sm leading-6 text-white/52">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 py-10 lg:grid-cols-[1fr_0.72fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Start clear</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Create documentation from the systems you already use.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/52">
              Start with chat, docs, visualizations, uploads, templates, and connected-app context in one workspace.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] px-6 text-sm font-semibold text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_34px_rgba(14,165,233,0.10)] transition hover:border-cyan-100/36 hover:bg-cyan-200/[0.12] active:scale-[0.98]"
            >
              Start free
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/membership#plans"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.025] px-6 text-sm font-semibold text-white/58 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white/82"
            >
              View plans
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}

function MissionVisual() {
  return (
    <div className="rainfall-edge-glow overflow-hidden rounded-lg border border-white/[0.10] bg-[#080c12]/95">
      <div className="flex h-11 items-center gap-2 border-b border-white/[0.08] bg-white/[0.035] px-4">
        <span className="size-2.5 rounded-full bg-rose-300/70" />
        <span className="size-2.5 rounded-full bg-amber-300/70" />
        <span className="size-2.5 rounded-full bg-emerald-300/70" />
        <span className="ml-3 text-[11px] text-white/42">Rainfall knowledge flow</span>
      </div>
      <div className="relative p-5">
        <div className="rainfall-fine-grid absolute inset-0 opacity-25" aria-hidden />
        <div className="relative grid gap-4 sm:grid-cols-3">
          {[
            ["Scattered source", "Code, CRM, notes, templates"],
            ["Rainfall workspace", "Chat, docs, diagrams"],
            ["Shared clarity", "Handover-ready knowledge"],
          ].map(([title, body], index) => (
            <div key={title} className="rainfall-float rounded-lg border border-white/[0.09] bg-white/[0.035] p-4" style={{ animationDelay: `${index * -1.4}s` }}>
              <div className="mb-5 flex size-10 items-center justify-center rounded-lg border border-cyan-300/16 bg-cyan-300/[0.08] text-cyan-100">
                {index === 0 ? <GitBranch className="size-5" /> : index === 1 ? <Sparkles className="size-5" /> : <FileText className="size-5" />}
              </div>
              <p className="text-sm font-semibold text-white">{title}</p>
              <p className="mt-2 text-sm leading-6 text-white/48">{body}</p>
            </div>
          ))}
        </div>
        <svg viewBox="0 0 520 120" className="relative mt-6 w-full">
          <path className="rainfall-flow" d="M34 60 C130 12, 188 108, 260 60 S386 12, 486 60" fill="none" stroke="rgba(125,211,252,0.45)" strokeWidth="1.5" />
          <circle className="rainfall-pulse" cx="260" cy="60" r="6" fill="rgba(110,231,183,0.9)" />
        </svg>
      </div>
    </div>
  )
}
