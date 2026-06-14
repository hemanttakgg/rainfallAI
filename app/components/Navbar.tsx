"use client"

import React, { useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight, LayoutDashboard, LogIn, Menu, Sparkles, UserRound, X } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

import {
  UserButton,
  useUser,
} from "@clerk/nextjs"
import { useEntitlements } from "@/hooks/use-entitlements"
import { RainfallLogoMark } from "@/app/components/RainfallLogoMark"

const navLinks = [
  { label: "Features", href: "/features" },
  { label: "Membership", href: "/membership" },
  { label: "Security", href: "/security" },
  { label: "About", href: "/about" },
]

const Navbar = () => {
  const { isLoaded, isSignedIn } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const isWorkspaceRoute = pathname?.startsWith("/dashboard") ||  pathname?.startsWith("/login") ||
  pathname?.startsWith("/signup")
  const { snapshot, isPro, loading, error } = useEntitlements({ enabled: Boolean(isLoaded && isSignedIn && !isWorkspaceRoute) })
  const showUpgrade = Boolean(isSignedIn && snapshot && !loading && !error && !isPro)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoSpinning, setLogoSpinning] = useState(false)
  const logoSpinTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const logoNavigateTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  if (isWorkspaceRoute) return null

  const spinLogo = () => {
    if (logoSpinTimeout.current) {
      clearTimeout(logoSpinTimeout.current)
    }

    setLogoSpinning(false)
    requestAnimationFrame(() => {
      setLogoSpinning(true)
      logoSpinTimeout.current = setTimeout(() => setLogoSpinning(false), 420)
    })
  }

  const handleLogoClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }

    event.preventDefault()
    spinLogo()

    if (pathname !== "/") {
      if (logoNavigateTimeout.current) {
        clearTimeout(logoNavigateTimeout.current)
      }

      logoNavigateTimeout.current = setTimeout(() => router.push("/"), 260)
    }
  }

  return (
    <header className="sticky top-0 z-50 px-3 py-2 backdrop-blur-xl sm:px-6 sm:py-2.5">
      <div className="relative isolate mx-auto flex min-h-[3.25rem] w-full max-w-[84rem] items-center justify-between gap-3 overflow-hidden rounded-lg border border-white/[0.14] bg-[linear-gradient(112deg,rgba(255,255,255,0.13)_0%,rgba(125,211,252,0.075)_28%,rgba(255,255,255,0.045)_56%,rgba(15,23,42,0.14)_100%)] px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.30),inset_0_-1px_0_rgba(125,211,252,0.08),0_12px_34px_rgba(0,0,0,0.16),0_0_30px_rgba(14,165,233,0.055)] backdrop-blur-3xl">
        <span aria-hidden className="pointer-events-none absolute inset-x-3 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.72),rgba(125,211,252,0.42),transparent)]" />
        <span aria-hidden className="pointer-events-none absolute -left-20 top-0 h-24 w-72 rotate-[-18deg] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.13),transparent)] blur-sm" />
        <span aria-hidden className="pointer-events-none absolute right-10 top-1/2 h-16 w-44 -translate-y-1/2 rounded-full bg-sky-300/[0.06] blur-2xl" />

        <Link href="/" onMouseDown={spinLogo} onClick={handleLogoClick} className="rainfall-logo-link group relative z-10 flex min-w-0 items-center gap-3">
          <span aria-hidden className="absolute -left-2 size-10 rounded-full bg-sky-400/10 blur-xl transition group-hover:bg-sky-300/16" />
          <RainfallLogoMark size={36} priority className={`relative ${logoSpinning ? "rainfall-logo-spin" : ""}`} />
          <span className="relative min-w-0">
            <span className="block text-base font-semibold text-white">
              Rainfall
            </span>
            <span className="hidden text-[11px] font-medium leading-4 text-white/44 sm:block">
              Docs, diagrams, connected context
            </span>
          </span>
        </Link>

        <nav className="relative z-10 hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`group relative px-1 py-4 text-sm font-semibold transition ${
                pathname === link.href
                  ? "text-white"
                  : "text-white/48 hover:text-white/82"
              }`}
            >
              {link.label}

              <div className="pointer-events-none absolute inset-x-0 bottom-1 flex justify-center">
                {pathname === link.href && (
                  <div className="absolute h-5 w-20 rounded-full bg-sky-400/24 blur-xl" />
                )}

                <span
                  className={`h-px rounded-full transition-all duration-300 ${
                    pathname === link.href
                      ? "w-14 bg-sky-300 shadow-[0_0_10px_rgba(56,189,248,.75),0_0_20px_rgba(56,189,248,.32)]"
                      : "w-0 bg-sky-400/70 group-hover:w-8"
                  }`}
                />
              </div>
            </Link>
          ))}
        </nav>

        <div className="relative z-10 flex items-center gap-2">
          {!isSignedIn ? (
            <>
              <Link href="/login" className="hidden h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-white/55 transition hover:bg-white/[0.05] hover:text-white sm:flex">
                <UserRound size={18} strokeWidth={1.8} />
                Log in
              </Link>
              <span className="mx-0.5 hidden h-7 w-px bg-white/10 sm:block" aria-hidden />
              <Link href="/signup" className="hidden h-10 items-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] px-4 text-sm font-semibold text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_34px_rgba(14,165,233,0.10)] transition hover:border-cyan-100/36 hover:bg-cyan-200/[0.12] active:scale-[0.98] sm:flex">
                Start free
                <ArrowRight size={18} />
              </Link>
            </>
          ) : (
            <>
              {showUpgrade && (
                <Link href="/membership" className="hidden h-9 items-center gap-2 rounded-lg border border-sky-300/20 bg-sky-300/[0.08] px-3 text-sm font-medium text-sky-100 transition hover:bg-sky-300/[0.12] lg:flex">
                  <Sparkles size={16} />
                  Upgrade
                </Link>
              )}
              <UserButton>
                <UserButton.MenuItems>
                  <UserButton.Link
                    label="Dashboard"
                    labelIcon={<LayoutDashboard className="size-4" />}
                    href="/dashboard"
                  />
                  <UserButton.Action label="manageAccount" />
                  <UserButton.Action label="signOut" />
                </UserButton.MenuItems>
              </UserButton>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="grid size-10 place-items-center rounded-lg border border-white/[0.10] bg-white/[0.045] text-white/70 transition hover:bg-white/[0.07] hover:text-white lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mx-auto max-w-7xl pb-1 pt-3 lg:hidden">
          <div className="border-t border-white/[0.06] pt-3">
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-3 text-sm font-medium transition ${
                    pathname === link.href ? "bg-white/[0.06] text-white" : "text-white/55 hover:bg-white/[0.045] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="mt-3 grid gap-2">
              {!isSignedIn ? (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.035] text-sm font-medium text-white/70">
                    <LogIn className="size-4" />
                    Log in
                  </Link>
                  <Link href="/signup" onClick={() => setMobileOpen(false)} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] text-sm font-semibold text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_34px_rgba(14,165,233,0.10)]">
                    Start free
                    <ArrowRight className="size-4" />
                  </Link>
                </>
              ) : (
                <>
                  {showUpgrade && (
                    <Link href="/membership" onClick={() => setMobileOpen(false)} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-sky-300/20 bg-sky-300/[0.08] text-sm font-semibold text-sky-100">
                      <Sparkles className="size-4" />
                      Upgrade membership
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
