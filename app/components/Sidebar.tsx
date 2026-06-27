"use client"

import React, { useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { UserButton } from "@clerk/nextjs"

import {
  LayoutDashboard,
  FileText,
  FilePlus2,
  Settings,
  Sparkles,
  PanelLeft,
  PlugZap,
  Crown,
} from "lucide-react"
import RequirementInput from "./RequirementInput"
import { useEntitlements } from "@/hooks/use-entitlements"
import { RainfallLogoMark } from "@/app/components/RainfallLogoMark"

const panelLoadingFallback = <div className="h-full animate-pulse bg-[#080a10]" aria-busy="true" />

const DocumentationWorkspace = dynamic(
  () => import("@/workspace/DocumentationWorkspace").then((module) => module.DocumentationWorkspace),
  { ssr: false, loading: () => panelLoadingFallback },
)
const TemplatesPanel = dynamic(
  () => import("@/workspace/TemplatesPanel").then((module) => module.TemplatesPanel),
  { ssr: false, loading: () => panelLoadingFallback },
)
const ConnectAppsPanel = dynamic(
  () => import("@/workspace/ConnectAppsPanel").then((module) => module.ConnectAppsPanel),
  { ssr: false, loading: () => panelLoadingFallback },
)
const SettingsPanel = dynamic(
  () => import("@/workspace/SettingsPanel").then((module) => module.SettingsPanel),
  { ssr: false, loading: () => panelLoadingFallback },
)

const navItems = [
  { id: "chat", label: "Dashboard", mobileLabel: "Home", icon: LayoutDashboard },
  { id: "docs", label: "Generate Docs", mobileLabel: "Docs", icon: FilePlus2 },
  { id: "templates", label: "Templates", mobileLabel: "Templates", icon: FileText },
  { id: "connect-apps", label: "Connect Apps", mobileLabel: "Apps", icon: PlugZap },
  { id: "settings", label: "Settings", mobileLabel: "Settings", icon: Settings },
] as const

type ActiveView = (typeof navItems)[number]["id"]
type WorkspaceTheme = "dark" | "light"

const discoverySteps: Array<{
  id: ActiveView
  title: string
  body: string
}> = [
  {
    id: "chat",
    title: "Ask and visualize",
    body: "Start with a rough idea, process, or source context. Rainfall can answer, map flows, and help shape the next document.",
  },
  {
    id: "docs",
    title: "Generate Docs",
    body: "Add source files, choose a saved template if you have one, then turn notes, CRM context, or repository context into structured documentation.",
  },
  {
    id: "templates",
    title: "Templates",
    body: "Save reusable document structures so repeated docs follow the same format.",
  },
  {
    id: "connect-apps",
    title: "Connect Apps",
    body: "Connect GitHub or Zoho so Rainfall can work from real system context.",
  },
]

const Sidebar = () => {
  const [documentationSource, setDocumentationSource] = useState<string | null>(null)
  const [documentationMarkdown, setDocumentationMarkdown] = useState<string | null>(null)
  const [manualDocumentationGeneration, setManualDocumentationGeneration] = useState(false)
  const [documentationRequestId, setDocumentationRequestId] = useState(0)
  const [activeView, setActiveView] = useState<ActiveView>("chat")
  const [visitedViews, setVisitedViews] = useState<Partial<Record<ActiveView, true>>>({ chat: true })
  const [discoveryOpen, setDiscoveryOpen] = useState(false)
  const [discoveryStepIndex, setDiscoveryStepIndex] = useState(0)
  const [workspaceTheme, setWorkspaceTheme] = useState<WorkspaceTheme>(() => {
    if (typeof window === "undefined") return "dark"

    const savedTheme = window.localStorage.getItem("rainfall-workspace-theme")
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark"
  })
  const { snapshot, isPro, loading, error } = useEntitlements()
  const showUpgrade = Boolean(snapshot && !loading && !error && !isPro)
  const isLight = workspaceTheme === "light"
  const discoveryStep = discoverySteps[discoveryStepIndex]

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get("view") !== "connect-apps") return

    window.setTimeout(() => selectView("connect-apps"), 0)
  }, [])

  function selectView(view: ActiveView) {
    setVisitedViews((current) => (current[view] ? current : { ...current, [view]: true }))
    setActiveView(view)
  }

  function updateWorkspaceTheme(theme: WorkspaceTheme) {
    setWorkspaceTheme(theme)
    window.localStorage.setItem("rainfall-workspace-theme", theme)
  }

  function openDocs(source?: string, markdown?: string, manualGenerationMode = false) {
    setDocumentationSource(source || null)
    setDocumentationMarkdown(markdown || null)
    setManualDocumentationGeneration(manualGenerationMode)
    setDocumentationRequestId((current) => current + 1)
    selectView("docs")
  }

  function startDiscovery() {
    setDiscoveryStepIndex(0)
    setDiscoveryOpen(true)
    selectView(discoverySteps[0].id)
  }

  function moveDiscovery(direction: 1 | -1) {
    const nextIndex = discoveryStepIndex + direction
    if (nextIndex < 0 || nextIndex >= discoverySteps.length) return

    setDiscoveryStepIndex(nextIndex)
    selectView(discoverySteps[nextIndex].id)
  }

  function closeDiscovery() {
    setDiscoveryOpen(false)
  }

  return (
    <div className={`flex h-dvh min-h-0 w-full min-w-0 overflow-hidden ${
      isLight
        ? "bg-[radial-gradient(circle_at_28%_0%,rgba(34,211,238,0.18),transparent_34%),radial-gradient(circle_at_82%_18%,rgba(16,185,129,0.12),transparent_32%),linear-gradient(180deg,#f8fbff_0%,#f4f8fb_54%,#edf6f8_100%)] text-slate-950"
        : "bg-[#070910] text-white"
    }`}>

      {/* Sidebar */}
      <aside className={`hidden w-72 shrink-0 overflow-y-auto border-r p-4 md:flex md:flex-col ${
        isLight
          ? "border-slate-200 bg-white/84 shadow-[10px_0_44px_rgba(15,23,42,0.07)] backdrop-blur-xl"
          : "border-white/10 bg-[#0b0f16]/96 shadow-[12px_0_42px_rgba(0,0,0,0.22)]"
      }`}>

        {/* Top */}
        <div className="shrink-0">

          {/* Logo */}
          <div className={`flex items-center gap-3 rounded-lg px-1 py-2 ${
            isLight ? "text-slate-950" : "text-white"
          }`}>
            <RainfallLogoMark
              size={40}
              priority
              className={isLight ? "border-cyan-200 shadow-sm" : "border-cyan-300/25"}
            />

            <div>
              <h1 className={`text-lg font-bold tracking-tight ${isLight ? "text-slate-950" : "text-white"}`}>
                Rainfall
              </h1>

              <p className={`text-xs ${isLight ? "text-slate-500" : "text-white/38"}`}>
                Product documentation OS
              </p>
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={startDiscovery}
              className={`w-full rounded-lg border px-4 py-2.5 text-sm font-semibold transition-all duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 ${
                isLight
                  ? "border-cyan-200 bg-cyan-50 text-cyan-900 shadow-sm hover:border-cyan-300 hover:bg-cyan-100"
                  : "border-cyan-300/25 bg-cyan-300/10 text-cyan-100 shadow-[0_14px_38px_rgba(34,211,238,0.08)] hover:border-cyan-200/40 hover:bg-cyan-300/15"
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <Sparkles size={18} className="text-cyan-200" />

                <span>
                  Start Discovery
                </span>
              </span>
            </button>
          </div>

          {/* Navigation */}
          <div className="mt-7">
            <p className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] ${
              isLight ? "text-slate-400" : "text-white/24"
            }`}>
              Workspace
            </p>
            <nav className="flex flex-col gap-1">
            {navItems.map(({ id, label, icon: Icon }) => {
              const isDiscoveryTarget = discoveryOpen && discoveryStep?.id === id

              return (
              <button
                key={label}
                type="button"
                onClick={() => selectView(id)}
                className={`group relative flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-all duration-300 ease-out hover:translate-x-0.5 active:translate-x-0 ${
                  isDiscoveryTarget ? "z-[60] ring-2 ring-cyan-200/85 ring-offset-2 ring-offset-[#0b0f16]" : ""
                } ${
                  activeView === id
                    ? isLight
                      ? "border-cyan-200 bg-cyan-50 text-cyan-950 shadow-sm"
                      : "border-white/10 bg-white/[0.08] text-white"
                    : isLight
                      ? "border-transparent text-slate-500 hover:border-slate-200 hover:bg-white hover:text-slate-950"
                      : "border-transparent text-white/42 hover:border-white/8 hover:bg-white/[0.045] hover:text-white"
                }`}
              >
                <span className={`absolute left-0 top-2 h-7 w-0.5 rounded-r-full transition-all duration-300 ease-out ${
                  activeView === id ? "bg-cyan-300 opacity-100" : "bg-transparent opacity-0"
                }`} />
                <Icon size={18} className={activeView === id ? "text-cyan-200" : undefined} />
                <span>{label}</span>
              </button>
              )
            })}
            </nav>
          </div>
        </div>

        <div className="mt-auto shrink-0 pt-5">
          <div
            className={`rounded-lg border p-3 ${
              isLight
                ? "border-slate-200 bg-white text-slate-950 shadow-sm"
                : "border-white/10 bg-white/[0.04] text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`grid size-8 shrink-0 place-items-center rounded-md border ${
                isPro
                  ? isLight ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-200"
                  : isLight ? "border-slate-200 bg-slate-50 text-slate-500" : "border-white/10 bg-white/[0.04] text-white/44"
              }`}>
                <Crown className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-xs font-semibold ${isLight ? "text-slate-950" : "text-white/82"}`}>
                  {isPro ? "Pro workspace" : "Free workspace"}
                </p>
                <p className={`mt-0.5 truncate text-xs ${isLight ? "text-slate-500" : "text-white/42"}`}>
                  {isPro ? "Pro features active" : "Starter workspace"}
                </p>
              </div>
              <div className="shrink-0">
                <UserButton />
              </div>
            </div>

            {showUpgrade && (
              <Link
                href="/membership"
                className={`mt-3 flex h-9 items-center justify-center rounded-md text-xs font-semibold transition-all duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 ${
                  isLight
                    ? "bg-slate-950 text-white hover:bg-slate-800"
                    : "bg-white text-[#080a10] hover:bg-white/90"
                }`}
              >
                Upgrade
              </Link>
            )}
          </div>
          {/* <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
            <p className="text-xs font-semibold text-white/75">Today</p>
            <p className="mt-1 text-xs leading-5 text-zinc-500">
              One shared workspace for diagrams, documentation, templates, and source-aware answers.
            </p>
          </div> */}
        </div>
      </aside>

      {discoveryOpen && discoveryStep && (
        <>
          <button
            type="button"
            aria-label="Close discovery guide"
            className="fixed inset-0 z-40 cursor-default bg-black/58 backdrop-blur-[1px]"
            onClick={closeDiscovery}
          />
          <div
            className={`fixed left-7 top-[18.5rem] z-[70] w-[15.5rem] rounded-lg border p-4 shadow-2xl ${
              isLight
                ? "border-cyan-200 bg-white text-slate-950"
                : "border-cyan-300/24 bg-[#0d1320] text-white"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
                  isLight ? "text-cyan-700" : "text-cyan-200/80"
                }`}>
                  Mode {discoveryStepIndex + 1} of {discoverySteps.length}
                </p>
                <h2 className="mt-2 text-sm font-semibold">{discoveryStep.title}</h2>
              </div>
              <button
                type="button"
                onClick={closeDiscovery}
                className={`grid size-7 shrink-0 place-items-center rounded-md text-lg leading-none transition ${
                  isLight ? "text-slate-400 hover:bg-slate-100 hover:text-slate-900" : "text-white/42 hover:bg-white/8 hover:text-white"
                }`}
                aria-label="Close discovery guide"
              >
                x
              </button>
            </div>
            <p className={`mt-2 text-xs leading-5 ${isLight ? "text-slate-600" : "text-white/58"}`}>
              {discoveryStep.body}
            </p>
            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => moveDiscovery(-1)}
                disabled={discoveryStepIndex === 0}
                className={`h-8 rounded-md px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  isLight ? "bg-slate-100 text-slate-700 hover:bg-slate-200" : "bg-white/7 text-white/70 hover:bg-white/10"
                }`}
              >
                Back
              </button>
              {discoveryStepIndex === discoverySteps.length - 1 ? (
                <button
                  type="button"
                  onClick={closeDiscovery}
                  className={`h-8 rounded-md px-3 text-xs font-semibold transition ${
                    isLight ? "bg-slate-950 text-white hover:bg-slate-800" : "bg-cyan-200 text-slate-950 hover:bg-cyan-100"
                  }`}
                >
                  Finish
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => moveDiscovery(1)}
                  className={`h-8 rounded-md px-3 text-xs font-semibold transition ${
                    isLight ? "bg-slate-950 text-white hover:bg-slate-800" : "bg-cyan-200 text-slate-950 hover:bg-cyan-100"
                  }`}
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* Main Chat Area */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className={`flex h-12 shrink-0 items-center gap-2 border-b px-3 md:hidden ${
          isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#0B0E14]/95"
        }`}>
          <PanelLeft size={18} className="shrink-0 text-cyan-200" />
          <span className="min-w-0 truncate text-sm font-semibold">Rainfall Workspace</span>
          <div className="ml-auto">
            <UserButton />
          </div>
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
          <div className={activeView === "chat" ? "h-full min-w-0" : "hidden h-full min-w-0"}>
            <RequirementInput onOpenDocs={openDocs} theme={workspaceTheme} />
          </div>
          {visitedViews.docs && (
            <div className={activeView === "docs" ? "h-full min-w-0" : "hidden h-full min-w-0"}>
              <DocumentationWorkspace
                key={documentationRequestId}
                initialSource={documentationSource || undefined}
                initialMarkdown={documentationMarkdown || undefined}
                manualGenerationMode={manualDocumentationGeneration}
                onBack={() => selectView("chat")}
                theme={workspaceTheme}
              />
            </div>
          )}
          {visitedViews.templates && (
            <div className={activeView === "templates" ? "h-full min-w-0" : "hidden h-full min-w-0"}>
              <TemplatesPanel theme={workspaceTheme} />
            </div>
          )}
          {visitedViews["connect-apps"] && (
            <div className={activeView === "connect-apps" ? "h-full min-w-0" : "hidden h-full min-w-0"}>
              <ConnectAppsPanel theme={workspaceTheme} onOpenDocs={openDocs} />
            </div>
          )}
          {visitedViews.settings && (
            <div className={activeView === "settings" ? "h-full min-w-0" : "hidden h-full min-w-0"}>
              <SettingsPanel theme={workspaceTheme} onThemeChange={updateWorkspaceTheme} />
            </div>
          )}
        </div>
        <nav className={`relative z-50 grid shrink-0 grid-cols-5 gap-0.5 border-t px-1 py-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden ${
          isLight ? "border-slate-200 bg-white/95" : "border-white/10 bg-[#0B0E14]/95"
        }`}>
          {navItems.map(({ id, mobileLabel, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => selectView(id)}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-md px-0.5 py-1.5 text-[10px] font-medium transition-all duration-300 ease-out active:scale-[0.98] min-[390px]:px-1 min-[390px]:py-2 ${
                activeView === id
                  ? isLight
                    ? "bg-cyan-50 text-cyan-900"
                    : "bg-cyan-300/12 text-cyan-100"
                  : isLight
                    ? "text-slate-500 hover:bg-slate-100 hover:text-slate-950"
                    : "text-white/45 hover:bg-white/[0.06] hover:text-white"
              }`}
              aria-label={mobileLabel}
            >
              <Icon className="size-4 shrink-0" />
              <span className="hidden w-full truncate min-[340px]:block">{mobileLabel}</span>
            </button>
          ))}
        </nav>
      </main>

    </div>
  )
}

export default Sidebar
