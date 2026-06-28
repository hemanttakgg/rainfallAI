import type { ReactNode } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Check,
  ChevronRight,
  Code2,
  FileText,
  GitPullRequest,
  Layers3,
  LockKeyhole,
  Network,
  ScanSearch,
  Sparkles,
  Workflow,
} from "lucide-react"
import { FaGithub } from "react-icons/fa6"

import { Footer } from "./components/Footer"
import { defaultDescription, defaultOpenGraph } from "./seo"

export const metadata: Metadata = {
  title: {
    absolute: "Rainfall | AI Documentation Workspace",
  },
  description: defaultDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    ...defaultOpenGraph,
    title: "Rainfall | AI Documentation Workspace",
    description: defaultDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rainfall | AI Documentation Workspace",
    description: defaultDescription,
    images: ["/Logo.png"],
  },
}

const sourceTypes = [
  "Repository source",
  "Pull request context",
  "Zoho CRM metadata",
  "Files and templates",
]

const capabilities = [
  {
    icon: ScanSearch,
    eyebrow: "Understand",
    title: "Scan the systems behind the work",
    body: "Connect GitHub or Zoho CRM and give Rainfall structured context from source files, pull requests, modules, fields, workflows, and functions.",
  },
  {
    icon: Bot,
    eyebrow: "Explain",
    title: "Ask questions without rebuilding context",
    body: "Chat with the latest captured source, get file-aware explanations, review active changes, and distinguish evidence from inference.",
  },
  {
    icon: FileText,
    eyebrow: "Document",
    title: "Create delivery-ready handovers",
    body: "Turn connected context into technical handovers, READMEs, API notes, implementation plans, CRM documentation, and internal guides.",
  },
  {
    icon: Network,
    eyebrow: "Visualize",
    title: "Map architecture and runtime flows",
    body: "Generate architecture views, workflow diagrams, dependency maps, and system explanations grounded in the source you provide.",
  },
]

