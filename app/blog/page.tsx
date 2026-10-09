import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpen, Clock3, FileText } from "lucide-react"

import { Footer } from "../components/Footer"
import { pageMetadata } from "../seo"

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: "Product guides and practical ideas from Rainfall.",
  path: "/blog",
})

const posts = [
  {
    category: "Product guide",
    title: "Install and configure AI Bill Scanner for Zoho Inventory",
    description: "A step-by-step guide to installing the marketplace extension, configuring your API key, and creating your first bill from an invoice PDF.",
    href: "/blog/ai-bill-scanner-installation",
    readTime: "5 min read",
    thumbnail: "/images/blog/smarter-bill-management-zoho-inventory.png",
    thumbnailAlt: "Smarter Bill Management for Zoho Inventory",
  },
]

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-[#05070b] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-35" aria-hidden />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,11,0.66),#05070b_94%),radial-gradient(ellipse_at_80%_0%,rgba(16,185,129,0.12),transparent_42%)]" aria-hidden />
        <div className="relative mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-300/18 bg-emerald-300/[0.07] px-3 py-2 text-xs font-medium text-emerald-100"><BookOpen className="size-3.5" /> Rainfall journal</div>
          <h1 className="mt-7 max-w-4xl text-4xl font-semibold leading-tight tracking-[-0.035em] text-white sm:text-6xl">Ideas, guides, and product updates.</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/55 sm:text-lg">Practical notes to help you get more from Rainfall and the tools your team already uses.</p>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/35"><FileText className="size-4" /> Latest articles</div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article key={post.href} className="group flex min-h-80 flex-col overflow-hidden rounded-xl border border-white/[0.09] bg-[#090c12] transition hover:border-cyan-200/20">
                <div className="relative aspect-video overflow-hidden border-b border-white/[0.07] bg-[#0b111a]">
                  <Image src={post.thumbnail} alt={post.thumbnailAlt} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover" priority />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <span className="inline-flex rounded-md border border-white/20 bg-black/35 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">{post.category}</span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-semibold leading-7 text-white">{post.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-white/48">{post.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-6"><span className="inline-flex items-center gap-1.5 text-xs text-white/35"><Clock3 className="size-3.5" />{post.readTime}</span><Link href={post.href} className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-100/75 transition group-hover:text-white">Read article <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></Link></div>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-5 text-sm text-white/40"><BookOpen className="size-4 shrink-0 text-cyan-100/55" />More Rainfall stories and product updates will be added here.</div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
