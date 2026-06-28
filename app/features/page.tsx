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
  FileCode2,
  FileText,
  GitPullRequest,
  Layers3,
  LockKeyhole,
  Network,
  ScanSearch,
  Sparkles,
  UploadCloud,
  Workflow,
} from "lucide-react"
import { FaGithub } from "react-icons/fa6"

import { Footer } from "../components/Footer"
import { pageMetadata } from "../seo"

export const metadata: Metadata = pageMetadata({
  title: "Features",
  description:
    "Explore Rainfall features for grounded chat, AI document generation, system diagrams, GitHub context, Zoho CRM scans, uploads, and reusable templates.",
  path: "/features",
})

const featureIndex = [
  ["Grounded chat", "#chat"],
  ["Generate docs", "#generate-docs"],
  ["Visualize", "#visualize"],
  ["Connect apps", "#connect-apps"],
  ["Templates", "#templates"],
  ["Uploads", "#uploads"],
] as const

const workflow = [
  {
    number: "01",
    icon: ScanSearch,
    title: "Bring in context",
    body: "Connect GitHub or Zoho CRM, upload files, or start from a saved template.",
  },
  {
    number: "02",
    icon: Bot,
    title: "Ask with evidence",
    body: "Rainfall selects relevant captured files and metadata for the question you ask.",
  },
  {
    number: "03",
    icon: FileText,
    title: "Create usable output",
    body: "Turn the answer into documentation, a technical handover, or a system map.",
  },
]

const documentTypes = [
  "Technical handover",
  "Repository overview",
  "Implementation plan",
  "API and integration notes",
  "CRM configuration guide",
  "Internal operating guide",
]

const githubCapabilities = [
  "Select a public or private repository",
  "Capture priority source and configuration files",
  "Read open pull requests and changed-file summaries",
  "Compare added, modified, and removed files between scans",
  "Generate source-backed explanations and handovers",
]

const zohoCapabilities = [
  "Scan modules, fields, layouts, and relationships",
  "Capture workflows, rules, functions, and webhooks",
  "Explain how CRM configuration fits together",
  "Generate audits, implementation notes, and handovers",
  "Refresh the metadata snapshot when the CRM changes",
]

