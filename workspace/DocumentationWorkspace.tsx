"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { DocumentationEditor } from "@/editor/DocumentationEditor"
import { useDocumentStream } from "@/hooks/use-document-stream"
import { htmlToMarkdown } from "@/lib/markdown"
import { AIPanel } from "@/workspace/AIPanel"
import { DocumentOutline } from "@/workspace/DocumentOutline"
import { FloatingActions } from "@/workspace/FloatingActions"
import { WorkspaceSidebar } from "@/workspace/WorkspaceSidebar"
import { WorkspaceToolbar } from "@/workspace/WorkspaceToolbar"
import { sampleInputs } from "@/workspace/sample-inputs"

type DocumentationWorkspaceProps = {
  initialSource?: string
  onBack?: () => void
}

export function DocumentationWorkspace({ initialSource, onBack }: DocumentationWorkspaceProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [aiPanelOpen, setAiPanelOpen] = useState(!initialSource)
  const { document, generation, generate, stop, updateMarkdown } = useDocumentStream()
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
      <WorkspaceSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((current) => !current)} />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <WorkspaceToolbar
          document={document}
          generation={generation}
          aiPanelOpen={aiPanelOpen}
          onToggleAiPanel={() => setAiPanelOpen((current) => !current)}
          onGenerate={() => generate(document.source || sampleInputs[0].value)}
          onStop={stop}
          onExport={exportMarkdown}
          onBack={onBack}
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
      <FloatingActions markdown={document.markdown} onExport={exportMarkdown} />
    </main>
  )
}
