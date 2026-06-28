import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  Database,
  KeyRound,
  LockKeyhole,
  PlugZap,
  ShieldCheck,
  UserCheck,
} from "lucide-react"

import { Footer } from "../components/Footer"
import { pageMetadata } from "../seo"

export const metadata: Metadata = pageMetadata({
  title: "Security",
  description:
    "Review Rainfall security practices for authenticated workspaces, encrypted integration tokens, server-side access checks, payments, and connected-app data.",
  path: "/security",
})

const protections = [
  {
    icon: UserCheck,
    title: "Authenticated workspaces",
    body: "Dashboards, documents, templates, connected-app data, and billing state are scoped to authenticated user accounts.",
  },
  {
    icon: KeyRound,
    title: "Encrypted integration tokens",
    body: "Connected-app tokens are encrypted before storage and used server-side for supported read-only documentation workflows.",
  },
  {
    icon: LockKeyhole,
    title: "Server-side feature gates",
    body: "Plan limits and Pro-only features are enforced by backend checks, not only by buttons hidden in the interface.",
  },
  {
    icon: CreditCard,
    title: "Verified payments",
    body: "Payment attempts and plan changes are verified with the provider and stored with verification state for account support.",
  },
]

const controls = [
  "Workspace data is returned only to the authenticated owner.",
  "Templates and uploaded context are scoped to the account that created them.",
  "Usage limits are tracked server-side across chat and documentation routes.",
  "Connected-app workflows use read-only access patterns for metadata-driven documentation.",
  "Disconnecting an integration removes stored connection data and related CRM snapshots.",
  "Payment records keep verification state for auditability and support.",
]

const trustFlow = [
  ["User signs in", "Workspace routes and account APIs require authenticated access."],
  ["Connect app", "Tokens are handled server-side and encrypted before storage."],
  ["Scan metadata", "Rainfall reads supported metadata for documentation workflows."],
  ["Disconnect", "Stored connection data and snapshots are removed."],
]

export default function SecurityPage() {
  return (
    <main className="min-h-screen bg-[#040609] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-50" aria-hidden />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,6,9,0.78), #040609 94%), radial-gradient(ellipse at 20% 0%, rgba(16,185,129,0.16), transparent 44%), radial-gradient(ellipse at 80% 12%, rgba(14,165,233,0.12), transparent 42%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-300/18 bg-emerald-300/[0.08] px-3 py-2 text-xs font-medium text-emerald-100">
              <ShieldCheck className="size-3.5" />
              Security and trust
            </div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.06] text-white sm:text-6xl">
              Built for sensitive project and business-system context.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/56 sm:text-lg">
              Rainfall works with technical docs, uploaded source, CRM metadata, billing state, and integration tokens. The product is designed around authenticated access, account scoping, encrypted tokens, and server-side controls.
            </p>
          </div>

          <SecurityConsole />
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase text-emerald-200/62">Protection layers</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Security is part of the workflow, not an afterthought.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {protections.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-lg border border-white/[0.09] bg-white/[0.032] p-5">
                <div className="inline-flex size-10 items-center justify-center rounded-lg border border-emerald-300/16 bg-emerald-300/[0.08] text-emerald-100">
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
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Controls</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              How Rainfall handles access and connected apps.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/52">
              Rainfall separates user access, plan enforcement, integration storage, and app metadata workflows so sensitive context is handled from the server side.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {controls.map((item) => (
              <div key={item} className="flex gap-3 rounded-lg border border-white/[0.09] bg-white/[0.032] p-4">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-emerald-200" />
                <p className="text-sm leading-6 text-white/58">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-emerald-200/62">Integration lifecycle</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Connected app documentation uses a controlled path.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/52">
              Pro connected-app workflows are built for documentation from metadata. Rainfall reads what it needs for the product flow, stores connection data securely, and removes stored snapshots when the user disconnects.
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.035]">
            {trustFlow.map(([title, body], index) => (
              <div key={title} className="grid gap-3 border-b border-white/[0.07] px-5 py-5 last:border-b-0 sm:grid-cols-[9rem_1fr]">
                <div className="flex items-center gap-3">
                  <span className="flex size-7 items-center justify-center rounded-md border border-emerald-300/18 bg-emerald-300/[0.08] text-xs font-semibold text-emerald-100">
                    {index + 1}
                  </span>
                  <span className="text-sm font-semibold text-white">{title}</span>
                </div>
                <p className="text-sm leading-6 text-white/52">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6  py-10 lg:grid-cols-[1fr_0.7fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Report a concern</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              See something that looks wrong?
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/52">
              If you notice account access, billing, integration, or data isolation behavior that does not look right, contact Rainfall directly.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link
              href="mailto:support@rainfallai.in?subject=Rainfall%20security%20report"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#040609] transition hover:bg-white/90 active:scale-[0.98]"
            >
              Email security
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/features"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/[0.10] bg-white/[0.04] px-6 text-sm font-semibold text-white/68 transition hover:bg-white/[0.075] hover:text-white"
            >
              Product features
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}

function SecurityConsole() {
  return (
    <div className="rainfall-edge-glow overflow-hidden rounded-lg border border-white/[0.10] bg-[#080c12]/95">
      <div className="flex h-11 items-center gap-2 border-b border-white/[0.08] bg-white/[0.035] px-4">
        <span className="size-2.5 rounded-full bg-rose-300/70" />
        <span className="size-2.5 rounded-full bg-amber-300/70" />
        <span className="size-2.5 rounded-full bg-emerald-300/70" />
        <span className="ml-3 text-[11px] text-white/42">Security posture</span>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-300/16 bg-emerald-300/[0.055] p-4">
          <UserCheck className="size-5 text-emerald-100" />
          <p className="mt-4 text-sm font-semibold text-white">Authenticated</p>
          <p className="mt-2 text-sm leading-6 text-white/50">Workspace data is scoped to the signed-in account.</p>
        </div>
        <div className="rounded-lg border border-cyan-300/16 bg-cyan-300/[0.055] p-4">
          <KeyRound className="size-5 text-cyan-100" />
          <p className="mt-4 text-sm font-semibold text-white">Encrypted tokens</p>
          <p className="mt-2 text-sm leading-6 text-white/50">Integration tokens are stored encrypted server-side.</p>
        </div>
        <div className="rounded-lg border border-amber-300/16 bg-amber-300/[0.05] p-4">
          <Database className="size-5 text-amber-100" />
          <p className="mt-4 text-sm font-semibold text-white">Scoped snapshots</p>
          <p className="mt-2 text-sm leading-6 text-white/50">CRM snapshots belong to the connected account.</p>
        </div>
        <div className="rounded-lg border border-white/[0.09] bg-white/[0.035] p-4">
          <PlugZap className="size-5 text-white/78" />
          <p className="mt-4 text-sm font-semibold text-white">Read-only workflow</p>
          <p className="mt-2 text-sm leading-6 text-white/50">Connected apps are used for metadata-driven documentation.</p>
        </div>
      </div>
    </div>
  )
}
