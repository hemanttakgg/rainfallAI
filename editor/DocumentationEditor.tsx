"use client"

import { EditorContent } from "@tiptap/react"
import { useCallback, useEffect, useRef, useState } from "react"

import { EditorToolbar } from "@/editor/EditorToolbar"
import { SlashCommandMenu } from "@/editor/SlashCommandMenu"
import { useDocEditor } from "@/editor/use-doc-editor"
import { htmlToMarkdown, markdownToHtml } from "@/lib/markdown"

type DocumentationEditorProps = {
  markdown: string
  isStreaming: boolean
  onHtmlChange: (html: string) => void
  theme?: "dark" | "light"
}

export function DocumentationEditor({ markdown, isStreaming, onHtmlChange, theme = "dark" }: DocumentationEditorProps) {
  const [slashOpen, setSlashOpen] = useState(false)
  const lastAppliedMarkdownRef = useRef(markdown)
  const lastLocalMarkdownRef = useRef(markdown)
  const handleHtmlChange = useCallback((html: string) => {
    lastLocalMarkdownRef.current = htmlToMarkdown(html)
    onHtmlChange(html)
  }, [onHtmlChange])
  const editor = useDocEditor({ markdown, editable: !isStreaming, onUpdate: handleHtmlChange })
  const isLight = theme === "light"

  useEffect(() => {
    if (!editor) return

    if (markdown === lastAppliedMarkdownRef.current) return

    if (!isStreaming && markdown === lastLocalMarkdownRef.current) {
      lastAppliedMarkdownRef.current = markdown
      return
    }

    editor.commands.setContent(markdownToHtml(markdown), { emitUpdate: false })
    lastAppliedMarkdownRef.current = markdown
    lastLocalMarkdownRef.current = markdown
  }, [editor, isStreaming, markdown])

  useEffect(() => {
    if (!editor) return

    const handler = (event: KeyboardEvent) => {
      if (event.key === "/") {
        window.setTimeout(() => setSlashOpen(true), 0)
      }
      if (event.key === "Escape") setSlashOpen(false)
    }

    editor.view.dom.addEventListener("keydown", handler)

    return () => {
      editor.view.dom.removeEventListener("keydown", handler)
      setSlashOpen(false)
    }
  }, [editor])

  return (
    <section className={`doc-editor-${theme} relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-none border-r ${
      isLight ? "border-slate-200 bg-white/72 backdrop-blur-xl" : "border-white/10 bg-[#090d14]/90"
    }`}>
      <EditorToolbar editor={editor} theme={theme} />
      <SlashCommandMenu editor={editor} open={slashOpen} onClose={() => setSlashOpen(false)} />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
      {isLight && (
        <style>{`
          .doc-editor-light .ProseMirror h1,
          .doc-editor-light .ProseMirror h2,
          .doc-editor-light .ProseMirror h3 {
            color: #0f172a;
          }
          .doc-editor-light .ProseMirror p,
          .doc-editor-light .ProseMirror li,
          .doc-editor-light .ProseMirror td {
            color: rgba(15, 23, 42, 0.74);
          }
          .doc-editor-light .ProseMirror th {
            color: #0f172a;
            background: rgba(15, 23, 42, 0.04);
          }
          .doc-editor-light .ProseMirror blockquote {
            background: rgba(14, 165, 233, 0.08);
            color: rgba(15, 23, 42, 0.72);
          }
          .doc-editor-light .ProseMirror pre {
            background: #f8fafc;
          }
          .doc-editor-light .ProseMirror pre code {
            color: #1e293b;
          }
        `}</style>
      )}
    </section>
  )
}