export default function FeaturesPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#05070b] text-white antialiased">
      <section className="relative border-b border-white/[0.08] px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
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
              Product capabilities
            </div>
            <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">
              See what Rainfall can do with the context behind your work.
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-white/55 sm:text-lg">
              Connect the systems you already use, ask questions against captured evidence, and produce documentation or diagrams another person can actually follow.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#05070b] transition hover:bg-white/90 active:scale-[0.98]">
                Start free <ArrowRight className="size-4" />
              </Link>
              <Link href="/membership#plans" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/[0.10] bg-white/[0.035] px-6 text-sm font-semibold text-white/70 transition hover:bg-white/[0.07] hover:text-white">
                Compare plans <ChevronRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.08] md:grid-cols-3">
            {workflow.map(({ number, icon: Icon, title, body }) => (
              <article key={number} className="bg-[#090c12] p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-lg border border-cyan-300/16 bg-cyan-300/[0.07] text-cyan-100"><Icon className="size-5" /></span>
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-white/25">{number}</span>
                </div>
                <h2 className="mt-6 text-lg font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-white/45">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <nav className="border-b border-white/[0.08] px-5 py-5 sm:px-8" aria-label="Feature sections">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-2">
          {featureIndex.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-3.5 py-2 text-xs font-semibold text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.06] hover:text-cyan-50">
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <section id="chat" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
          <FeatureCopy
            eyebrow="Grounded chat"
            title="Ask about the system without explaining it from scratch."
            body="Rainfall brings relevant files, pull requests, CRM metadata, uploads, and previous workspace context into the conversation. Answers can cite the captured evidence and clearly separate what is known from what is inferred."
            points={["File-aware explanations", "Pull request change context", "CRM configuration answers", "Evidence and inference kept distinct"]}
          />
          <ChatPreview />
        </div>
      </section>

      <section id="generate-docs" className="scroll-mt-24 border-y border-white/[0.08] bg-[#07090e] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.16fr_0.84fr] lg:items-center">
          <DocumentPreview />
          <FeatureCopy
            eyebrow="Generate docs"
            title="Turn the latest context into a handover, not another blank page."
            body="Choose the output you need, then generate a structured draft from the material available in the workspace. Repository handovers include architecture, source inventory, open changes, and coverage notes."
            points={documentTypes}
          />
        </div>
      </section>

      <section id="visualize" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
          <FeatureCopy
            eyebrow="Visualize systems"
            title="Make architecture and workflows easier to see."
            body="Translate source-backed explanations into readable system maps. Use diagrams to show service boundaries, runtime flow, dependencies, CRM automation, or the path a change takes through the product."
            points={["Architecture maps", "Runtime and request flows", "Dependency relationships", "CRM workflow diagrams"]}
          />
          <SystemMapPreview />
        </div>
      </section>

      <section id="connect-apps" className="scroll-mt-24 border-y border-white/[0.08] bg-[#07090e] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200/60">Connect apps</p>
              <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">Use the systems where the truth already lives.</h2>
            </div>
            <p className="max-w-2xl text-base leading-7 text-white/50 lg:justify-self-end">
              Connected apps create controlled snapshots for chat, documentation, and diagrams. Refresh a scan when the source changes; disconnect whenever you no longer want Rainfall to use it.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            <IntegrationCard
              icon={<FaGithub className="size-7" />}
              name="GitHub"
              label="Repository context"
              description="Understand a selected repository and its active pull request context without manually pasting files into chat."
              capabilities={githubCapabilities}
              footer="Read and explain today. Rainfall does not silently commit, push, or open pull requests."
            />
            <IntegrationCard
              icon={<Image src="/zoho-logo.png" alt="" width={40} height={40} className="size-10 object-contain" />}
              name="Zoho CRM"
              label="CRM metadata"
              description="Capture the configuration behind a CRM so implementation and operations knowledge is easier to review."
              capabilities={zohoCapabilities}
              footer="Scans metadata for documentation; your CRM data remains under your control."
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2"><LockKeyhole className="size-4 text-emerald-200/70" />Connected-app tokens are encrypted and integration requests run on the server.</span>
            <Link href="/security" className="inline-flex items-center gap-1.5 font-semibold text-cyan-100/70 transition hover:text-white">Review security <ChevronRight className="size-3.5" /></Link>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-2">
          <article id="templates" className="scroll-mt-24 rounded-xl border border-white/[0.09] bg-white/[0.025] p-6 sm:p-8">
            <span className="grid size-10 place-items-center rounded-lg border border-cyan-300/16 bg-cyan-300/[0.07] text-cyan-100"><Layers3 className="size-5" /></span>
            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-white/28">Templates</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-white">Save the structure that already works.</h2>
            <p className="mt-4 text-sm leading-6 text-white/48">Reuse a proven format for client handovers, CRM audits, API briefs, implementation plans, or internal guides instead of rebuilding the prompt every time.</p>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {["Technical handover", "CRM audit", "API brief", "Architecture review"].map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/15 px-3 py-3 text-xs text-white/55"><Check className="size-3.5 text-emerald-200" />{item}</div>
              ))}
            </div>
          </article>

          <article id="uploads" className="scroll-mt-24 rounded-xl border border-white/[0.09] bg-white/[0.025] p-6 sm:p-8">
            <span className="grid size-10 place-items-center rounded-lg border border-emerald-300/16 bg-emerald-300/[0.07] text-emerald-100"><UploadCloud className="size-5" /></span>
            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-white/28">Uploads</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-white">Add the material that is not in an integration.</h2>
            <p className="mt-4 text-sm leading-6 text-white/48">Bring requirements, notes, code samples, process documents, and source material into the same workspace before you ask for an explanation or generate a document.</p>
            <div className="mt-6 rounded-lg border border-dashed border-white/[0.12] bg-black/15 p-5">
              <div className="flex items-center gap-3"><FileCode2 className="size-5 text-cyan-100" /><div><p className="text-sm font-semibold text-white/75">Project context</p><p className="mt-1 text-xs text-white/35">Files, snippets, notes, and requirements</p></div></div>
            </div>
          </article>
        </div>
      </section>

      <section className="border-t border-white/[0.08] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-2xl border border-white/[0.09] bg-[linear-gradient(120deg,rgba(34,211,238,0.08),rgba(255,255,255,0.025)_44%,rgba(16,185,129,0.06))] p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/60">Start with your own context</p>
            <h2 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-4xl">Make the next explanation easier to trust and easier to hand over.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/48">Begin with chat and docs. Add connected systems when you need source-backed answers and repeatable delivery workflows.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#05070b] transition hover:bg-white/90">Start free <ArrowRight className="size-4" /></Link>
            <Link href="/membership" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.10] bg-black/15 px-6 text-sm font-semibold text-white/70 transition hover:bg-white/[0.05] hover:text-white">View plans</Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}

