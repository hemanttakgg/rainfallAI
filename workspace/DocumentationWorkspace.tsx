"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { DocumentationEditor } from "@/editor/DocumentationEditor"
import { useDocumentStream } from "@/hooks/use-document-stream"
import { htmlToMarkdown } from "@/lib/markdown"
import { AIPanel } from "@/workspace/AIPanel"
import { DocumentOutline } from "@/workspace/DocumentOutline"
import { FloatingActions } from "@/workspace/FloatingActions"
import { QuotaNotificationCard } from "@/workspace/QuotaNotificationCard"
import { WorkspaceToolbar } from "@/workspace/WorkspaceToolbar"

type DocumentationWorkspaceProps = {
  initialSource?: string
  initialMarkdown?: string
  manualGenerationMode?: boolean
  onBack?: () => void
  theme?: "dark" | "light"
}

export function DocumentationWorkspace({ initialSource, initialMarkdown, manualGenerationMode = false, onBack, theme = "dark" }: DocumentationWorkspaceProps) {
  const [aiPanelOpen, setAiPanelOpen] = useState(manualGenerationMode || (!initialSource && !initialMarkdown))
  const { document, generation, quotaNotice, dismissQuotaNotice, generate, loadMarkdown, stop, updateMarkdown } = useDocumentStream()
  const lastGeneratedInitialSource = useRef<string | null>(null)
  const lastLoadedInitialMarkdown = useRef<string | null>(null)
  const isLight = theme === "light"

  const exportMarkdown = useCallback(() => {
    const blob = new Blob([document.markdown], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = window.document.createElement("a")
    anchor.href = url
    anchor.download = `${document.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "documentation"}.md`
    anchor.click()
    URL.revokeObjectURL(url)
  }, [document.markdown, document.title])

  useEffect(() => {
    if (!initialMarkdown || lastLoadedInitialMarkdown.current === initialMarkdown) return

    lastLoadedInitialMarkdown.current = initialMarkdown
    loadMarkdown(initialMarkdown, initialSource)
  }, [initialMarkdown, initialSource, loadMarkdown])

  useEffect(() => {
    if (initialMarkdown) return
    if (manualGenerationMode) return
    if (!initialSource || lastGeneratedInitialSource.current === initialSource) return

    lastGeneratedInitialSource.current = initialSource
    void generate(initialSource)
  }, [generate, initialMarkdown, initialSource, manualGenerationMode])

  return (
    <main className={`relative flex h-full min-w-0 overflow-hidden ${
      isLight
        ? "bg-[radial-gradient(circle_at_24%_0%,rgba(34,211,238,0.2),transparent_32%),radial-gradient(circle_at_72%_10%,rgba(16,185,129,0.12),transparent_30%),linear-gradient(135deg,#f8fbff_0%,#f3f8fb_48%,#edf6f8_100%)] text-slate-950"
        : "bg-[#05070b] text-white"
    }`}>
      <div className={`pointer-events-none absolute inset-0 ${
        isLight
          ? "bg-[linear-gradient(135deg,rgba(255,255,255,0.68),transparent_42%)]"
          : "bg-[radial-gradient(circle_at_24%_0%,rgba(34,211,238,0.14),transparent_32%),linear-gradient(135deg,rgba(255,255,255,0.04),transparent_42%)]"
      }`} />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <WorkspaceToolbar
          document={document}
          generation={generation}
          aiPanelOpen={aiPanelOpen}
          onToggleAiPanel={() => setAiPanelOpen((current) => !current)}
          onGenerate={() => generate(document.source)}
          onStop={stop}
          onExport={exportMarkdown}
          onBack={onBack}
          canGenerate={Boolean(document.source.trim())}
          theme={theme}
        />

        <div className="flex min-h-0 min-w-0 flex-1">
          <DocumentationEditor
            markdown={document.markdown}
            isStreaming={generation.isStreaming}
            onHtmlChange={(html) => updateMarkdown(htmlToMarkdown(html))}
            theme={theme}
          />
          <DocumentOutline sections={document.sections} theme={theme} />
        </div>
      </div>

      <AIPanel
        key={initialMarkdown ? "generated-crm-doc" : initialSource || "default-doc-source"}
        open={aiPanelOpen}
        initialSource={initialMarkdown ? "" : initialSource}
        currentMarkdown={document.markdown}
        generatedDocumentMode={Boolean(initialMarkdown)}
        largeSourceMode={manualGenerationMode}
        generation={generation}
        onGenerate={generate}
        onClose={() => setAiPanelOpen(false)}
        theme={theme}
      />
      <QuotaNotificationCard
        open={quotaNotice.open}
        resetsAt={quotaNotice.resetsAt}
        onDismiss={dismissQuotaNotice}
      />
      <FloatingActions markdown={document.markdown} onExport={exportMarkdown} theme={theme} />
    </main>
  )
}
