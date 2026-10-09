import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Check, CircleHelp, KeyRound, ScanLine, Upload } from "lucide-react"

import { Footer } from "../../components/Footer"
import { pageMetadata } from "../../seo"

export const metadata: Metadata = pageMetadata({
  title: "Install and Configure AI Bill Scanner for Zoho Inventory",
  description: "Learn how to install AI Bill Scanner for Zoho Inventory from Zoho Inventory Marketplace, save your OpenAI API key, and create a bill from an invoice PDF.",
  path: "/blog/ai-bill-scanner-installation",
})

export default function BillScannerInstallationArticle() {
  return (
    <main className="min-h-screen bg-[#05070b] text-white antialiased">
      <article>
        <header className="relative overflow-hidden border-b border-white/[0.08] px-5 py-14 sm:px-8 sm:py-20">
          <div className="rainfall-grid absolute inset-0 opacity-35" aria-hidden />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,11,0.65),#05070b_96%),radial-gradient(ellipse_at_20%_0%,rgba(14,165,233,0.14),transparent_45%)]" aria-hidden />
          <div className="relative mx-auto max-w-4xl">
            <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-medium text-white/45 transition hover:text-white"><ArrowLeft className="size-4" /> All articles</Link>
            <div className="mt-8 inline-flex rounded-md border border-cyan-300/16 bg-cyan-300/[0.06] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-100/75">Product guide</div>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-6xl">Install and configure AI Bill Scanner for Zoho Inventory.</h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-white/52 sm:text-lg">Install Rainfall’s extension, add your OpenAI API key, and turn a vendor invoice PDF into a bill you can review in Zoho Inventory.</p>
            <div className="mt-7 flex flex-wrap gap-2 text-xs text-white/40"><span className="rounded-md border border-white/[0.08] bg-white/[0.025] px-3 py-2">Zoho Inventory</span><span className="rounded-md border border-white/[0.08] bg-white/[0.025] px-3 py-2">5 min read</span></div>
          </div>
        </header>

        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="min-w-0 max-w-3xl">
            <p className="text-base leading-8 text-white/60">AI Bill Scanner for Zoho Inventory is a Zoho Inventory extension that reads invoice PDFs and prepares bill details for review. You stay in control: check the extracted information before asking Zoho to create the bill.</p>

            <section id="before-you-begin" className="scroll-mt-24 mt-12 rounded-xl border border-cyan-200/10 bg-cyan-200/[0.035] p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white"><Check className="size-4 text-cyan-100" /> Before you begin</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-white/52">
                <li>Make sure you can install extensions in the Zoho Inventory organization.</li>
                <li>Have an OpenAI API key ready. API usage is billed by OpenAI separately from a ChatGPT subscription.</li>
                <li>Ask your Zoho administrator for help if you do not have permission to install or configure extensions.</li>
              </ul>
            </section>

            <section id="install" className="scroll-mt-24 mt-14">
              <SectionHeading number="01" title="Install the extension from Marketplace" icon={<Upload className="size-5" />} />
              <ol className="mt-6 space-y-4">
                <Instruction number="1">Open Zoho Inventory and go to the Marketplace. Search for <strong className="font-semibold text-white/80">AI Bill Scanner for Zoho Inventory</strong>.</Instruction>
                <Instruction number="2">Open the extension listing and choose the install option. Select the organization where you want to use the scanner.</Instruction>
                <Instruction number="3">Review and approve the Zoho permissions requested by the extension to work with bills, contacts, items, and organization settings.</Instruction>
                <Instruction number="4">When installation finishes, continue to configuration. If Zoho does not open the settings page automatically, use the navigation steps below.</Instruction>
              </ol>
              <Notice icon={<CircleHelp className="size-4" />}>Marketplace labels may vary slightly by Zoho account. You can also find installed extensions under <strong className="font-medium text-white/75">Settings → Marketplace → Installed Extensions</strong>.</Notice>
            </section>

            <section id="configure" className="scroll-mt-24 mt-14">
              <SectionHeading number="02" title="Add your OpenAI API key" icon={<KeyRound className="size-5" />} />
              <ol className="mt-6 space-y-4">
                <Instruction number="1">On the installation confirmation, open the extension settings. To return later, go to <strong className="font-semibold text-white/80">Settings → Marketplace → Installed Extensions</strong>, find AI Bill Scanner for Zoho Inventory, then choose <strong className="font-semibold text-white/80">View details → Configure</strong>.</Instruction>
                <Instruction number="2">If you need a key, create one in your OpenAI account’s API settings, then copy the key. OpenAI API usage is charged separately.</Instruction>
                <Instruction number="3">Paste the key into <strong className="font-semibold text-white/80">OpenAI API key</strong>. Add invoice-specific instructions in the optional prompt field if needed.</Instruction>
                <Instruction number="4">Choose <strong className="font-semibold text-white/80">Save settings</strong>. Return to Zoho Inventory and open a bill to use the scanner.</Instruction>
              </ol>
            </section>

            <section id="use" className="scroll-mt-24 mt-14">
              <SectionHeading number="03" title="Scan an invoice and create a bill" icon={<ScanLine className="size-5" />} />
              <ol className="mt-6 space-y-4">
                <Instruction number="1">Start a new bill in Zoho Inventory and open <strong className="font-semibold text-white/80">AI Bill Scanner</strong> in the bill creation sidebar.</Instruction>
                <Instruction number="2">Choose <strong className="font-semibold text-white/80">Sync Zoho Fields</strong> so the scanner can match your custom bill fields.</Instruction>
                <Instruction number="3">Upload the vendor’s invoice PDF. The current service accepts PDFs up to 4 MB.</Instruction>
                <Instruction number="4">Choose <strong className="font-semibold text-white/80">Extract with AI</strong> and wait for the invoice details to appear.</Instruction>
                <Instruction number="5">Review the vendor, invoice and due dates, line items, quantities, taxes, totals, and any custom-field matches. Correct anything that does not match the original invoice.</Instruction>
                <Instruction number="6">When the details are right, choose <strong className="font-semibold text-white/80">Create Bill in Zoho</strong>. Confirm the new bill in Zoho Inventory.</Instruction>
              </ol>
              <Notice icon={<Check className="size-4" />}>AI extraction can make mistakes. Always compare the prepared bill with the original invoice before creating it.</Notice>
            </section>

            <section id="help" className="scroll-mt-24 mt-14 rounded-xl border border-white/[0.09] bg-white/[0.025] p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-white">Having trouble?</h2>
              <p className="mt-3 text-sm leading-7 text-white/48">If the scanner says it needs configuration, return to the extension settings and save your API key. If Zoho reports a permissions issue, ask your organization administrator to review the extension’s access. For other problems, contact Rainfall support with the error message and your Zoho organization name. Do not email your API key.</p>
              <Link href="mailto:support@rainfallai.in" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-100/80 transition hover:text-white">Contact support <ArrowRight className="size-4" /></Link>
            </section>
          </div>

          <aside className="h-fit rounded-xl border border-white/[0.09] bg-white/[0.025] p-5 lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/35">In this guide</p>
            <nav className="mt-4 flex flex-col gap-3 text-sm text-white/50" aria-label="Article contents">
              <Link className="transition hover:text-cyan-100" href="#before-you-begin">Before you begin</Link>
              <Link className="transition hover:text-cyan-100" href="#install">Install from Marketplace</Link>
              <Link className="transition hover:text-cyan-100" href="#configure">Configure your key</Link>
              <Link className="transition hover:text-cyan-100" href="#use">Scan an invoice</Link>
              <Link className="transition hover:text-cyan-100" href="#help">Troubleshooting</Link>
            </nav>
            <div className="mt-6 border-t border-white/[0.08] pt-5"><p className="text-xs leading-5 text-white/35">Looking for Rainfall policies?</p><Link href="/guides#policies" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-100/70 hover:text-white">Guides &amp; policies <ArrowRight className="size-3.5" /></Link></div>
          </aside>
        </div>
      </article>
      <Footer />
    </main>
  )
}

function SectionHeading({ number, title, icon }: { number: string; title: string; icon: React.ReactNode }) {
  return <div className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-lg border border-cyan-300/16 bg-cyan-300/[0.07] text-cyan-100">{icon}</span><div><p className="text-[10px] font-semibold tracking-[0.16em] text-cyan-100/45">STEP {number}</p><h2 className="mt-1 text-2xl font-semibold leading-tight text-white">{title}</h2></div></div>
}

function Instruction({ number, children }: { number: string; children: React.ReactNode }) {
  return <li className="flex gap-3 text-sm leading-7 text-white/52"><span className="grid size-7 shrink-0 place-items-center rounded-md border border-white/[0.09] bg-white/[0.025] text-[11px] font-semibold text-cyan-100/70">{number}</span><span>{children}</span></li>
}

function Notice({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return <div className="mt-6 flex gap-3 rounded-lg border border-white/[0.08] bg-white/[0.025] p-4 text-xs leading-6 text-white/45"><span className="mt-1 shrink-0 text-cyan-100/65">{icon}</span><p>{children}</p></div>
}
