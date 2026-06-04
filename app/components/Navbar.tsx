"use client"

import React from "react"
import Link from "next/link"
import { LogIn, Sparkles } from "lucide-react"

import {
  UserButton,
  useUser,
} from "@clerk/nextjs"
import { useEntitlements } from "@/hooks/use-entitlements"

const Navbar = () => {
  const { isLoaded, isSignedIn } = useUser()
  const { snapshot, isPro, loading, error } = useEntitlements({ enabled: Boolean(isLoaded && isSignedIn) })
  const showUpgrade = Boolean(isSignedIn && snapshot && !loading && !error && !isPro)

  return (
    <header className="h-16 border-b border-white/10 bg-[#080A10]/85 backdrop-blur-xl px-4 sm:px-8 flex items-center justify-between sticky top-0 z-50">

      {/* Logo */}
      <Link href="/" className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg border border-cyan-300/25 bg-cyan-300/10 text-sm font-bold text-cyan-200 shadow-[0_0_28px_rgba(34,211,238,0.12)]">
          R
        </span>
        <span>
          <span className="block text-base font-semibold tracking-tight text-white">
            Rainfall
          </span>
          <span className="hidden text-[11px] font-medium text-white/38 sm:block">
            Engineering mentor
          </span>
        </span>
      </Link>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {!isSignedIn && (
          <nav className="hidden items-center gap-1 md:flex">
            <Link href="/#features" className="rounded-md px-3 py-2 text-sm font-medium text-white/58 transition hover:bg-white/7 hover:text-white">
              Features
            </Link>
            <Link href="/membership" className="rounded-md px-3 py-2 text-sm font-medium text-white/58 transition hover:bg-white/7 hover:text-white">
              Membership
            </Link>
          </nav>
        )}

        {!isSignedIn ? (
          <Link href="/login" className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-zinc-200">
              <LogIn size={18} />
              Login
          </Link>
        ) : (
          <>
            {showUpgrade && (
              <Link href="/membership" className="hidden items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/8 px-3 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-300/12 lg:flex">
                <Sparkles size={16} />
                Upgrade membership
              </Link>
            )}
            {/* <Link href="/dashboard" className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white/72 transition hover:bg-white/10 hover:text-white sm:flex">
              <LayoutDashboard size={16} />
              Dashboard
            </Link> */}
            <UserButton />
          </>
        )}

      </div>
    </header>
  )
}

export default Navbar
