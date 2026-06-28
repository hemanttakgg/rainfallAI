import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Bug,
  CreditCard,
  Database,
  FileWarning,
  LockKeyhole,
  MessageSquareWarning,
} from "lucide-react"

import { Footer } from "../components/Footer"
import { pageMetadata } from "../seo"

export const metadata: Metadata = pageMetadata({
  title: "Report an Issue",
  description:
    "Report Rainfall product bugs, integration issues, billing problems, security concerns, or generated output that looks wrong or incomplete.",
  path: "/report-issue",
})

const issueTypes = [
  {
    icon: Bug,
    title: "Product bug",
    body: "Broken UI, generation failures, dashboard behavior, navigation issues, or something that does not work as expected.",
  },
  {
    icon: Database,
    title: "Integration problem",
    body: "Connected-app scans, OAuth, Zoho CRM metadata, app context, or source-aware documentation behaving incorrectly.",
  },
  {
    icon: FileWarning,
    title: "Output concern",
    body: "Generated docs, diagrams, templates, exports, or context-aware answers that look wrong or incomplete.",
  },
  {
    icon: CreditCard,
    title: "Billing issue",
    body: "Plan access, checkout, payment verification, invoices, or membership status not matching your account.",
  },
  {
    icon: LockKeyhole,
    title: "Security concern",
    body: "Account access, data isolation, token handling, or anything that feels sensitive or unsafe.",
  },
]

const reportChecklist = [
  "What happened and what you expected instead.",
  "The page or workflow where it happened.",
  "Screenshots, browser console errors, or copied error text if available.",
  "Your account email and whether this affects billing, integrations, or generated output.",
]

export default function ReportIssuePage() {
  const reportHref =
    "mailto:support@rainfallai.in?subject=Rainfall%20Issue%20Report&body=What%20happened%3A%0A%0AWhere%20it%20happened%3A%0A%0AExpected%20behavior%3A%0A%0AScreenshots%20or%20error%20details%3A%0A%0AAccount%20email%3A%0A"

  return (
    <main className="min-h-screen bg-[#040609] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-45" aria-hidden />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,6,9,0.76), #040609 94%), radial-gradient(ellipse at 18% 0%, rgba(14,165,233,0.15), transparent 44%), radial-gradient(ellipse at 80% 8%, rgba(16,185,129,0.10), transparent 42%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/18 bg-cyan-300/[0.08] px-3 py-2 text-xs font-medium text-cyan-100">
              <MessageSquareWarning className="size-3.5" />
              Report an issue
            </div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.06] text-white sm:text-6xl">
              Tell us what went wrong so Rainfall can be fixed clearly.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/56 sm:text-lg">
              Use this page for bugs, account problems, billing issues, integration trouble, security concerns, or generated output that does not look right.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={reportHref}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] px-6 text-sm font-semibold text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_34px_rgba(14,165,233,0.10)] transition hover:border-cyan-100/36 hover:bg-cyan-200/[0.12] active:scale-[0.98]"
              >
                Email issue report
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/security"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.025] px-6 text-sm font-semibold text-white/58 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white/82"
              >
                Security details
              </Link>
            </div>
          </div>

          <div className="rainfall-edge-glow overflow-hidden rounded-lg border border-white/[0.10] bg-[#080c12]/95">
            <div className="flex h-11 items-center gap-2 border-b border-white/[0.08] bg-white/[0.035] px-4">
              <span className="size-2.5 rounded-full bg-rose-300/70" />
              <span className="size-2.5 rounded-full bg-amber-300/70" />
              <span className="size-2.5 rounded-full bg-emerald-300/70" />
              <span className="ml-3 text-[11px] text-white/42">Issue report checklist</span>
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase text-cyan-200/62">Helpful details</p>
              <div className="mt-5 space-y-3">
                {reportChecklist.map((item, index) => (
                  <div key={item} className="flex gap-3 rounded-lg border border-white/[0.08] bg-white/[0.03] p-4">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-cyan-300/18 bg-cyan-300/[0.08] text-xs font-semibold text-cyan-100">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-6 text-white/56">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase text-cyan-200/62">What to report</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Pick the closest issue type and include the details you have.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {issueTypes.map(({ icon: Icon, title, body }) => (
              <article key={title} className="border-l border-white/[0.10] bg-white/[0.02] px-5 py-4">
                <Icon className="size-5 text-cyan-100" />
                <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/50">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
