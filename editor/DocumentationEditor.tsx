"use client"

import { EditorContent } from "@tiptap/react"
import { useEffect, useState } from "react"

import { EditorToolbar } from "@/editor/EditorToolbar"
import { SlashCommandMenu } from "@/editor/SlashCommandMenu"
import { useDocEditor } from "@/editor/use-doc-editor"
import { markdownToHtml } from "@/lib/markdown"

type DocumentationEditorProps = {
  markdown: string
  isStreaming: boolean
  onHtmlChange: (html: string) => void
}

export function DocumentationEditor({ markdown, isStreaming, onHtmlChange }: DocumentationEditorProps) {
  const [slashOpen, setSlashOpen] = useState(false)
  const editor = useDocEditor({ markdown, editable: !isStreaming, onUpdate: onHtmlChange })

  useEffect(() => {
    if (!editor) return
    if (isStreaming) {
      editor.commands.setContent(markdownToHtml(markdown), { emitUpdate: false })
    }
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
    <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-none border-x border-white/10 bg-[#090d14]/90">
      <EditorToolbar editor={editor} />
      <SlashCommandMenu editor={editor} open={slashOpen} onClose={() => setSlashOpen(false)} />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </section>
  )
}
