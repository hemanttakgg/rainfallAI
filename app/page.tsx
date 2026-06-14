import Link from "next/link"
import {
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  FileText,
  Network,
  Sparkles,
} from "lucide-react"

import { Footer } from "./components/Footer"

const pillars = [
  {
    icon: FileText,
    title: "Generate documentation",
    body: "Turn prompts, files, templates, and connected app context into handovers, READMEs, API notes, implementation plans, and internal guides.",
  },
  {
    icon: Network,
    title: "Visualize systems",
    body: "Create architecture maps, workflow diagrams, dependency views, and CRM relationship maps from plain language or source context.",
  },
  {
    icon: Bot,
    title: "Ask with context",
    body: "Chat with Rainfall about uploaded files, generated docs, project details, and connected app metadata without rebuilding the whole story.",
  },
]

const flow = [
  ["Bring context", "Prompt, upload files, choose a template, or connect Zoho CRM."],
  ["Shape the source", "Rainfall organizes that messy context into something usable."],
  ["Create output", "Generate docs, diagrams, and answers your team can review."],
]

const quietProof = [
  "Docs workspace",
  "Architecture maps",
  "Connected app scans",
  "Saved templates",
]

export default function HomePage() {
  return (
    <main className="bg-[#040609] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-45" aria-hidden />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,6,9,0.74), #040609 95%), radial-gradient(ellipse at 18% 0%, rgba(14,165,233,0.16), transparent 44%), radial-gradient(ellipse at 82% 12%, rgba(16,185,129,0.10), transparent 42%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/18 bg-cyan-300/[0.08] px-3 py-2 text-xs font-medium text-cyan-100">
              <Sparkles className="size-3.5" />
              AI documentation and system visualization
            </div>

            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.06] text-white sm:text-6xl">
              Rainfall turns scattered system knowledge into clear docs and diagrams.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-white/56 sm:text-lg">
              Bring project notes, app metadata, code context, workflows, and templates into one calm workspace. Rainfall helps your team understand what exists, how it connects, and what to hand over next.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] px-6 text-sm font-semibold text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_34px_rgba(14,165,233,0.10)] transition hover:border-cyan-100/36 hover:bg-cyan-200/[0.12] active:scale-[0.98]"
              >
                Start free
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/features"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/[0.10] bg-white/[0.045] px-6 text-sm font-semibold text-white/72 transition hover:bg-white/[0.075] hover:text-white"
              >
                Explore features
                <ChevronRight className="size-4" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {quietProof.map((item) => (
                <span key={item} className="rounded-md border border-white/[0.08] bg-white/[0.035] px-3 py-2 text-xs text-white/52">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <HeroWorkspace />
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase text-cyan-200/62">What Rainfall does</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              A quieter way to document complex work.
            </h2>
            <p className="mt-4 text-base leading-7 text-white/52">
              Rainfall is for the work that usually gets explained from memory: product decisions, system flows, CRM configuration, implementation details, and handover knowledge.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {pillars.map(({ icon: Icon, title, body }) => (
              <article key={title} className="border-l border-white/[0.10] bg-white/[0.02] px-5 py-4">
                <Icon className="size-5 text-cyan-100" />
                <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/50">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-fine-grid absolute inset-0 opacity-25" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-emerald-200/62">How it works</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              From scattered context to something your team can use.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/52">
              Start small with a prompt or go deeper with files, templates, and connected-app metadata. Rainfall keeps the output focused: docs, diagrams, and answers.
            </p>
            <Link
              href="/features"
              className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/[0.10] bg-white/[0.04] px-5 text-sm font-semibold text-white/70 transition hover:bg-white/[0.075] hover:text-white"
            >
              See the full product
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.03]">
            {flow.map(([title, body], index) => (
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
              Give the next person a clearer starting point.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/52">
              Use Rainfall to create documentation, visual maps, and source-aware answers from the systems you already use.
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
              href="/about"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.025] px-6 text-sm font-semibold text-white/58 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white/82"
            >
              About Rainfall
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}

function HeroWorkspace() {
  return (
    <div className="rainfall-float relative mx-auto w-full max-w-3xl">
      <div className="rainfall-edge-glow overflow-hidden rounded-lg border border-white/[0.10] bg-[#080c12]/95">
        <div className="flex h-11 items-center gap-2 border-b border-white/[0.08] bg-white/[0.035] px-4">
          <span className="size-2.5 rounded-full bg-rose-300/70" />
          <span className="size-2.5 rounded-full bg-amber-300/70" />
          <span className="size-2.5 rounded-full bg-emerald-300/70" />
          <span className="ml-3 text-[11px] text-white/42">Rainfall workspace</span>
        </div>

        <div className="grid gap-0 md:grid-cols-[1fr_0.86fr]">
          <div className="border-b border-white/[0.07] p-5 md:border-b-0 md:border-r">
            <p className="text-[11px] font-semibold uppercase text-cyan-200/60">Generated document</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Implementation handover</h3>

            <div className="relative mt-6 overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.035] p-4">
              <div className="rainfall-scan absolute left-0 top-0 h-16 w-full bg-[linear-gradient(180deg,transparent,rgba(103,232,249,0.10),transparent)]" />
              <div className="space-y-3">
                <div className="h-3 w-1/2 rounded bg-white/18" />
                <div className="h-2.5 w-full rounded bg-white/10" />
                <div className="h-2.5 w-11/12 rounded bg-white/10" />
                <div className="h-2.5 w-4/5 rounded bg-white/10" />
                <div className="pt-4">
                  <div className="h-3 w-1/3 rounded bg-cyan-200/22" />
                  <div className="mt-3 h-2.5 w-full rounded bg-white/10" />
                  <div className="mt-2 h-2.5 w-10/12 rounded bg-white/10" />
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {["Source", "Template", "Export"].map((item) => (
                <div key={item} className="rounded-md border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[11px] text-white/48">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase text-sky-200/60">System map</p>
            <ArchitectureSvg />
            <div className="mt-5 space-y-2">
              {["CRM metadata", "Workflow logic", "Generated answers"].map((label) => (
                <div key={label} className="flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-white/52">
                  <Check className="size-3.5 text-emerald-200" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ArchitectureSvg() {
  return (
    <svg viewBox="0 0 320 250" className="mt-5 w-full" role="img" aria-label="Animated architecture map">
      <defs>
        <linearGradient id="homeNodeCyan" x1="0" x2="1">
          <stop offset="0%" stopColor="rgba(34,211,238,0.18)" />
          <stop offset="100%" stopColor="rgba(14,165,233,0.10)" />
        </linearGradient>
      </defs>
      <path className="rainfall-flow" d="M160 42 L76 102 L76 172 M160 42 L244 102 L244 172 M76 102 L160 172 M244 102 L160 172" fill="none" stroke="rgba(125,211,252,0.42)" strokeWidth="1.4" />
      <MapNode x="112" y="18" width="96" label="Context" active />
      <MapNode x="28" y="88" width="96" label="Docs" />
      <MapNode x="196" y="88" width="96" label="Apps" tone="emerald" />
      <MapNode x="28" y="158" width="96" label="Files" tone="amber" />
      <MapNode x="112" y="158" width="96" label="Maps" tone="sky" />
      <MapNode x="196" y="158" width="96" label="Answers" />
    </svg>
  )
}

function MapNode({
  x,
  y,
  width,
  label,
  active = false,
  tone = "cyan",
}: {
  x: string
  y: string
  width: string
  label: string
  active?: boolean
  tone?: "cyan" | "emerald" | "amber" | "sky"
}) {
  const stroke =
    tone === "emerald"
      ? "rgba(110,231,183,0.34)"
      : tone === "amber"
        ? "rgba(252,211,77,0.32)"
        : tone === "sky"
          ? "rgba(125,211,252,0.34)"
          : "rgba(103,232,249,0.32)"
  const fill =
    tone === "emerald"
      ? "rgba(16,185,129,0.10)"
      : tone === "amber"
        ? "rgba(245,158,11,0.10)"
        : tone === "sky"
          ? "rgba(14,165,233,0.10)"
          : "url(#homeNodeCyan)"

  return (
    <g className={active ? "rainfall-pulse" : undefined}>
      <rect x={x} y={y} width={width} height="32" rx="6" fill={fill} stroke={stroke} />
      <text x={Number(x) + Number(width) / 2} y={Number(y) + 20} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.76)" fontFamily="Arial, sans-serif">
        {label}
      </text>
    </g>
  )
}
