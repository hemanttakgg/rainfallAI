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
}: WorkspaceToolbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-white/10 bg-[#090d14]/82 px-4 backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-3">
        {onBack && (
          <Button type="button" variant="secondary" size="sm" onClick={onBack} className="shrink-0">
            <ArrowLeft className="size-4" />
            Back
          </Button>
        )}

        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <WandSparkles className="size-4 shrink-0 text-cyan-200" />
            <p className="truncate text-sm font-semibold text-white">{document.title}</p>
          </div>
          <p className="mt-1 truncate text-xs capitalize text-white/38">{document.kind} documentation workspace</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onExport}>
          <Download className="size-4" />
          Export
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onToggleAiPanel}>
          {aiPanelOpen ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
          AI
        </Button>
        {generation.isStreaming ? (
          <Button type="button" variant="danger" size="sm" onClick={onStop}>
            <Square className="size-3" />
            Stop
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={onGenerate} disabled={!canGenerate}>
            <Play className="size-3" />
            Generate
          </Button>
        )}
      </div>
    </header>
  )
}
