"use client"

import { ArrowLeft, Download, PanelRightClose, PanelRightOpen, Play, Square, WandSparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { GenerationState, WorkspaceDocument } from "@/types/documentation"

type WorkspaceToolbarProps = {
  document: WorkspaceDocument
  generation: GenerationState
  aiPanelOpen: boolean
  onToggleAiPanel: () => void
  onGenerate: () => void
  onStop: () => void
  onExport: () => void
  onBack?: () => void
  canGenerate?: boolean
  theme?: "dark" | "light"
}

export function WorkspaceToolbar({
  document,
  generation,
  aiPanelOpen,
  onToggleAiPanel,
  onGenerate,
  onStop,
  onExport,
  onBack,
  canGenerate = true,
  theme = "dark",
}: WorkspaceToolbarProps) {
  const isLight = theme === "light"

  return (
    <header className={`sticky top-0 z-20 flex min-h-20 flex-col items-stretch justify-center gap-3 border-b px-3 py-3 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-4 ${
      isLight ? "border-slate-200 bg-white/72" : "border-white/10 bg-[#090d14]/82"
    }`}>
      <div className="flex min-w-0 items-center gap-3">
        {onBack && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onBack}
            className={isLight ? "shrink-0 border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-100 hover:text-slate-950" : "shrink-0"}
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
        )}

        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <WandSparkles className="size-4 shrink-0 text-cyan-200" />
            <p className={`truncate text-sm font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>{document.title}</p>
          </div>
          <p className={`mt-1 truncate text-xs capitalize ${isLight ? "text-slate-500" : "text-white/38"}`}>{document.kind} documentation workspace</p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onExport}
          className={isLight ? "border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-100 hover:text-slate-950" : undefined}
        >
          <Download className="size-4" />
          Export
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onToggleAiPanel}
          className={isLight ? "border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-100 hover:text-slate-950" : undefined}
        >
          {aiPanelOpen ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
          AI
        </Button>
        {generation.isStreaming ? (
          <Button type="button" variant="danger" size="sm" onClick={onStop}>
            <Square className="size-3" />
            Stop
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={onGenerate}
            disabled={!canGenerate}
            className={isLight ? "bg-cyan-700 text-white shadow-cyan-700/10 hover:bg-cyan-800" : undefined}
          >
            <Play className="size-3" />
            Generate
          </Button>
        )}
      </div>
    </header>
  )
}