function FeatureCopy({ eyebrow, title, body, points }: { eyebrow: string; title: string; body: string; points: readonly string[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/60">{eyebrow}</p>
      <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">{title}</h2>
      <p className="mt-5 max-w-xl text-base leading-7 text-white/50">{body}</p>
      <ul className="mt-7 grid gap-3 sm:grid-cols-2">
        {points.map((point) => <li key={point} className="flex items-start gap-2.5 text-sm text-white/58"><Check className="mt-0.5 size-4 shrink-0 text-emerald-200" />{point}</li>)}
      </ul>
    </div>
  )
}

function ChatPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.10] bg-[#090c12] shadow-[0_28px_90px_rgba(0,0,0,0.30)]">
      <PreviewBar label="Grounded conversation" />
      <div className="p-5 sm:p-7">
        <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-md border border-white/[0.08] bg-white/[0.055] px-4 py-3 text-sm text-white/68">What changed in authentication, and what should the handover mention?</div>
        <div className="mt-6">
          <p className="flex items-center gap-2 text-xs font-semibold text-cyan-100"><span className="grid size-7 place-items-center rounded-md border border-cyan-300/18 bg-cyan-300/[0.08]"><Sparkles className="size-3.5" /></span>Rainfall</p>
          <p className="mt-3 text-sm leading-7 text-white/58">The update adds session validation before protected routes enter the workspace. The handover should cover the middleware boundary, unauthenticated redirect, and the entitlement check that follows.</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Evidence icon={<Code2 className="size-4" />} title="proxy.ts" detail="Protected route boundary" />
            <Evidence icon={<GitPullRequest className="size-4" />} title="PR #42" detail="Authentication update" />
          </div>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-emerald-100/60"><BadgeCheck className="size-3.5" />Answer grounded in the latest captured source</div>
        </div>
      </div>
    </div>
  )
}

function DocumentPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.10] bg-[#090c12] shadow-[0_28px_90px_rgba(0,0,0,0.30)]">
      <PreviewBar label="Technical handover" />
      <div className="grid sm:grid-cols-[10rem_1fr]">
        <div className="hidden border-r border-white/[0.07] p-4 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/25">Sections</p>
          {["Overview", "Architecture", "Runtime flow", "Open changes", "Operations"].map((item, index) => <div key={item} className={`mt-2 rounded-md px-2.5 py-2 text-[11px] ${index === 1 ? "bg-cyan-300/[0.07] text-cyan-100" : "text-white/35"}`}>{item}</div>)}
        </div>
        <div className="p-5 sm:p-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/30"><FileText className="size-4 text-cyan-100" />Architecture</div>
          <h3 className="mt-5 text-xl font-semibold text-white">Authentication and access flow</h3>
          <p className="mt-3 text-sm leading-6 text-white/48">Protected requests enter through the route boundary, resolve an authenticated user, then verify workspace entitlements before loading product data.</p>
          <div className="mt-5 space-y-2">
            {["Request reaches the protected route boundary", "Session identity is resolved", "Plan entitlements determine feature access"].map((item, index) => <div key={item} className="flex items-center gap-3 rounded-lg border border-white/[0.07] bg-black/15 px-3 py-3 text-xs text-white/52"><span className="grid size-5 place-items-center rounded-md bg-white/[0.05] text-[10px] text-cyan-100">{index + 1}</span>{item}</div>)}
          </div>
        </div>
      </div>
    </div>
  )
}

