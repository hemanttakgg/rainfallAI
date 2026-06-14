import Link from "next/link"
import {
  ArrowRight,
  Check,
  FileText,
  Layers3,
  MessageSquareText,
  Network,
  PlugZap,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react"

import { Footer } from "../components/Footer"

const featureIndex = [
  ["Generate docs", "#generate-docs"],
  ["Visualize", "#visualize"],
  ["Chat context", "#chat"],
  ["Connect apps", "#connect-apps"],
  ["Templates", "#templates"],
  ["Uploads", "#uploads"],
] as const

const docOutputs = ["README", "API notes", "Handover", "Implementation plan", "CRM audit", "Internal guide"]

const crmRows = [
  ["Leads", "Fields 42", "Layouts 3", "Workflows 8"],
  ["Deals", "Fields 61", "Layouts 4", "Functions 5"],
  ["Accounts", "Fields 38", "Relations 9", "Webhooks 2"],
  ["Contacts", "Fields 54", "Layouts 3", "Rules 12"],
]

const templateRows = [
  ["Client handover", "Delivery format"],
  ["CRM audit", "Fields, workflows, risks"],
  ["API brief", "Endpoints and behavior"],
  ["Architecture review", "Services and dependencies"],
]

export default function FeaturesPage() {
  return (
    <main className="min-h-screen bg-[#040609] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-55" aria-hidden />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,6,9,0.74), #040609 94%), radial-gradient(ellipse at 16% 0%, rgba(14,165,233,0.18), transparent 45%), radial-gradient(ellipse at 82% 18%, rgba(16,185,129,0.12), transparent 42%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/18 bg-cyan-300/[0.08] px-3 py-2 text-xs font-medium text-cyan-100">
              <Sparkles className="size-3.5" />
              Rainfall product system
            </div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.05] text-white sm:text-6xl">
              One workspace for docs, diagrams, answers, and connected app knowledge.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/56 sm:text-lg">
              Rainfall is built for the moment when project context is spread across files, prompts, CRM metadata, workflows, templates, and memory. Bring it together, then turn it into clear output.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-[0.98]"
              >
                Start free
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/membership#plans"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.10] bg-white/[0.045] px-6 text-sm font-semibold text-white/70 transition hover:bg-white/[0.075] hover:text-white"
              >
                Compare plans
              </Link>
            </div>
          </div>

          <CommandCenter />
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-2">
          {featureIndex.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="rounded-lg border border-white/[0.08] bg-white/[0.035] px-3.5 py-2 text-xs font-semibold text-white/52 transition hover:border-cyan-300/22 hover:bg-cyan-300/[0.07] hover:text-cyan-50"
            >
              {label}
            </Link>
          ))}
        </div>
      </section>

      <DocsGenerationSection />
      <VisualizationSection />
      <ChatContextSection />
      <ConnectedAppsSection />
      <TemplatesUploadsSection />

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 border-y border-white/[0.08] py-10 lg:grid-cols-[1fr_0.76fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Ready workspace</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Use Rainfall when the system is too important to explain from memory.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/52">
              Generate docs for delivery, map the architecture for review, document Zoho CRM configuration, and give the next person a clearer starting point.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-[0.98]"
            >
              Open workspace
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

function CommandCenter() {
  return (
    <div className="rainfall-edge-glow overflow-hidden rounded-lg border border-white/[0.10] bg-[#080c12]/95">
      <div className="flex h-11 items-center gap-2 border-b border-white/[0.08] bg-white/[0.035] px-4">
        <span className="size-2.5 rounded-full bg-rose-300/70" />
        <span className="size-2.5 rounded-full bg-amber-300/70" />
        <span className="size-2.5 rounded-full bg-emerald-300/70" />
        <span className="ml-3 text-[11px] text-white/42">Rainfall command center</span>
      </div>

      <div className="grid gap-0 lg:grid-cols-[12rem_1fr]">
        <aside className="hidden border-r border-white/[0.07] bg-black/18 p-3 lg:block">
          {[
            [FileText, "Generate Docs", true],
            [Network, "Visualize", false],
            [PlugZap, "Connect Apps", false],
            [Layers3, "Templates", false],
            [UploadCloud, "Uploads", false],
          ].map(([Icon, label, active]) => {
            const FeatureIcon = Icon as typeof FileText
            return (
              <div
                key={label as string}
                className={`mb-1.5 flex items-center gap-2 rounded-md px-3 py-2 text-[11px] font-medium ${
                  active ? "border border-cyan-300/18 bg-cyan-300/[0.08] text-cyan-100" : "text-white/34"
                }`}
              >
                <FeatureIcon className="size-3.5" />
                {label as string}
              </div>
            )
          })}
        </aside>

        <div className="relative min-h-[28rem] overflow-hidden p-5">
          <div className="rainfall-fine-grid absolute inset-0 opacity-30" aria-hidden />
          <div className="relative grid gap-4 md:grid-cols-[1.05fr_0.95fr]">
            <div className="relative min-h-[23rem] rounded-lg border border-white/[0.09] bg-white/[0.035] p-5">
              <div className="rainfall-scan absolute left-0 top-0 h-16 w-full bg-[linear-gradient(180deg,transparent,rgba(103,232,249,0.10),transparent)]" />
              <p className="text-[11px] font-semibold uppercase text-cyan-200/62">Generated document</p>
              <h2 className="mt-3 text-xl font-semibold text-white">CRM implementation guide</h2>
              <div className="mt-5 space-y-3">
                <div className="h-3 w-2/3 rounded bg-white/18" />
                <div className="h-2.5 w-full rounded bg-white/10" />
                <div className="h-2.5 w-11/12 rounded bg-white/10" />
                <div className="h-2.5 w-4/5 rounded bg-white/10" />
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {["Source: Zoho CRM", "Template: Handover", "Mode: Docs", "Export: Markdown"].map((item) => (
                  <div key={item} className="rounded-md border border-white/[0.08] bg-black/18 px-3 py-2 text-xs text-white/52">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4">
              <div className="rounded-lg border border-emerald-300/16 bg-emerald-300/[0.055] p-4">
                <p className="text-[11px] font-semibold uppercase text-emerald-100/70">Context loaded</p>
                <div className="mt-4 space-y-2">
                  {["Requirements", "Uploaded files", "Saved template", "CRM metadata"].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-white/68">
                      <Check className="size-4 text-emerald-200" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <MiniDiagram />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function DocsGenerationSection() {
  return (
    <section id="generate-docs" className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
        <div>
          <FeatureKicker icon={FileText} label="Generate Docs" />
          <h2 className="mt-5 text-3xl font-semibold leading-tight text-white sm:text-5xl">
            Turn rough context into documents that can survive a handover.
          </h2>
          <p className="mt-5 text-base leading-8 text-white/54">
            Rainfall creates READMEs, API notes, implementation plans, technical briefs, CRM audits, internal guides, and client-ready documents from prompts, uploads, saved templates, or connected source metadata.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {docOutputs.map((item) => (
              <span key={item} className="rounded-md border border-cyan-300/14 bg-cyan-300/[0.055] px-3 py-2 text-xs font-medium text-cyan-50/72">
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-lg border border-white/[0.09] bg-[#070b11] p-5">
          <div className="rainfall-fine-grid absolute inset-0 opacity-25" aria-hidden />
          <div className="relative grid gap-4 md:grid-cols-[1fr_15rem]">
            <div className="min-h-[25rem] rounded-lg border border-white/[0.08] bg-white/[0.035] p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-cyan-200/62">Document editor</p>
                  <h3 className="mt-2 text-lg font-semibold text-white">Implementation handover</h3>
                </div>
                <span className="rounded-md border border-emerald-300/18 bg-emerald-300/[0.08] px-2.5 py-1 text-[11px] text-emerald-100">Draft ready</span>
              </div>
              <div className="mt-6 space-y-3">
                <div className="h-4 w-3/5 rounded bg-white/18" />
                <div className="h-2.5 w-full rounded bg-white/10" />
                <div className="h-2.5 w-11/12 rounded bg-white/10" />
                <div className="h-2.5 w-5/6 rounded bg-white/10" />
                <div className="pt-4">
                  <div className="h-3 w-1/3 rounded bg-cyan-200/24" />
                  <div className="mt-3 space-y-2">
                    <div className="h-2.5 w-full rounded bg-white/10" />
                    <div className="h-2.5 w-10/12 rounded bg-white/10" />
                    <div className="h-2.5 w-4/5 rounded bg-white/10" />
                  </div>
                </div>
                <div className="grid gap-3 pt-4 sm:grid-cols-2">
                  <div className="h-20 rounded-md border border-white/[0.08] bg-black/18" />
                  <div className="h-20 rounded-md border border-white/[0.08] bg-black/18" />
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {[
                ["Prompt", "Explain CRM onboarding"],
                ["File", "routes.ts"],
                ["Template", "Client handover"],
                ["Export", "Markdown"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-white/[0.08] bg-white/[0.035] p-4">
                  <p className="text-[10px] font-semibold uppercase text-white/34">{label}</p>
                  <p className="mt-2 text-sm font-medium text-white/78">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function VisualizationSection() {
  return (
    <section id="visualize" className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
      <div className="rainfall-fine-grid absolute inset-0 opacity-25" aria-hidden />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <FeatureKicker icon={Network} label="Visualize Systems" />
            <h2 className="mt-5 max-w-4xl text-3xl font-semibold leading-tight text-white sm:text-5xl">
              Architecture, workflows, and relationships should be visible.
            </h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-white/52">
            Describe services, APIs, auth, queues, databases, CRM relationships, or business processes. Rainfall turns it into diagrams your team can review together.
          </p>
        </div>

        <div className="rainfall-edge-glow relative min-h-[31rem] overflow-hidden rounded-lg border border-white/[0.10] bg-[#07101a] p-5 sm:p-8">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 18% 22%, rgba(14,165,233,0.12), transparent 26%), radial-gradient(circle at 78% 65%, rgba(16,185,129,0.11), transparent 30%)",
            }}
          />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_19rem]">
            <ArchitectureMap />
            <div className="space-y-3">
              {[
                ["Services", "API gateway, auth, billing, docs"],
                ["Data", "MongoDB, CRM metadata, templates"],
                ["Flows", "Scan, generate, export, disconnect"],
                ["Review", "Clickable node explanations"],
              ].map(([title, body]) => (
                <div key={title} className="border-l border-cyan-300/24 bg-white/[0.025] px-4 py-3">
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-white/46">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ChatContextSection() {
  return (
    <section id="chat" className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="order-2 lg:order-1">
          <div className="overflow-hidden rounded-lg border border-white/[0.09] bg-[#080c12]">
            <div className="border-b border-white/[0.08] px-5 py-4">
              <p className="text-[11px] font-semibold uppercase text-emerald-200/62">Source-aware chat</p>
            </div>
            <div className="space-y-4 p-5">
              <ChatBubble speaker="You" body="What does our Zoho onboarding process depend on?" />
              <ChatBubble
                speaker="Rainfall"
                body="The process depends on Leads, Contacts, two assignment rules, three field mappings, and the onboarding document template. I can generate a handover or map the workflow."
                assistant
              />
              <div className="grid gap-3 sm:grid-cols-3">
                {["CRM metadata", "Uploaded notes", "Generated docs"].map((item) => (
                  <div key={item} className="rounded-md border border-white/[0.08] bg-white/[0.035] px-3 py-3 text-xs text-white/54">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <FeatureKicker icon={MessageSquareText} label="Chat With Context" />
          <h2 className="mt-5 text-3xl font-semibold leading-tight text-white sm:text-5xl">
            Ask the system questions without rebuilding the story.
          </h2>
          <p className="mt-5 text-base leading-8 text-white/54">
            Rainfall can answer from uploaded files, generated docs, app metadata, templates, and implementation notes. It is useful when you need an explanation before you generate a final artifact.
          </p>
        </div>
      </div>
    </section>
  )
}

function ConnectedAppsSection() {
  return (
    <section id="connect-apps" className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
      <div className="rainfall-grid absolute inset-0 opacity-30" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
        <div>
          <FeatureKicker icon={PlugZap} label="Connect Apps" />
          <h2 className="mt-5 text-3xl font-semibold leading-tight text-white sm:text-5xl">
            Document business apps from the way they are configured.
          </h2>
          <p className="mt-5 text-base leading-8 text-white/54">
            Pro users can connect supported apps like Zoho CRM with read-only access. Rainfall scans modules, fields, layouts, related lists, workflows, webhooks, custom functions, and relationships to generate source-aware documentation.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {["Read-only OAuth", "Encrypted tokens", "Metadata snapshots", "Disconnect cleanup"].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-white/58">
                <ShieldCheck className="size-4 text-emerald-200" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-white/[0.09] bg-[#080c12]">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase text-cyan-200/62">Zoho CRM scan</p>
              <p className="mt-1 text-sm text-white/44">Metadata ready for documentation</p>
            </div>
            <span className="rounded-md border border-emerald-300/18 bg-emerald-300/[0.08] px-2.5 py-1 text-[11px] text-emerald-100">Connected</span>
          </div>
          <div className="divide-y divide-white/[0.07]">
            {crmRows.map((row) => (
              <div key={row[0]} className="grid gap-3 px-5 py-4 text-sm sm:grid-cols-[0.8fr_1fr_1fr_1fr]">
                <span className="font-semibold text-white">{row[0]}</span>
                {row.slice(1).map((item) => (
                  <span key={item} className="text-white/48">{item}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function TemplatesUploadsSection() {
  return (
    <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
        <div id="templates">
          <FeatureKicker icon={Layers3} label="Templates" />
          <h2 className="mt-5 text-3xl font-semibold leading-tight text-white sm:text-4xl">
            Make repeated docs follow your team’s structure.
          </h2>
          <p className="mt-5 text-base leading-8 text-white/54">
            Upload reusable formats for handovers, audits, API notes, architecture reviews, and delivery documents so Rainfall starts from your house style.
          </p>
          <div className="mt-7 overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.03]">
            {templateRows.map(([name, detail]) => (
              <div key={name} className="grid gap-2 border-b border-white/[0.07] px-5 py-4 last:border-b-0 sm:grid-cols-[0.9fr_1.1fr]">
                <span className="text-sm font-semibold text-white">{name}</span>
                <span className="text-sm text-white/48">{detail}</span>
              </div>
            ))}
          </div>
        </div>

        <div id="uploads" className="lg:pt-20">
          <FeatureKicker icon={UploadCloud} label="Uploads" />
          <h2 className="mt-5 text-3xl font-semibold leading-tight text-white sm:text-4xl">
            Bring files and source material into the same flow.
          </h2>
          <p className="mt-5 text-base leading-8 text-white/54">
            Use uploaded context to shape requirements, source-aware docs, implementation notes, and answers before exporting the final artifact.
          </p>
          <div className="mt-7 relative overflow-hidden rounded-lg border border-cyan-300/16 bg-cyan-300/[0.045] p-5">
            <div className="rainfall-scan absolute left-0 top-0 h-16 w-full bg-[linear-gradient(180deg,transparent,rgba(103,232,249,0.12),transparent)]" />
            <div className="relative space-y-4">
              {["requirements.md", "api-routes.ts", "crm-field-map.csv", "handover-template.docx"].map((item, index) => (
                <div key={item} className="flex items-center justify-between gap-3 border-l border-cyan-200/30 bg-black/18 px-4 py-3">
                  <span className="text-sm text-white/72">{item}</span>
                  <span className="text-xs text-white/36">source {index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FeatureKicker({ icon: Icon, label }: { icon: typeof FileText; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-lg border border-white/[0.09] bg-white/[0.045] px-3 py-2 text-xs font-semibold text-white/64">
      <Icon className="size-4 text-cyan-100" />
      {label}
    </div>
  )
}

function ChatBubble({ speaker, body, assistant = false }: { speaker: string; body: string; assistant?: boolean }) {
  return (
    <div className={`max-w-[42rem] ${assistant ? "ml-auto" : ""}`}>
      <p className="mb-2 text-xs font-semibold text-white/34">{speaker}</p>
      <div className={`rounded-lg px-4 py-3 text-sm leading-6 ${assistant ? "border border-cyan-300/16 bg-cyan-300/[0.06] text-cyan-50/82" : "border border-white/[0.08] bg-white/[0.035] text-white/62"}`}>
        {body}
      </div>
    </div>
  )
}

function MiniDiagram() {
  return (
    <div className="rounded-lg border border-white/[0.08] bg-white/[0.035] p-4">
      <p className="text-[11px] font-semibold uppercase text-sky-200/62">Flow preview</p>
      <svg viewBox="0 0 260 145" className="mt-3 w-full" role="img" aria-label="Small animated system flow">
        <path className="rainfall-flow" d="M130 24 L58 72 L58 118 M130 24 L202 72 L202 118 M58 72 L130 118 M202 72 L130 118" fill="none" stroke="rgba(125,211,252,0.4)" strokeWidth="1.2" />
        {[
          ["Prompt", 92, 10, 76],
          ["Docs", 22, 60, 72],
          ["CRM", 166, 60, 72],
          ["Export", 22, 106, 72],
          ["Map", 94, 106, 72],
          ["Chat", 166, 106, 72],
        ].map(([label, x, y, width]) => (
          <g key={label as string}>
            <rect x={x as number} y={y as number} width={width as number} height="24" rx="5" fill="rgba(255,255,255,0.045)" stroke="rgba(255,255,255,0.14)" />
            <text x={(x as number) + (width as number) / 2} y={(y as number) + 16} textAnchor="middle" fontSize="8.5" fill="rgba(255,255,255,0.70)" fontFamily="Arial, sans-serif">
              {label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function ArchitectureMap() {
  return (
    <svg viewBox="0 0 680 410" className="min-h-[22rem] w-full" role="img" aria-label="Large animated architecture map">
      <path className="rainfall-flow" d="M340 54 L170 160 L170 290 M340 54 L510 160 L510 290 M170 160 L340 290 M510 160 L340 290 M340 54 L340 290" fill="none" stroke="rgba(125,211,252,0.40)" strokeWidth="1.5" />
      <MapNode x={260} y={28} width={160} label="Rainfall AI" tone="cyan" />
      <MapNode x={80} y={136} width={180} label="Uploaded source" tone="sky" />
      <MapNode x={420} y={136} width={180} label="Zoho CRM" tone="emerald" />
      <MapNode x={70} y={276} width={190} label="Documentation" tone="amber" />
      <MapNode x={270} y={276} width={140} label="Diagrams" tone="cyan" />
      <MapNode x={430} y={276} width={180} label="Answers" tone="sky" />
    </svg>
  )
}

function MapNode({
  x,
  y,
  width,
  label,
  tone,
}: {
  x: number
  y: number
  width: number
  label: string
  tone: "cyan" | "sky" | "emerald" | "amber"
}) {
  const color = {
    cyan: ["rgba(34,211,238,0.13)", "rgba(103,232,249,0.34)", "rgba(207,250,254,0.90)"],
    sky: ["rgba(14,165,233,0.12)", "rgba(125,211,252,0.30)", "rgba(224,242,254,0.86)"],
    emerald: ["rgba(16,185,129,0.11)", "rgba(110,231,183,0.30)", "rgba(209,250,229,0.86)"],
    amber: ["rgba(245,158,11,0.10)", "rgba(252,211,77,0.28)", "rgba(254,243,199,0.84)"],
  }[tone]

  return (
    <g>
      <rect x={x} y={y} width={width} height="42" rx="8" fill={color[0]} stroke={color[1]} />
      <text x={x + width / 2} y={y + 26} textAnchor="middle" fontSize="13" fill={color[2]} fontFamily="Arial, sans-serif">
        {label}
      </text>
    </g>
  )
}
