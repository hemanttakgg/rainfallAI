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
  onBack?: () => void
}

export function DocumentationWorkspace({ initialSource, onBack }: DocumentationWorkspaceProps) {
  const [aiPanelOpen, setAiPanelOpen] = useState(!initialSource)
  const { document, generation, quotaNotice, dismissQuotaNotice, generate, stop, updateMarkdown } = useDocumentStream()
  const hasGeneratedInitialSource = useRef(false)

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
    if (!initialSource || hasGeneratedInitialSource.current) return

    hasGeneratedInitialSource.current = true
    void generate(initialSource)
  }, [generate, initialSource])

  return (
    <main className="relative flex h-[calc(100vh-4rem)] overflow-hidden bg-[#05070b] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_24%_0%,rgba(34,211,238,0.14),transparent_32%),linear-gradient(135deg,rgba(255,255,255,0.04),transparent_42%)]" />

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
        />

        <div className="flex min-h-0 flex-1">
          <DocumentationEditor
            markdown={document.markdown}
            isStreaming={generation.isStreaming}
            onHtmlChange={(html) => updateMarkdown(htmlToMarkdown(html))}
          />
          <DocumentOutline sections={document.sections} />
        </div>
      </div>

      <AIPanel
        key={initialSource || "default-doc-source"}
        open={aiPanelOpen}
        initialSource={initialSource}
        generation={generation}
        onGenerate={generate}
      />
      <QuotaNotificationCard
        open={quotaNotice.open}
        resetsAt={quotaNotice.resetsAt}
        onDismiss={dismissQuotaNotice}
      />
      <FloatingActions markdown={document.markdown} onExport={exportMarkdown} />
    </main>
  )
}