function SystemMapPreview() {
  return (
    <div className="relative min-h-[26rem] overflow-hidden rounded-xl border border-white/[0.10] bg-[#090c12] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.30)] sm:p-7">
      <div className="rainfall-fine-grid absolute inset-0 opacity-25" aria-hidden />
      <div className="relative flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/30">Runtime flow</p><span className="flex items-center gap-1.5 text-[10px] text-emerald-100/55"><span className="size-1.5 rounded-full bg-emerald-300" />Source mapped</span></div>
      <div className="relative mt-12 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <MapNode icon={<Workflow className="size-4" />} label="Request" detail="Route entry" />
        <ArrowRight className="size-4 text-cyan-200/45" />
        <MapNode icon={<LockKeyhole className="size-4" />} label="Session" detail="Identity check" accent />
      </div>
      <div className="relative mx-auto my-5 h-8 w-px bg-gradient-to-b from-cyan-300/50 to-cyan-300/10" />
      <div className="relative mx-auto max-w-[16rem]"><MapNode icon={<Layers3 className="size-4" />} label="Entitlements" detail="Feature access" /></div>
      <div className="relative mx-auto my-5 h-8 w-px bg-gradient-to-b from-cyan-300/50 to-cyan-300/10" />
      <div className="relative grid grid-cols-2 gap-3">
        <MapNode icon={<FileCode2 className="size-4" />} label="Workspace" detail="Product data" />
        <MapNode icon={<Network className="size-4" />} label="Integrations" detail="Connected context" />
      </div>
    </div>
  )
}

function IntegrationCard({ icon, name, label, description, capabilities, footer }: { icon: React.ReactNode; name: string; label: string; description: string; capabilities: readonly string[]; footer: string }) {
  return (
    <article className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0a0d13]">
      <div className="flex items-start gap-4 p-6 sm:p-7">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/[0.10] bg-white text-[#080b10]">{icon}</span>
        <div><div className="flex flex-wrap items-center gap-2"><h3 className="text-xl font-semibold text-white">{name}</h3><span className="rounded-md border border-cyan-300/18 bg-cyan-300/[0.07] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-100">Pro</span></div><p className="mt-1 text-xs font-medium text-white/32">{label}</p></div>
      </div>
      <div className="border-t border-white/[0.07] px-6 py-5 sm:px-7">
        <p className="text-sm leading-6 text-white/48">{description}</p>
        <ul className="mt-5 space-y-3">{capabilities.map((item) => <li key={item} className="flex items-start gap-2.5 text-sm text-white/58"><Check className="mt-0.5 size-4 shrink-0 text-emerald-200" />{item}</li>)}</ul>
      </div>
      <div className="border-t border-white/[0.07] bg-black/15 px-6 py-4 text-xs leading-5 text-white/36 sm:px-7">{footer}</div>
    </article>
  )
}

function PreviewBar({ label }: { label: string }) {
  return <div className="flex h-12 items-center gap-2 border-b border-white/[0.08] bg-white/[0.025] px-4"><span className="size-2.5 rounded-full bg-rose-300/70" /><span className="size-2.5 rounded-full bg-amber-300/70" /><span className="size-2.5 rounded-full bg-emerald-300/70" /><span className="ml-3 text-[11px] font-medium text-white/35">{label}</span></div>
}

function Evidence({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return <div className="flex items-center gap-3 rounded-lg border border-white/[0.08] bg-white/[0.025] p-3"><span className="text-cyan-100">{icon}</span><span><span className="block text-xs font-semibold text-white/70">{title}</span><span className="mt-0.5 block text-[10px] text-white/32">{detail}</span></span></div>
}

function MapNode({ icon, label, detail, accent = false }: { icon: React.ReactNode; label: string; detail: string; accent?: boolean }) {
  return <div className={`rounded-lg border p-3 ${accent ? "border-cyan-300/22 bg-cyan-300/[0.07]" : "border-white/[0.08] bg-[#0c1017]"}`}><div className="flex items-center gap-2 text-white/65">{icon}<span className="text-xs font-semibold">{label}</span></div><p className="mt-2 text-[10px] text-white/30">{detail}</p></div>
}
