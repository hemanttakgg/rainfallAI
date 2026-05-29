"use client"

import { AnimatePresence, motion } from "framer-motion"
import { BrainCircuit, FileUp, Sparkles, X } from "lucide-react"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { GenerationState } from "@/types/documentation"

type AIPanelProps = {
  open: boolean
  initialSource?: string
  generation: GenerationState
  onGenerate: (source: string) => void
}

export function AIPanel({ open, initialSource, generation, onGenerate }: AIPanelProps) {
  const [manualSource, setManualSource] = useState(initialSource || "")
  const [uploadedSource, setUploadedSource] = useState("")
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const source = uploadedSource || manualSource

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setFileError(null)

    try {
      const text = await file.text()
      setUploadedSource(text)
      setManualSource("")
      setUploadedFileName(file.name)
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
                  className="hidden"
                  accept=".txt,.md,.mdx,.json,.csv,.ts,.tsx,.js,.jsx,.py,.java,.go,.rs,.sql,.yaml,.yml,.xml,.html,.css"
                  onChange={handleFileUpload}
                />
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-100/45">Template Source</p>
                    <p className="mt-1 truncate text-sm font-medium text-white">
                      {uploadedFileName || "No file uploaded"}
                    </p>
                    <p className="mt-1 text-xs text-white/42">
                      Upload a template, code file, API spec, schema, or Markdown source.
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {uploadedFileName && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        title="Clear uploaded file"
                        onClick={() => {
                          setUploadedFileName(null)
                          setUploadedSource("")
                          setFileError(null)
                        }}
                      >
                        <X className="size-4" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FileUp className="size-4" />
                      Upload
                    </Button>
                  </div>
                </div>
                {fileError && <p className="mt-2 text-xs text-rose-300">{fileError}</p>}
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-white/30">Optional Paste</p>
                <Textarea
                  value={manualSource}
                  onChange={(event) => {
                    setManualSource(event.target.value)
                    setUploadedSource("")
                    setUploadedFileName(null)
                  }}
                  className="min-h-64"
                  placeholder="Paste source here, or leave this empty and upload a file above."
                />
              </div>
            </div>

            <div className="border-t border-white/10 p-4">
              <Button
                type="button"
                className="w-full"
                disabled={!source.trim() || generation.isStreaming}
                onClick={() => onGenerate(source)}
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
