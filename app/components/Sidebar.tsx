"use client"

import React, { useState } from "react"
import Link from "next/link"

import {
  LayoutDashboard,
  FileText,
  FilePlus2,
  Settings,
  Sparkles,
  PanelLeft,
  Moon,
  Sun,
} from "lucide-react"
import RequirementInput from "./RequirementInput"
import { DocumentationWorkspace } from "@/workspace/DocumentationWorkspace"
import { TemplatesPanel } from "@/workspace/TemplatesPanel"
import { useEntitlements } from "@/hooks/use-entitlements"

const navItems = [
  { id: "chat", label: "Dashboard", icon: LayoutDashboard },
  { id: "docs", label: "Generate Docs", icon: FilePlus2 },
  { id: "templates", label: "Templates", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
] as const

type ActiveView = (typeof navItems)[number]["id"]
type WorkspaceTheme = "dark" | "light"

const Sidebar = () => {
  const [documentationSource, setDocumentationSource] = useState<string | null>(null)
  const [activeView, setActiveView] = useState<ActiveView>("chat")
  const [workspaceTheme, setWorkspaceTheme] = useState<WorkspaceTheme>(() => {
    if (typeof window === "undefined") return "dark"

    const savedTheme = window.localStorage.getItem("rainfall-workspace-theme")
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark"
  })
  const { snapshot, isPro, loading, error } = useEntitlements()
  const showUpgrade = Boolean(snapshot && !loading && !error && !isPro)
  const isLight = workspaceTheme === "light"

  function updateWorkspaceTheme(theme: WorkspaceTheme) {
    setWorkspaceTheme(theme)
    window.localStorage.setItem("rainfall-workspace-theme", theme)
  }

  function openDocs(source?: string) {
    setDocumentationSource(source || null)
    setActiveView("docs")
  }

  return (
    <div className={`flex h-[calc(100vh-4rem)] min-h-0 ${
      isLight
        ? "bg-[radial-gradient(circle_at_28%_0%,rgba(34,211,238,0.18),transparent_34%),radial-gradient(circle_at_82%_18%,rgba(16,185,129,0.12),transparent_32%),linear-gradient(180deg,#f8fbff_0%,#f4f8fb_54%,#edf6f8_100%)] text-slate-950"
        : "bg-[#070910] text-white"
    }`}>

      {/* Sidebar */}
      <aside className={`hidden w-72 shrink-0 border-r p-4 md:flex md:flex-col md:justify-between ${
        isLight ? "border-slate-200 bg-white/78 shadow-[10px_0_40px_rgba(15,23,42,0.06)] backdrop-blur-xl" : "border-white/10 bg-[#0B0E14]"
      }`}>

        {/* Top */}
        <div>

          {/* Logo */}
          <div className={`flex items-center gap-3 rounded-xl border px-3 py-4 ${
            isLight ? "border-slate-200 bg-slate-50" : "border-white/8 bg-white/[0.03]"
          }`}>
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg border text-lg font-bold ${
              isLight
                ? "border-cyan-200 bg-cyan-50 text-cyan-700"
                : "border-cyan-300/25 bg-cyan-300/10 text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.12)]"
            }`}>
              R
            </div>

            <div>
              <h1 className={`text-lg font-bold tracking-tight ${isLight ? "text-slate-950" : "text-white"}`}>
                Rainfall
              </h1>

              <p className={`text-xs ${isLight ? "text-slate-500" : "text-zinc-500"}`}>
                AI engineering workspace
              </p>
            </div>
          </div>

          {/* Start Discovery */}
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setActiveView("chat")}
              className={`w-full rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                isLight
                  ? "border-cyan-200 bg-cyan-50 text-cyan-800 hover:border-cyan-300 hover:bg-cyan-100"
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
          <nav className="mt-8 flex flex-col gap-2">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => setActiveView(id)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  activeView === id
                    ? isLight
                      ? "border border-cyan-200 bg-cyan-50 text-cyan-900 shadow-[inset_3px_0_0_rgba(8,145,178,0.75)]"
                      : "border border-white/10 bg-white/10 text-white shadow-[inset_3px_0_0_rgba(34,211,238,0.65)]"
                    : isLight
                      ? "text-slate-500 hover:bg-slate-100 hover:text-slate-950"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-3">
          <div
            className={`rounded-xl border p-3 ${
              isLight
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-amber-300/20 bg-amber-300/[0.08] text-amber-50"
            }`}
          >
            <p className={`text-xs font-semibold ${isLight ? "text-amber-950" : "text-amber-100"}`}>
              {isPro ? "Pro early access" : "Rainfall beta"}
            </p>
            <p className={`mt-1 text-xs leading-5 ${isLight ? "text-amber-900/65" : "text-amber-50/55"}`}>
              {isPro
                ? "Thanks for joining early. Pro features are active while we keep polishing the workspace."
                : "Rainfall is in early access. Some workspace features are still being improved."}
            </p>
          </div>

          {showUpgrade && (
            <Link
              href="/membership"
              className={`block rounded-xl border p-3 transition ${
                isLight
                  ? "border-cyan-200 bg-cyan-50 hover:border-cyan-300 hover:bg-cyan-100"
                  : "border-cyan-300/20 bg-cyan-300/8 hover:border-cyan-200/35 hover:bg-cyan-300/12"
              }`}
            >
              <p className={`text-xs font-semibold ${isLight ? "text-cyan-900" : "text-cyan-100"}`}>Upgrade membership</p>
              <p className={`mt-1 text-xs leading-5 ${isLight ? "text-cyan-900/60" : "text-cyan-50/55"}`}>
                Unlock uploads, longer generations, and team-ready documentation.
              </p>
            </Link>
          )}
          {/* <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
            <p className="text-xs font-semibold text-white/75">Today</p>
            <p className="mt-1 text-xs leading-5 text-zinc-500">
              One shared workspace for diagrams, documentation, templates, and source-aware answers.
            </p>
          </div> */}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className={`flex h-12 items-center gap-2 border-b px-4 md:hidden ${
          isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#0B0E14]/95"
        }`}>
          <PanelLeft size={18} className="text-cyan-200" />
          <span className="text-sm font-semibold">Rainfall Workspace</span>
        </div>
        <div className="min-h-0 flex-1">
          <div className={activeView === "chat" ? "h-full" : "hidden h-full"}>
            <RequirementInput onOpenDocs={openDocs} theme={workspaceTheme} />
          </div>
          <div className={activeView === "docs" ? "h-full" : "hidden h-full"}>
            <DocumentationWorkspace
              initialSource={documentationSource || undefined}
              onBack={() => setActiveView("chat")}
              theme={workspaceTheme}
            />
          </div>
          <div className={activeView === "templates" ? "h-full" : "hidden h-full"}>
            <TemplatesPanel theme={workspaceTheme} />
          </div>
          <div className={activeView === "settings" ? "h-full" : "hidden h-full"}>
            <div className={`flex h-full items-center justify-center p-6 ${
              isLight ? "bg-[#f4f8fb]" : "bg-[#080a10]"
            }`}>
              <div className={`w-full max-w-2xl rounded-lg border p-6 ${
                isLight ? "border-slate-200 bg-white shadow-sm" : "border-white/10 bg-white/[0.03]"
              }`}>
                <div className="flex items-start gap-3">
                  <Settings className={`mt-0.5 size-5 ${isLight ? "text-cyan-700" : "text-cyan-200"}`} />
                  <div>
                    <h2 className={`text-base font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>Workspace Settings</h2>
                    <p className={`mt-1 text-sm ${isLight ? "text-slate-500" : "text-white/45"}`}>
                      Change how the dashboard looks while keeping your work and Pro access unchanged.
                    </p>
                  </div>
                </div>

                <div className={`mt-6 rounded-lg border p-4 ${
                  isLight ? "border-slate-200 bg-slate-50" : "border-white/10 bg-black/20"
                }`}>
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
                        onClick={() => updateWorkspaceTheme("dark")}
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
                        onClick={() => updateWorkspaceTheme("light")}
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  )
}

export default Sidebar