const outputs = [
  ["Technical handovers", "Repository inventory, architecture, change context, and operational notes."],
  ["System diagrams", "Readable architecture and workflow maps with source references."],
  ["CRM documentation", "Modules, fields, layouts, relationships, workflows, and functions."],
  ["Context-aware answers", "Explanations grounded in connected systems instead of generic guesses."],
]

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-[#05070b] text-white antialiased">
      <section className="relative border-b border-white/[0.08] px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
        <div className="rainfall-grid absolute inset-0 opacity-30" aria-hidden />
        <div
          className="absolute inset-0"
          aria-hidden
          style={{
            background:
              "linear-gradient(180deg,rgba(5,7,11,0.68),#05070b 94%),radial-gradient(ellipse at 16% 0%,rgba(14,165,233,0.17),transparent 42%),radial-gradient(ellipse at 84% 8%,rgba(16,185,129,0.10),transparent 38%)",
          }}
        />

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-3 py-1.5 text-xs font-semibold text-cyan-100">
              <Sparkles className="size-3.5" />
              Source-aware documentation workspace
            </div>
            <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">
              Understand the system. Document the work. Hand it over clearly.
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-white/55 sm:text-lg">
              Rainfall connects repository source, pull requests, CRM metadata, files, and team context—then turns them into grounded answers, technical documentation, and readable system maps.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#05070b] shadow-[0_18px_50px_rgba(255,255,255,0.08)] transition hover:bg-white/90 active:scale-[0.98]"
              >
                Start free
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/features"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/[0.10] bg-white/[0.035] px-6 text-sm font-semibold text-white/70 transition hover:bg-white/[0.07] hover:text-white"
              >
                Explore the product
                <ChevronRight className="size-4" />
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white/38">
              <span className="flex items-center gap-1.5"><Check className="size-3.5 text-emerald-200/75" />Start without a card</span>
              <span className="flex items-center gap-1.5"><LockKeyhole className="size-3.5 text-cyan-200/70" />Encrypted integration tokens</span>
              <span className="flex items-center gap-1.5"><BadgeCheck className="size-3.5 text-sky-200/70" />Source-backed answers</span>
            </div>
          </div>

          <div className="mt-12 lg:mt-16">
            <ProductWorkspace />
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/28">Context Rainfall can use</span>
          {sourceTypes.map((source) => (
            <span key={source} className="flex items-center gap-2 text-xs font-medium text-white/48">
              <span className="size-1.5 rounded-full bg-cyan-300/65" />
              {source}
            </span>
          ))}
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/60">One continuous workflow</p>
              <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">
                From live context to something another person can use.
              </h2>
            </div>
            <p className="max-w-2xl text-base leading-7 text-white/50 lg:justify-self-end">
              Rainfall is designed for the work that normally gets explained from memory: how a repository behaves, what a pull request changes, how CRM automation fits together, and what the next person needs to know.
            </p>
          </div>

          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2">
            {capabilities.map(({ icon: Icon, eyebrow, title, body }) => (
              <article key={title} className="bg-[#090c12] p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="grid size-10 place-items-center rounded-lg border border-cyan-300/16 bg-cyan-300/[0.07] text-cyan-100">
                    <Icon className="size-5" />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/28">{eyebrow}</span>
                </div>
                <h3 className="mt-7 text-xl font-semibold text-white">{title}</h3>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/48">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.08] bg-[#07090e] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.84fr_1.16fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200/60">Connected context</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">
              Bring the source systems into the conversation.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/50">
              Connect once, choose what Rainfall should scan, and refresh when the system changes. Your workspace keeps the latest captured evidence available for chat, docs, and diagrams.
            </p>
            <Link href="/membership#plans" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-cyan-100 transition hover:text-white">
              See connected-app access
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0b0e14]">
            <IntegrationRow
              mark={<FaGithub className="size-6" />}
              name="GitHub"
              description="Repository source, open pull requests, file changes, and technical handovers."
              details="Source and PR context"
            />
            <IntegrationRow
              mark={<Image src="/zoho-logo.png" alt="" width={36} height={36} className="size-9 object-contain" />}
              name="Zoho CRM"
              description="Modules, fields, layouts, relationships, workflows, and function context."
              details="CRM metadata"
            />
            <div className="flex items-center gap-3 px-5 py-4 text-xs text-white/38">
              <Layers3 className="size-4 text-white/48" />
              Files, saved templates, and generated documents complete the workspace context.
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/60">Useful output</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">
              More than another chat transcript.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/50">
              Every workflow ends in something reviewable, shareable, or reusable.
            </p>
          </div>

          <div className="mt-10 grid gap-3 md:grid-cols-2">
            {outputs.map(([title, body], index) => (
              <div key={title} className="grid grid-cols-[2.5rem_1fr] gap-4 rounded-xl border border-white/[0.08] bg-white/[0.025] p-5">
                <span className="flex size-8 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.04] text-xs font-semibold text-cyan-100">0{index + 1}</span>
                <div>
                  <h3 className="text-sm font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/46">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.08] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-2xl border border-white/[0.09] bg-[linear-gradient(120deg,rgba(34,211,238,0.08),rgba(255,255,255,0.025)_44%,rgba(16,185,129,0.06))] p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/60">Start with real context</p>
            <h2 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-4xl">
              Give the next person a reliable place to understand the system.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/48">Start with chat and docs. Connect deeper context when Rainfall becomes part of delivery.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#05070b] transition hover:bg-white/90">
              Start free <ArrowRight className="size-4" />
            </Link>
            <Link href="/membership" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.10] bg-black/15 px-6 text-sm font-semibold text-white/70 transition hover:bg-white/[0.05] hover:text-white">
              View plans
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}

function ProductWorkspace() {
  return (
    <div className="mx-auto max-w-6xl overflow-hidden rounded-xl border border-white/[0.11] bg-[#090c12] shadow-[0_40px_120px_rgba(0,0,0,0.5)]">
      <div className="flex h-12 items-center gap-2 border-b border-white/[0.08] bg-white/[0.025] px-4">
        <span className="size-2.5 rounded-full bg-rose-300/70" />
        <span className="size-2.5 rounded-full bg-amber-300/70" />
        <span className="size-2.5 rounded-full bg-emerald-300/70" />
        <span className="ml-3 text-[11px] font-medium text-white/38">Rainfall workspace</span>
        <span className="ml-auto hidden items-center gap-1.5 text-[11px] text-emerald-100/60 sm:flex"><span className="size-1.5 rounded-full bg-emerald-300" />Context ready</span>
      </div>

      <div className="grid lg:grid-cols-[13rem_1fr_18rem]">
        <div className="hidden border-r border-white/[0.07] p-4 lg:block">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/25">Workspace</p>
          <div className="mt-3 space-y-1">
            <MockNav icon={<Bot className="size-4" />} label="Ask Rainfall" active />
            <MockNav icon={<FileText className="size-4" />} label="Generate docs" />
            <MockNav icon={<Layers3 className="size-4" />} label="Templates" />
            <MockNav icon={<Workflow className="size-4" />} label="Connected apps" />
          </div>
          <div className="mt-8 border-t border-white/[0.07] pt-4">
            <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/25">Sources</p>
            <div className="mt-3 space-y-2">
              <SourceBadge icon={<FaGithub className="size-3.5" />} label="rainfall/app" />
              <SourceBadge icon={<span className="size-2 rounded-full bg-emerald-300" />} label="Zoho CRM" />
            </div>
          </div>
        </div>

        <div className="min-w-0 p-5 sm:p-7">
          <div className="max-w-2xl">
            <div className="ml-auto w-fit max-w-[86%] rounded-2xl rounded-br-md border border-white/[0.08] bg-white/[0.055] px-4 py-3 text-sm text-white/72">
              What changed in the authentication flow, and what should the handover mention?
            </div>

            <div className="mt-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-cyan-100">
                <span className="grid size-7 place-items-center rounded-md border border-cyan-300/18 bg-cyan-300/[0.08]"><Sparkles className="size-3.5" /></span>
                Rainfall
              </div>
              <div className="mt-3 text-sm leading-7 text-white/62">
                The current change adds session validation before protected routes reach the workspace. The handover should call out the new middleware boundary, the unauthenticated redirect, and the entitlement check that follows authentication.
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Evidence icon={<Code2 className="size-3.5" />} label="proxy.ts" detail="Protected route boundary" />
                <Evidence icon={<GitPullRequest className="size-3.5" />} label="PR #42" detail="Auth flow update" />
              </div>
              <div className="mt-5 overflow-hidden rounded-lg border border-white/[0.08] bg-black/20">
                <div className="border-b border-white/[0.07] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Suggested handover sections</div>
                {[
                  "Authentication entry points",
                  "Protected route behavior",
                  "Entitlement and failure paths",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 border-b border-white/[0.05] px-4 py-3 text-xs text-white/52 last:border-b-0">
                    <Check className="size-3.5 text-emerald-200" />{item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.07] p-5 lg:border-l lg:border-t-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/28">Context used</p>
          <div className="mt-4 space-y-3">
            <ContextCard icon={<FaGithub className="size-4" />} title="GitHub" value="38 source files" />
            <ContextCard icon={<GitPullRequest className="size-4" />} title="Pull requests" value="2 open changes" />
            <ContextCard icon={<Workflow className="size-4" />} title="System map" value="12 components" />
          </div>
          <div className="mt-5 rounded-lg border border-emerald-300/12 bg-emerald-300/[0.05] p-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-emerald-100"><BadgeCheck className="size-3.5" />Source grounded</p>
            <p className="mt-2 text-[11px] leading-5 text-white/38">Claims are tied to captured files and connected metadata.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function IntegrationRow({ mark, name, description, details }: { mark: ReactNode; name: string; description: string; details: string }) {
  return (
    <div className="grid gap-4 border-b border-white/[0.07] p-5 sm:grid-cols-[3rem_1fr_auto] sm:items-center">
      <span className="grid size-11 place-items-center rounded-lg border border-white/[0.09] bg-white text-[#07090e]">{mark}</span>
      <div>
        <p className="text-sm font-semibold text-white">{name}</p>
        <p className="mt-1 text-xs leading-5 text-white/42">{description}</p>
      </div>
      <span className="w-fit rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/38">{details}</span>
    </div>
  )
}

function MockNav({ icon, label, active = false }: { icon: ReactNode; label: string; active?: boolean }) {
  return <div className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs ${active ? "bg-white/[0.07] text-white/82" : "text-white/36"}`}>{icon}{label}</div>
}

function SourceBadge({ icon, label }: { icon: ReactNode; label: string }) {
  return <div className="flex items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-2 text-[11px] text-white/44">{icon}<span className="truncate">{label}</span></div>
}

function Evidence({ icon, label, detail }: { icon: ReactNode; label: string; detail: string }) {
  return <div className="flex items-center gap-3 rounded-lg border border-white/[0.08] bg-white/[0.025] p-3"><span className="text-cyan-100">{icon}</span><span><span className="block text-xs font-semibold text-white/72">{label}</span><span className="mt-0.5 block text-[10px] text-white/34">{detail}</span></span></div>
}

function ContextCard({ icon, title, value }: { icon: ReactNode; title: string; value: string }) {
  return <div className="rounded-lg border border-white/[0.08] bg-white/[0.025] p-3"><div className="flex items-center gap-2 text-white/55">{icon}<span className="text-xs font-semibold">{title}</span></div><p className="mt-2 text-[11px] text-white/34">{value}</p></div>
}
