"use client"

import { AnimatePresence, motion } from "framer-motion"
import { BrainCircuit, FileUp, Sparkles, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { DocumentationGenerateInput, GenerationState, SourceAttachment } from "@/types/documentation"

const MAX_SOURCE_FILES = 5

type SavedTemplate = {
  id: string
  name: string
}

type AIPanelProps = {
  open: boolean
  initialSource?: string
  generation: GenerationState
  onGenerate: (input: DocumentationGenerateInput) => void
}

export function AIPanel({ open, initialSource, generation, onGenerate }: AIPanelProps) {
  const [prompt, setPrompt] = useState(initialSource || "")
  const [files, setFiles] = useState<SourceAttachment[]>([])
  const [templates, setTemplates] = useState<SavedTemplate[]>([])
  const [selectedTemplateId, setSelectedTemplateId] = useState("")
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canGenerate = Boolean(prompt.trim() || files.length)

  useEffect(() => {
    let active = true

    async function loadTemplates() {
      const response = await fetch("/api/templates", { cache: "no-store" })
      if (!response.ok) return

      const data = (await response.json()) as { templates?: SavedTemplate[] }
      if (active) setTemplates(data.templates ?? [])
    }

    void loadTemplates()

    return () => {
      active = false
    }
  }, [])

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? [])
    if (!selectedFiles.length) return

    if (files.length + selectedFiles.length > MAX_SOURCE_FILES) {
      setFileError(`You can attach up to ${MAX_SOURCE_FILES} files.`)
      event.target.value = ""
      return
    }

    setFileError(null)

    try {
      const nextFiles = await Promise.all(
        selectedFiles.map(async (file) => ({
          id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
          name: file.name,
          content: await file.text(),
          type: file.type || null,
          size: file.size,
        }))
      )

      setFiles((current) => [...current, ...nextFiles])
    } catch {
      setFileError("Could not read this file. Try a text, code, Markdown, JSON, or CSV file.")
    } finally {
      event.target.value = ""
    }
  }

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 376, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          className="hidden shrink-0 overflow-hidden border-l border-white/10 bg-[#080b12]/92 backdrop-blur-xl xl:block"
        >
          <div className="flex h-full w-[376px] flex-col">
            <div className="border-b border-white/10 p-4">
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-lg border border-cyan-300/20 bg-cyan-300/10">
                  <BrainCircuit className="size-4 text-cyan-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Documentation Agent</p>
                  <p className="text-xs text-white/38">Generates structured engineering docs</p>
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
              <div className="rounded-lg border border-dashed border-cyan-300/24 bg-cyan-300/[0.04] p-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept=".txt,.md,.mdx,.json,.csv,.ts,.tsx,.js,.jsx,.py,.java,.go,.rs,.sql,.yaml,.yml,.xml,.html,.css"
                  onChange={handleFileUpload}
                />
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-100/45">Source files</p>
                    <p className="mt-1 text-sm font-medium text-white">{files.length} / {MAX_SOURCE_FILES} attached</p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileUp className="size-4" />
                    Add files
                  </Button>
                </div>
                {files.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {files.map((file) => (
                      <div key={file.id} className="flex items-center justify-between gap-2 rounded-md border border-white/10 bg-black/20 px-3 py-2">
                        <span className="min-w-0 truncate text-xs text-white/70">{file.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title="Remove file"
                          onClick={() => {
                            setFiles((current) => current.filter((item) => item.id !== file.id))
                            setFileError(null)
                          }}
                        >
                          <X className="size-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                {fileError && <p className="mt-2 text-xs text-rose-300">{fileError}</p>}
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-white/30">Saved template</p>
                <select
                  value={selectedTemplateId}
                  onChange={(event) => setSelectedTemplateId(event.target.value)}
                  className="h-10 w-full rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white/80 outline-none transition focus:border-cyan-300/35 focus:ring-2 focus:ring-cyan-300/10"
                >
                  <option value="">No template</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-white/30">Input</p>
                <Textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  className="min-h-64"
                  placeholder="Ask for the document you want, then attach source files if needed."
                />
              </div>
            </div>

            <div className="border-t border-white/10 p-4">
              <Button
                type="button"
                className="w-full"
                disabled={!canGenerate || generation.isStreaming}
                onClick={() => onGenerate({ source: prompt, files, templateId: selectedTemplateId || null })}
              >
                <Sparkles className="size-4" />
                Generate Documentation
              </Button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
