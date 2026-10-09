import Link from "next/link"
import { FaInstagram, FaLinkedinIn } from "react-icons/fa6"
// import { FaYoutube } from "react-icons/fa6"

import { RainfallLogoMark } from "@/app/components/RainfallLogoMark"

const footerSections = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "Membership", href: "/membership" },
      { label: "Security", href: "/security" },
      { label: "Guides", href: "/guides" },
      { label: "Blog", href: "/blog" },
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
      { label: "Contact", href: "mailto:support@rainfallai.in" },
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
  { label: "Instagram", href: "https://instagram.com/rainfall_ai", icon: FaInstagram },
  // { label: "LinkedIn", href: "https://linkedin.com/company/rainfall-dev", icon: FaLinkedinIn },
  // { label: "YouTube", href: "https://youtube.com/@rainfall-dev", icon: FaYoutube },
  // { label: "GitHub", href: "https://github.com/rainfall-dev", icon: FaGithub },
]

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#05070b]">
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
            A product workspace for generating documentation and visualizing systems from GitHub source, pull requests, Zoho CRM metadata, files, and templates.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-xs text-white/45">
            <span className="size-1.5 rounded-full bg-cyan-300/70" aria-hidden />
            Founded by Hemant Tak
          </div>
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
