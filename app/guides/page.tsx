import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpen, FileText, LifeBuoy, ShieldCheck } from "lucide-react"

import { Footer } from "../components/Footer"
import { pageMetadata } from "../seo"

export const metadata: Metadata = pageMetadata({
  title: "Guides and Policies",
  description:
    "Find customer installation and user guides for AI Bill Scanner for Zoho Inventory, plus Rainfall terms, privacy, billing, and security policies.",
  path: "/guides",
})

const policies = [
  { title: "Terms and Conditions", description: "The terms for using Rainfall services.", href: "/terms" },
  { title: "Privacy Policy", description: "How Rainfall handles account and workspace information.", href: "/privacy" },
  { title: "Refunds and Cancellations", description: "Billing and refund information for memberships.", href: "/refunds" },
  { title: "Digital Delivery", description: "How Rainfall membership access is delivered.", href: "/delivery" },
  { title: "Security", description: "Security information for Rainfall accounts and services.", href: "/security" },
]

export default function GuidesPage() {
  return (
    <main className="min-h-screen bg-[#05070b] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-35" aria-hidden />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,11,0.66),#05070b_94%),radial-gradient(ellipse_at_18%_0%,rgba(14,165,233,0.15),transparent_42%)]" aria-hidden />
        <div className="relative mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/18 bg-cyan-300/[0.08] px-3 py-2 text-xs font-medium text-cyan-100"><BookOpen className="size-3.5" /> Guides &amp; support</div>
          <h1 className="mt-7 max-w-4xl text-4xl font-semibold leading-tight tracking-[-0.035em] text-white sm:text-6xl">Everything you need to get started.</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/55 sm:text-lg">Install and configure AI Bill Scanner for Zoho Inventory from Zoho Inventory Marketplace, learn the invoice workflow, and find the policies for using Rainfall.</p>
          <Link href="/blog/ai-bill-scanner-installation" className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#05070b] transition hover:bg-white/90">Read the installation guide <ArrowRight className="size-4" /></Link>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/60">Product guide</p>
            <h2 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">AI Bill Scanner for Zoho Inventory</h2>
            <p className="mt-4 text-sm leading-7 text-white/48">A customer-focused walkthrough for installing the marketplace extension, saving your OpenAI API key, and creating a bill from an invoice PDF.</p>
            <Link href="/blog/ai-bill-scanner-installation" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-100/80 transition hover:text-white">Installation and user guide <ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <QuickStep number="01" title="Install" text="Find AI Bill Scanner for Zoho Inventory in Zoho Inventory Marketplace and install it for your organization." />
            <QuickStep number="02" title="Configure" text="Open the extension settings, add your OpenAI API key, and save your configuration." />
            <QuickStep number="03" title="Create a bill" text="Upload an invoice PDF, review extracted details, then create the bill in Zoho Inventory." />
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.08] bg-[#07090e] px-5 py-14 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200/60">Policies</p><h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">Service information</h2></div>
            <ShieldCheck className="hidden size-6 text-emerald-100/55 sm:block" />
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {policies.map((policy) => (
              <Link key={policy.href} href={policy.href} className="group rounded-xl border border-white/[0.09] bg-white/[0.025] p-5 transition hover:border-cyan-200/20 hover:bg-white/[0.04]">
                <div className="flex items-center justify-between"><FileText className="size-5 text-cyan-100/70" /><ArrowRight className="size-4 text-white/25 transition group-hover:translate-x-0.5 group-hover:text-cyan-100" /></div>
                <h3 className="mt-4 text-base font-semibold text-white">{policy.title}</h3><p className="mt-2 text-sm leading-6 text-white/45">{policy.description}</p>
              </Link>
            ))}
          </div>
          <div className="mt-7 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3"><LifeBuoy className="mt-0.5 size-5 shrink-0 text-cyan-100/70" /><div><h3 className="text-sm font-semibold text-white">Need help?</h3><p className="mt-1 text-sm text-white/45">Contact Rainfall support about installation, billing, or the scanner.</p></div></div>
            <Link href="mailto:support@rainfallai.in" className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-100/80 transition hover:text-white">Email support <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}

function QuickStep({ number, title, text }: { number: string; title: string; text: string }) {
  return <article className="rounded-xl border border-white/[0.09] bg-white/[0.025] p-5"><span className="text-[10px] font-semibold tracking-[0.18em] text-cyan-100/55">{number}</span><h3 className="mt-4 text-base font-semibold text-white">{title}</h3><p className="mt-2 text-sm leading-6 text-white/45">{text}</p></article>
}
