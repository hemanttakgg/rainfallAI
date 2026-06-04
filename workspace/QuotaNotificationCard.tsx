"use client"

import { AnimatePresence, motion } from "framer-motion"
import { ArrowUpRight, Sparkles, X } from "lucide-react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type QuotaNotificationCardProps = {
  open: boolean
  resetsAt?: string | null
  onDismiss: () => void
}

export function QuotaNotificationCard({ open, resetsAt, onDismiss }: QuotaNotificationCardProps) {
  const resetLabel = formatResetDate(resetsAt)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="fixed bottom-5 right-5 z-50 w-[min(calc(100vw-2rem),420px)] overflow-hidden rounded-2xl border border-white/12 bg-[#0b0f17]/88 p-4 text-white shadow-2xl shadow-black/45 backdrop-blur-2xl"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgba(103,232,249,0.14),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.08),transparent_50%)]" />
          <div className="relative flex gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-cyan-200/20 bg-cyan-200/10">
              <Sparkles className="size-5 text-cyan-100" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-white">You&apos;re out of AI generation credits</h2>
                  <p className="mt-1 text-sm leading-6 text-white/58">
                    Your generation limit resets {resetLabel}. Upgrade to Pro to continue generating documentation immediately.
                  </p>
                </div>
                <Button type="button" variant="ghost" size="icon" title="Dismiss" onClick={onDismiss}>
                  <X className="size-4" />
                </Button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/membership" className={cn(buttonVariants({ size: "sm" }), "gap-2")}>
                  Upgrade
                  <ArrowUpRight className="size-3.5" />
                </Link>
                <Button type="button" variant="secondary" size="sm" onClick={onDismiss}>
                  Dismiss
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function formatResetDate(value?: string | null) {
  if (!value) return "soon"

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}
