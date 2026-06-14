"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import Link from "next/link"
import { CheckCircle2, CreditCard, Loader2, Moon, ReceiptText, Settings, ShieldCheck, Sun, Zap, type LucideIcon } from "lucide-react"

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
        const isJson = response.headers.get("content-type")?.includes("application/json")
        const data = isJson ? await response.json() : null

        if (!response.ok) throw new Error(data?.error || "Could not load account")
        if (!data) throw new Error("Could not load account")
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
    <div className={`h-full overflow-y-auto p-4 sm:p-6 ${
      isLight
        ? "bg-[radial-gradient(circle_at_18%_0%,rgba(34,211,238,0.18),transparent_34%),radial-gradient(circle_at_86%_18%,rgba(16,185,129,0.12),transparent_30%),linear-gradient(135deg,#f8fbff_0%,#f4f8fb_52%,#edf6f8_100%)]"
        : "bg-[#080a10]"
    }`}>
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className={`grid size-9 shrink-0 place-items-center rounded-lg border ${
              isLight ? "border-cyan-200 bg-white/80 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-200"
            }`}>
              <Settings className="size-4" />
            </div>
            <div>
              <h2 className={`text-lg font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>Settings</h2>
              <p className={`mt-0.5 text-xs ${isLight ? "text-slate-500" : "text-white/40"}`}>
                Plan, usage, billing, access, and appearance.
              </p>
            </div>
          </div>

          <div className={`grid w-full grid-cols-2 rounded-lg border p-1 sm:w-auto ${
            isLight ? "border-slate-200 bg-white/74" : "border-white/10 bg-white/[0.04]"
          }`}>
            <button
              type="button"
              onClick={() => onThemeChange("dark")}
              className={`inline-flex h-8 items-center justify-center gap-2 rounded-md px-3 text-xs font-semibold transition-all duration-300 ease-out ${
                !isLight
                  ? "bg-cyan-300/15 text-cyan-100"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-950"
              }`}
            >
              <Moon className="size-3.5" />
              Dark
            </button>
            <button
              type="button"
              onClick={() => onThemeChange("light")}
              className={`inline-flex h-8 items-center justify-center gap-2 rounded-md px-3 text-xs font-semibold transition-all duration-300 ease-out ${
                isLight
                  ? "bg-cyan-50 text-cyan-900"
                  : "text-white/50 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <Sun className="size-3.5" />
              Light
            </button>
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
          <div className="mt-5 grid gap-4">
            <div className="grid gap-3 lg:grid-cols-3">
              <SummaryCard
                icon={ShieldCheck}
                label="Plan"
                value={account.plan.name}
                detail={account.billing.subscription ? `${formatStatus(account.billing.subscription.status)} - ${formatInterval(account.billing.subscription.billingInterval)}` : "Free workspace"}
                // actionHref="/membership#plans"
                // actionLabel="Manage"
                isLight={isLight}
              />
              <SummaryCard
                icon={Zap}
                label="Generation"
                value={`${tokenPercent}% used`}
                detail={`${account.tokenUsage.remaining.toLocaleString()} remaining`}
                accent={account.tokenUsage.exhausted ? "rose" : "cyan"}
                isLight={isLight}
              >
                <div className={`mt-3 h-1.5 overflow-hidden rounded-full ${isLight ? "bg-slate-100" : "bg-white/10"}`}>
                  <div className="h-full rounded-full bg-cyan-300" style={{ width: `${tokenPercent}%` }} />
                </div>
              </SummaryCard>
              <SummaryCard
                icon={CreditCard}
                label="Billing"
                value={account.billing.subscription ? "Active" : "No paid plan"}
                detail={account.billing.subscription?.nextBillingAt ? `Next ${formatDate(account.billing.subscription.nextBillingAt)}` : "No billing scheduled"}
                isLight={isLight}
              />
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-1">
                <section className={panelClass(isLight)}>
                  <SectionTitle icon={CreditCard} title="Payment status" isLight={isLight} />
                {account.billing.subscription ? (
                  <div className="mt-3 space-y-2.5 text-sm">
                    <InfoRow label="Status" value={formatStatus(account.billing.subscription.status)} isLight={isLight} />
                    <InfoRow label="Provider" value={formatStatus(account.billing.subscription.provider)} isLight={isLight} />
                    <InfoRow label="Current period" value={`${formatDate(account.billing.subscription.currentPeriodStart)} - ${formatDate(account.billing.subscription.currentPeriodEnd)}`} isLight={isLight} />
                    <InfoRow label="Next billing" value={account.billing.subscription.nextBillingAt ? formatDate(account.billing.subscription.nextBillingAt) : "Not scheduled"} isLight={isLight} />
                  </div>
                ) : (
                  <EmptyMini
                    title="No paid subscription"
                    body="This workspace is currently on the free plan."
                    isLight={isLight}
                  />
                )}
              </section>

                <section className={panelClass(isLight)}>
                  <SectionTitle icon={ReceiptText} title="Recent payments" isLight={isLight} />
                {account.billing.payments.length ? (
                  <div className="mt-3 space-y-2">
                    {account.billing.payments.map((payment) => (
                      <div key={payment.id} className={`rounded-lg border px-3 py-2.5 ${isLight ? "border-slate-200 bg-slate-50/80" : "border-white/10 bg-black/16"}`}>
                        <div className="flex items-center justify-between gap-3">
                          <span className={`inline-flex items-center gap-2 text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/80"}`}>
                            <ReceiptText className="size-4" />
                            {formatMoney(payment.amount, payment.currency)}
                          </span>
                          <span className={`rounded-full border px-2 py-1 text-[11px] font-semibold ${paymentStatusClass(payment.status)}`}>
                            {formatStatus(payment.status)}
                          </span>
                        </div>
                        <p className={`mt-2 text-xs ${isLight ? "text-slate-500" : "text-white/38"}`}>
                          {formatDate(payment.createdAt)} - {payment.signatureVerified ? "Verified" : "Verification pending"}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyMini
                    title="No payment history"
                    body="Successful or failed checkout attempts will appear here."
                    isLight={isLight}
                  />
                )}
              </section>
              </div>

              <section className={panelClass(isLight)}>
                <SectionTitle icon={CheckCircle2} title="Feature access" isLight={isLight} />
              <div className="mt-3 grid gap-2">
                {Object.entries(featureLabels).map(([key, label]) => {
                  const enabled = Boolean(account.features[key]?.enabled)
                  return (
                    <div key={key} className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${
                      enabled
                        ? isLight ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-100"
                        : isLight ? "border-slate-200 bg-slate-50 text-slate-500" : "border-white/10 bg-black/20 text-white/40"
                    }`}>
                      <span>{label}</span>
                      <CheckCircle2 className="size-4 shrink-0" />
                    </div>
                  )
                })}
              </div>
            </section>
            </div>
          </div>
        ) : null}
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

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
  actionHref,
  actionLabel,
  accent = "cyan",
  children,
  isLight,
}: {
  icon: LucideIcon
  label: string
  value: string
  detail: string
  actionHref?: string
  actionLabel?: string
  accent?: "cyan" | "rose"
  children?: ReactNode
  isLight: boolean
}) {
  const iconTone =
    accent === "rose"
      ? isLight ? "border-rose-200 bg-rose-50 text-rose-700" : "border-rose-300/20 bg-rose-300/[0.08] text-rose-200"
      : isLight ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-200"

  return (
    <section className={panelClass(isLight, "p-4")}>
      <div className="flex items-start gap-3">
        <div className={`grid size-9 shrink-0 place-items-center rounded-lg border ${iconTone}`}>
          <Icon className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${isLight ? "text-slate-500" : "text-white/30"}`}>
            {label}
          </p>
          <div className="mt-1 flex min-w-0 items-center justify-between gap-3">
            <h3 className={`truncate text-base font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>{value}</h3>
            {actionHref && actionLabel && (
              <Link
                href={actionHref}
                className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-all duration-300 ease-out ${
                  isLight ? "bg-slate-950 text-white hover:bg-slate-800" : "bg-white text-[#080a10] hover:bg-white/90"
                }`}
              >
                {actionLabel}
              </Link>
            )}
          </div>
          <p className={`mt-1 truncate text-xs ${isLight ? "text-slate-500" : "text-white/42"}`}>{detail}</p>
          {children}
        </div>
      </div>
    </section>
  )
}

function SectionTitle({ icon: Icon, title, isLight }: { icon: LucideIcon; title: string; isLight: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className={`size-4 ${isLight ? "text-cyan-700" : "text-cyan-200"}`} />
      <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${isLight ? "text-slate-500" : "text-white/30"}`}>
        {title}
      </p>
    </div>
  )
}

function panelClass(isLight: boolean, padding = "p-4") {
  return `rounded-lg border ${padding} ${isLight ? "border-slate-200 bg-white/82 shadow-sm" : "border-white/10 bg-white/[0.04]"}`
}

function EmptyMini({ title, body, isLight }: { title: string; body: string; isLight: boolean }) {
  return (
    <div className={`mt-4 rounded-lg border border-dashed px-4 py-5 ${
      isLight ? "border-slate-200 bg-slate-50/75" : "border-white/10 bg-black/16"
    }`}>
      <p className={`text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/78"}`}>{title}</p>
      <p className={`mt-1 text-sm leading-6 ${isLight ? "text-slate-500" : "text-white/42"}`}>{body}</p>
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

function paymentStatusClass(status: string) {
  if (status === "captured") return "border-emerald-300/20 text-emerald-300"
  if (status === "failed") return "border-rose-300/20 text-rose-300"
  if (status === "refunded" || status === "partially_refunded") {
    return "border-cyan-300/20 text-cyan-200"
  }

  return "border-white/10 text-white/40"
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
