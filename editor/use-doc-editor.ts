"use client"

import { useEditor } from "@tiptap/react"
import { useMemo } from "react"

import { createEditorExtensions } from "@/editor/editor-config"
import { markdownToHtml } from "@/lib/markdown"

type UseDocEditorOptions = {
  markdown: string
  editable?: boolean
  onUpdate?: (html: string) => void
}

export function useDocEditor({ markdown, editable = true, onUpdate }: UseDocEditorOptions) {
  const extensions = useMemo(() => createEditorExtensions(), [])

  return useEditor({
    extensions,
    content: markdownToHtml(markdown),
    immediatelyRender: false,
    editable,
    editorProps: {
      attributes: {
        class:
          "prose prose-invert max-w-none min-h-[calc(100vh-13rem)] px-8 pt-7 pb-28 outline-none focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => onUpdate?.(editor.getHTML()),
  })
}
