"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2, Moon, ReceiptText, Settings, Sun, Zap } from "lucide-react"

type WorkspaceTheme = "dark" | "light"

type AccountOverview = {
  plan: {
    code: string
    name: string
  }
  features: Record<string, { enabled: boolean }>
  tokenUsage: {
    used: number
    limit: number
    remaining: number
    resetsAt: string
    exhausted: boolean
  }
  billing: {
    subscription: {
      status: string
      billingInterval: string
      provider: string
      currentPeriodStart: string
      currentPeriodEnd: string
      nextBillingAt: string | null
      cancelAtPeriodEnd: boolean
    } | null
    payments: Array<{
      id: string
      provider: string
      status: string
      amount: number
      currency: string
      method: string | null
      signatureVerified: boolean
      invoiceNumber: string | null
      createdAt: string
    }>
  }
}

type SettingsPanelProps = {
  theme: WorkspaceTheme
  onThemeChange: (theme: WorkspaceTheme) => void
}

const featureLabels: Record<string, string> = {
  ai_generation: "AI generation",
  template_upload: "Template uploads",
  zoho_crm: "Connected apps",
}

export function SettingsPanel({ theme, onThemeChange }: SettingsPanelProps) {
  const [account, setAccount] = useState<AccountOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isLight = theme === "light"

  useEffect(() => {
    let active = true

    async function loadAccount() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch("/api/me/account", { cache: "no-store" })
        const data = await response.json()

        if (!response.ok) throw new Error(data.error || "Could not load account")
        if (active) setAccount(data as AccountOverview)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load account")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadAccount()

    return () => {
      active = false
    }
  }, [])

  const tokenPercent = useMemo(() => {
    if (!account?.tokenUsage.limit) return 0
    return Math.min(100, Math.round((account.tokenUsage.used / account.tokenUsage.limit) * 100))
  }, [account])

  return (
    <div className={`h-full overflow-y-auto p-6 ${isLight ? "bg-[#f4f8fb]" : "bg-[#080a10]"}`}>
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex items-start gap-3">
          <Settings className={`mt-0.5 size-5 ${isLight ? "text-cyan-700" : "text-cyan-200"}`} />
          <div>
            <h2 className={`text-base font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>Workspace Settings</h2>
            <p className={`mt-1 text-sm ${isLight ? "text-slate-500" : "text-white/45"}`}>
              Manage appearance, usage, membership, and payment status.
            </p>
          </div>
        </div>

        {loading ? (
          <div className={`mt-6 flex items-center gap-2 rounded-lg border p-4 text-sm ${
            isLight ? "border-slate-200 bg-white text-slate-500" : "border-white/10 bg-white/[0.03] text-white/50"
          }`}>
            <Loader2 className="size-4 animate-spin" />
            Loading account details
          </div>
        ) : error ? (
          <div className={`mt-6 rounded-lg border p-4 text-sm ${
            isLight ? "border-rose-200 bg-rose-50 text-rose-700" : "border-rose-300/20 bg-rose-300/[0.08] text-rose-100"
          }`}>
            {error}
          </div>
        ) : account ? (
          <div className="mt-6 grid gap-4">
            <section className={`rounded-lg border p-5 ${isLight ? "border-slate-200 bg-white shadow-sm" : "border-white/10 bg-white/[0.03]"}`}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/30"}`}>Membership</p>
                  <h3 className={`mt-2 text-2xl font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>{account.plan.name}</h3>
                  <p className={`mt-1 text-sm ${isLight ? "text-slate-500" : "text-white/45"}`}>
                    {account.billing.subscription
                      ? `${formatStatus(account.billing.subscription.status)} subscription, billed ${formatInterval(account.billing.subscription.billingInterval)}`
                      : "Free workspace"}
                  </p>
                </div>
                <Link
                  href="/membership#plans"
                  className={`inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition ${
                    isLight ? "bg-slate-950 text-white hover:bg-slate-800" : "bg-white text-[#080a10] hover:bg-white/90"
                  }`}
                >
                  Manage plan
                </Link>
              </div>
            </section>

            <section className={`rounded-lg border p-5 ${isLight ? "border-slate-200 bg-white shadow-sm" : "border-white/10 bg-white/[0.03]"}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/30"}`}>AI token usage</p>
                  <h3 className={`mt-2 text-xl font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>
                    {account.tokenUsage.remaining.toLocaleString()} remaining
                  </h3>
                  <p className={`mt-1 text-sm ${isLight ? "text-slate-500" : "text-white/45"}`}>
                    {account.tokenUsage.used.toLocaleString()} of {account.tokenUsage.limit.toLocaleString()} used. Resets {formatDate(account.tokenUsage.resetsAt)}.
                  </p>
                </div>
                <Zap className={`size-5 ${account.tokenUsage.exhausted ? "text-rose-300" : "text-cyan-300"}`} />
              </div>
              <div className={`mt-4 h-2 overflow-hidden rounded-full ${isLight ? "bg-slate-100" : "bg-white/10"}`}>
                <div className="h-full rounded-full bg-cyan-300" style={{ width: `${tokenPercent}%` }} />
              </div>
            </section>

            <div className="grid gap-4 lg:grid-cols-2">
              <section className={`rounded-lg border p-5 ${isLight ? "border-slate-200 bg-white shadow-sm" : "border-white/10 bg-white/[0.03]"}`}>
                <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/30"}`}>Payment status</p>
                {account.billing.subscription ? (
                  <div className="mt-4 space-y-3 text-sm">
                    <InfoRow label="Status" value={formatStatus(account.billing.subscription.status)} isLight={isLight} />
                    <InfoRow label="Provider" value={formatStatus(account.billing.subscription.provider)} isLight={isLight} />
                    <InfoRow label="Current period" value={`${formatDate(account.billing.subscription.currentPeriodStart)} - ${formatDate(account.billing.subscription.currentPeriodEnd)}`} isLight={isLight} />
                    <InfoRow label="Next billing" value={account.billing.subscription.nextBillingAt ? formatDate(account.billing.subscription.nextBillingAt) : "Not scheduled"} isLight={isLight} />
                  </div>
                ) : (
                  <p className={`mt-4 text-sm leading-6 ${isLight ? "text-slate-500" : "text-white/45"}`}>
                    No paid subscription is active on this account.
                  </p>
                )}
              </section>

              <section className={`rounded-lg border p-5 ${isLight ? "border-slate-200 bg-white shadow-sm" : "border-white/10 bg-white/[0.03]"}`}>
                <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/30"}`}>Recent payments</p>
                {account.billing.payments.length ? (
                  <div className="mt-4 space-y-3">
                    {account.billing.payments.map((payment) => (
                      <div key={payment.id} className={`rounded-lg border p-3 ${isLight ? "border-slate-200 bg-slate-50" : "border-white/10 bg-black/20"}`}>
                        <div className="flex items-center justify-between gap-3">
                          <span className={`inline-flex items-center gap-2 text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/80"}`}>
                            <ReceiptText className="size-4" />
                            {formatMoney(payment.amount, payment.currency)}
                          </span>
                          <span className={`rounded-full border px-2 py-1 text-[11px] font-semibold ${payment.status === "captured" ? "border-emerald-300/20 text-emerald-300" : "border-amber-300/20 text-amber-300"}`}>
                            {formatStatus(payment.status)}
                          </span>
                        </div>
                        <p className={`mt-2 text-xs ${isLight ? "text-slate-500" : "text-white/38"}`}>
                          {formatDate(payment.createdAt)} · {payment.signatureVerified ? "Verified" : "Verification pending"}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`mt-4 text-sm leading-6 ${isLight ? "text-slate-500" : "text-white/45"}`}>
                    No payments have been recorded for this account yet.
                  </p>
                )}
              </section>
            </div>

            <section className={`rounded-lg border p-5 ${isLight ? "border-slate-200 bg-white shadow-sm" : "border-white/10 bg-white/[0.03]"}`}>
              <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/30"}`}>Feature access</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(featureLabels).map(([key, label]) => {
                  const enabled = Boolean(account.features[key]?.enabled)
                  return (
                    <div key={key} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                      enabled
                        ? isLight ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-100"
                        : isLight ? "border-slate-200 bg-slate-50 text-slate-500" : "border-white/10 bg-black/20 text-white/40"
                    }`}>
                      <CheckCircle2 className="size-4" />
                      {label}
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        ) : null}

        <section className={`mt-4 rounded-lg border p-5 ${isLight ? "border-slate-200 bg-white shadow-sm" : "border-white/10 bg-white/[0.03]"}`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className={`text-sm font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>Appearance</p>
              <p className={`mt-1 text-xs leading-5 ${isLight ? "text-slate-500" : "text-white/45"}`}>
                Switch between the focused dark workspace and a brighter light workspace.
              </p>
            </div>

            <div className={`grid grid-cols-2 rounded-lg border p-1 ${
              isLight ? "border-slate-200 bg-white" : "border-white/10 bg-white/[0.04]"
            }`}>
              <button
                type="button"
                onClick={() => onThemeChange("dark")}
                className={`inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition ${
                  !isLight
                    ? "bg-cyan-300/15 text-cyan-100"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                <Moon className="size-4" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => onThemeChange("light")}
                className={`inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition ${
                  isLight
                    ? "bg-cyan-50 text-cyan-900"
                    : "text-white/50 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Sun className="size-4" />
                Light
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function InfoRow({ label, value, isLight }: { label: string; value: string; isLight: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={isLight ? "text-slate-500" : "text-white/42"}>{label}</span>
      <span className={`text-right font-medium ${isLight ? "text-slate-900" : "text-white/78"}`}>{value}</span>
    </div>
  )
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatMoney(amount: number, currency: string) {
  if (amount === 0) return "Complimentary"

  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount / 100)
}

function formatInterval(value: string) {
  if (value === "month") return "monthly"
  if (value === "year") return "yearly"
  return value
}

function formatStatus(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}
