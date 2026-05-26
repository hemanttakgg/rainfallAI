"use client"

import React, { useState } from "react"

import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Settings,
  Sparkles,
  PanelLeft,
} from "lucide-react"
import RequirementInput from "./RequirementInput"
import { DocumentationWorkspace } from "@/workspace/DocumentationWorkspace"

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Projects", icon: FolderKanban },
  { label: "Reports", icon: FileText },
  { label: "Settings", icon: Settings },
]

const Sidebar = () => {
  const [documentationSource, setDocumentationSource] = useState<string | null>(null)

  if (documentationSource) {
    return (
      <DocumentationWorkspace
        initialSource={documentationSource}
        onBack={() => setDocumentationSource(null)}
      />
    )
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-0 bg-[#070910] text-white">

      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-[#0B0E14] p-4 md:flex md:flex-col md:justify-between">

        {/* Top */}
        <div>

          {/* Logo */}
          <div className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-300/25 bg-cyan-300/10 text-lg font-bold text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.12)]">
              R
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                Rainfall
              </h1>

              <p className="text-xs text-zinc-500">
                AI engineering workspace
              </p>
            </div>
          </div>

          {/* Start Discovery */}
          <div className="mt-6">
            <button className="w-full rounded-lg border border-cyan-300/25 bg-cyan-300/10 px-4 py-3 text-sm font-semibold text-cyan-100 shadow-[0_14px_38px_rgba(34,211,238,0.08)] transition hover:border-cyan-200/40 hover:bg-cyan-300/15">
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
            {navItems.map(({ label, icon: Icon, active }) => (
              <button
                key={label}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "border border-white/10 bg-white/10 text-white shadow-[inset_3px_0_0_rgba(34,211,238,0.65)]"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
          <p className="text-xs font-semibold text-white/75">Today</p>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            Generate architecture maps, explain systems, and keep the conversation grounded in code.
          </p>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex h-12 items-center gap-2 border-b border-white/10 bg-[#0B0E14]/95 px-4 md:hidden">
          <PanelLeft size={18} className="text-cyan-200" />
          <span className="text-sm font-semibold">Rainfall Workspace</span>
        </div>
        <div className="min-h-0 flex-1">
          <RequirementInput onOpenDocs={setDocumentationSource} />
        </div>
      </main>

    </div>
  )
}

export default Sidebar
