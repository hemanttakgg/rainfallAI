import Link from "next/link"
import { ArrowRight, BadgeCheck, LockKeyhole, ShieldCheck, UserCheck } from "lucide-react"

import { Footer } from "../components/Footer"

const protections = [
  {
    icon: UserCheck,
    title: "Authenticated access",
    body: "Your dashboard, chat, docs, templates, and billing are all protected. Only you can access your workspace and account data.",
  },
  {
    icon: ShieldCheck,
    title: "Secure account storage",
    body: "Plans, usage, template uploads, and subscription state are stored server-side and tied to your account — not held in the browser.",
  },
  {
    icon: LockKeyhole,
    title: "Verified payments",
    body: "All payments are cryptographically verified before Pro access is granted. Orders are never activated on the client alone.",
  },
  {
    icon: BadgeCheck,
    title: "Server-side feature gates",
    body: "Pro-only features like template uploads are enforced on the server, not just hidden in the UI. Limits cannot be bypassed from the browser.",
  },
]

const practices = [
  "Private workspace data is only returned to authenticated users.",
  "Template uploads are scoped to your account and inaccessible to others.",
  "Usage limits are tracked server-side — they cannot be changed from the browser.",
  "Payment records retain full verification state, including order IDs, status, amount, currency, and timing.",
  "Plan entitlements are managed from a single source of truth, so Free and Pro behavior is consistent and auditable.",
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
            Your workspace, account, and billing data are kept private and secure.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg">
            Rainfall is in beta, but security is treated seriously from the start. Authentication,
            payment verification, and server-side access controls are already built into the product.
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
{/* 
      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/30">Current controls</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">What is already in place.</h2>
            <p className="mt-4 text-sm leading-7 text-white/45">
              These are real, working protections — not just claims on a pricing page.
            </p>
          </div>
          <div className="space-y-3">
            {practices.map((item) => (
              <div key={item} className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                <p className="text-sm leading-6 text-white/58">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      <section className="px-5 py-16 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr] ">
          {/* <div className="rounded-lg border border-amber-300/18 bg-amber-300/[0.06] p-6">
            <h2 className="text-2xl font-semibold tracking-tight text-white">What's still being hardened</h2>
            <p className="mt-3 text-sm leading-7 text-amber-50/58">
              Real security also means being honest about what isn't fully production-grade yet.
            </p>
            <div className="mt-5 space-y-3">
              {roadmap.map((item) => (
                <div key={item} className="rounded-md border border-amber-300/14 bg-black/18 px-3 py-2 text-sm leading-6 text-amber-50/66">
                  {item}
                </div>
              ))}
            </div>
          </div> */}

          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Report a concern</h2>
            <p className="mt-3 text-sm leading-7 text-white/48">
              If you notice unusual billing behavior, data showing up where it shouldn't, or anything that
              seems off with your account — report it directly so it can be looked at quickly.
            </p>
            <Link
              href="mailto:hello@rainfall.dev?subject=Rainfall%20security%20report"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#05070b] transition hover:bg-white/90"
            >
              Email security report
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}