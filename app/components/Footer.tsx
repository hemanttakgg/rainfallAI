"use client"

import Link from "next/link"

const footerSections = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Membership", href: "/membership" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { label: "Generate docs", href: "/dashboard" },
      { label: "Visualize flows", href: "/dashboard" },
      { label: "Templates", href: "/dashboard" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Security", href: "/security" },
      { label: "Contact", href: "mailto:hello@rainfall.dev" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#06080d]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg border border-cyan-300/25 bg-cyan-300/10 text-sm font-bold text-cyan-200">
              R
            </span>
            <span>
              <span className="block text-sm font-semibold text-white">Rainfall</span>
              <span className="block text-xs text-white/38">AI documentation and visualization</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/45">
            Turn connected app context, code, and technical knowledge into clear documentation, architecture maps, and handover-ready answers.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {footerSections.map((section) => (
            <div key={section.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/32">{section.title}</p>
              <div className="mt-3 flex flex-col gap-2">
                {section.links.map((link) => (
                  <Link key={link.label} href={link.href} className="text-sm text-white/55 transition hover:text-white">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/8 px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 text-xs text-white/32 sm:flex-row sm:items-center sm:justify-between">
          <p>(c) 2026 Rainfall. Built for technical teams.</p>
          <p>Private by default. Clear by design.</p>
        </div>
      </div>
    </footer>
  )
}
