import Link from "next/link"
import { ArrowRight, BadgeCheck, CreditCard, KeyRound, LockKeyhole, ShieldCheck, UserCheck } from "lucide-react"

import { Footer } from "../components/Footer"

const protections = [
  {
    icon: UserCheck,
    title: "Authenticated access",
    body: "Dashboards, chat history, documents, templates, integrations, and billing data are scoped to authenticated user accounts.",
  },
  {
    icon: KeyRound,
    title: "Encrypted integration tokens",
    body: "Connected-app tokens are encrypted before storage and are used server-side for read-only integration workflows.",
  },
  {
    icon: CreditCard,
    title: "Verified payments",
    body: "Payments are verified with the payment provider and tracked with verification state for auditability and support.",
  },
  {
    icon: LockKeyhole,
    title: "Server-side feature gates",
    body: "Plan limits and Pro-only features are enforced by backend checks, not only by the interface.",
  },
]

const controls = [
  "Workspace data is returned only to the authenticated owner.",
  "Templates and uploaded context are scoped to the account that created them.",
  "Usage limits are tracked server-side and applied consistently across chat and documentation routes.",
  "Connected-app APIs use read-only access patterns for metadata-driven documentation workflows.",
  "Disconnecting an integration removes stored connection data and related CRM snapshots.",
  "Payment records keep verification state for auditability and account support.",
]

export default function SecurityPage() {
  return (
    <main className="min-h-screen bg-[#05070b] text-white">
      <section className="relative overflow-hidden border-b border-white/10 px-5 py-20 sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 20% 0%, rgba(16,185,129,0.12), transparent 46%), radial-gradient(ellipse at 80% 10%, rgba(34,211,238,0.10), transparent 42%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3.5 py-1.5 text-xs font-medium text-emerald-100">
            <ShieldCheck className="size-3.5" />
            Security and trust
          </span>
          <h1 className="mt-7 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">
            Rainfall protects workspace data, integrations, and billing with server-side controls.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg">
            Rainfall is designed for teams working with sensitive technical and operational context. Authentication,
            encrypted token storage, payment verification, and plan enforcement are handled on the backend.
          </p>
        </div>
      </section>

      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {protections.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-lg border border-white/10 bg-white/[0.035] p-5">
                <span className="inline-flex size-10 items-center justify-center rounded-lg border border-emerald-300/20 bg-emerald-300/10 text-emerald-200">
                  <Icon className="size-5" />
                </span>
                <h2 className="mt-5 text-base font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-white/48">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/30">Controls</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">How access is handled.</h2>
            <p className="mt-4 text-sm leading-7 text-white/45">
              Security in Rainfall is built into the product flow: authentication, account scoping, encrypted
              integrations, usage limits, and verified billing all happen outside the browser.
            </p>
          </div>
          <div className="space-y-3">
            {controls.map((item) => (
              <div key={item} className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                <p className="text-sm leading-6 text-white/58">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 rounded-lg border border-white/10 bg-white/[0.03] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">Report a security concern</h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-white/48">
              If you notice account access, billing, or data isolation behavior that looks wrong, contact Rainfall directly.
            </p>
          </div>
          <Link
            href="mailto:hello@rainfall.dev?subject=Rainfall%20security%20report"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#05070b] transition hover:bg-white/90"
          >
            Email security
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}
