"use client"

import Link from "next/link"
import { FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa6"

import { RainfallLogoMark } from "@/app/components/RainfallLogoMark"

const footerSections = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "Membership", href: "/membership" },
      { label: "Payments", href: "/payments" },
      { label: "Security", href: "/security" },
    ],
  },
  {
    title: "Use cases",
    links: [
      { label: "Generate docs", href: "/features#generate-docs" },
      { label: "Visualize systems", href: "/features#visualize" },
      { label: "Connect apps", href: "/features#connect-apps" },
      { label: "Templates", href: "/features#templates" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { label: "Open dashboard", href: "/dashboard" },
      { label: "Log in", href: "/login" },
      { label: "Start free", href: "/signup" },
      { label: "Report an issue", href: "/report-issue" },
      { label: "Contact", href: "mailto:hello@rainfall.dev" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
      { label: "Refunds", href: "/refunds" },
      { label: "Digital delivery", href: "/delivery" },
      { label: "About", href: "/about" },
    ],
  },
]

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com/rainfall.dev", icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com/company/rainfall-dev", icon: FaLinkedinIn },
  { label: "YouTube", href: "https://youtube.com/@rainfall-dev", icon: FaYoutube },
  // { label: "GitHub", href: "https://github.com/rainfall-dev", icon: FaGithub },
]

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#05070b]">
      {/* <div className="rainfall-grid border-b border-white/[0.06]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-10 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-cyan-200/60">Rainfall</p>
            <h2 className="mt-3 max-w-2xl text-2xl font-semibold text-white sm:text-3xl">
              Turn scattered context into docs, diagrams, and answers your team can trust.
            </h2>
          </div>
          <Link
            href="/signup"
            className="inline-flex h-11 w-fit items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-[#05070b] transition hover:bg-white/90 active:scale-[0.98]"
          >
            Start free
          </Link>
        </div>
      </div> */}

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <RainfallLogoMark size={36} />
            <span>
              <span className="block text-sm font-semibold text-white">Rainfall</span>
              <span className="block text-xs text-white/40">AI documentation and visualization</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/45">
            A product workspace for generating documentation, visualizing systems, and documenting connected apps like Zoho CRM from source-aware context.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noreferrer"
                className="grid size-9 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-white/48 transition hover:border-cyan-200/24 hover:bg-cyan-200/[0.08] hover:text-cyan-50"
              >
                <Icon className="size-4" aria-hidden />
              </Link>
            ))}
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {footerSections.map((section) => (
            <div key={section.title}>
              <p className="text-xs font-semibold uppercase text-white/32">{section.title}</p>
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
          <p>Copyright 2026 Rainfall. Built for technical and operations teams.</p>
          <p>Private by default. Source-aware by design.</p>
        </div>
      </div>
    </footer>
  )
}
