"use client"

import { AnimatePresence, motion } from "framer-motion"
import { BrainCircuit, Check, ChevronDown, FileText, FileUp, LockKeyhole, Sparkles, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { shouldEditCurrentDocument } from "@/lib/document-action"
import type { DocumentationGenerateInput, GenerationState, SourceAttachment } from "@/types/documentation"
import { useEntitlements } from "@/hooks/use-entitlements"
import { TEMPLATE_LIBRARY_UPDATED_EVENT } from "@/workspace/templateEvents"

// const MAX_SOURCE_FILES = 5

type SavedTemplate = {
  id: string
  name: string
}

type AIPanelProps = {
  open: boolean
  initialSource?: string
  currentMarkdown?: string
  generatedDocumentMode?: boolean
  largeSourceMode?: boolean
  generation: GenerationState
  onGenerate: (input: DocumentationGenerateInput) => void
  onClose?: () => void
  theme?: "dark" | "light"
}

export function AIPanel({ open, initialSource, currentMarkdown = "", generatedDocumentMode = false, largeSourceMode = false, generation, onGenerate, onClose, theme = "dark" }: AIPanelProps) {
  const [prompt, setPrompt] = useState(initialSource || "")
  const [files, setFiles] = useState<SourceAttachment[]>([])
  const [templates, setTemplates] = useState<SavedTemplate[]>([])
  const [selectedTemplateId, setSelectedTemplateId] = useState("")
  const [templateOpen, setTemplateOpen] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const templatePickerRef = useRef<HTMLDivElement>(null)
  const isLight = theme === "light"
  const { canUploadTemplates, isPro, loading: entitlementLoading } = useEntitlements()
  const selectedTemplate = templates.find((template) => template.id === selectedTemplateId)
  const isEditRequest = shouldEditCurrentDocument({
    instruction: prompt,
    currentMarkdown,
    hasFiles: Boolean(files.length),
    templateId: selectedTemplateId,
  })
  const editProLocked = isEditRequest && !entitlementLoading && !isPro
  const canGenerate = Boolean(prompt.trim() || files.length) && !editProLocked
  const showCrmSourceNote = largeSourceMode && Boolean(prompt.trim()) && !isEditRequest

  const MAX_SOURCE_FILES = canUploadTemplates ? 5 : 1;

  function handleGenerate() {
    const source = prompt
    onGenerate({ source, files, templateId: selectedTemplateId || null })
    setPrompt("")
  }

  useEffect(() => {
    let active = true

    async function loadTemplates() {
      const response = await fetch("/api/templates", { cache: "no-store" })
      if (!response.ok) return

      const data = (await response.json()) as { templates?: SavedTemplate[] }
      if (active) {
        const nextTemplates = data.templates ?? []
        setTemplates(nextTemplates)
        setSelectedTemplateId((current) =>
          current && !nextTemplates.some((template) => template.id === current) ? "" : current,
        )
      }
    }

    void loadTemplates()

    function handleTemplateLibraryUpdated() {
      void loadTemplates()
    }

    window.addEventListener(TEMPLATE_LIBRARY_UPDATED_EVENT, handleTemplateLibraryUpdated)

    return () => {
      active = false
      window.removeEventListener(TEMPLATE_LIBRARY_UPDATED_EVENT, handleTemplateLibraryUpdated)
    }
  }, [])

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!templatePickerRef.current?.contains(event.target as Node)) {
        setTemplateOpen(false)
      }
    }

    document.addEventListener("mousedown", handlePointerDown)

    return () => document.removeEventListener("mousedown", handlePointerDown)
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
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          className={`fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] top-12 z-40 w-full max-w-none overflow-hidden rounded-t-lg border border-x-0 border-b-0 backdrop-blur-xl sm:inset-x-4 sm:top-16 sm:w-auto sm:rounded-lg sm:border md:bottom-4 xl:static xl:inset-auto xl:block xl:w-[376px] xl:shrink-0 xl:rounded-none xl:border-y-0 xl:border-r-0 ${
            isLight ? "border-slate-200 bg-white/92 shadow-2xl shadow-slate-900/10 xl:bg-white/70" : "border-white/10 bg-[#080b12]/96 shadow-2xl shadow-black/45 xl:bg-[#080b12]/92"
          }`}
        >
          <div className="flex h-full w-full min-w-0 flex-col xl:w-[376px]">
            <div className={`border-b p-3 sm:p-4 ${isLight ? "border-slate-200" : "border-white/10"}`}>
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className={`grid size-9 shrink-0 place-items-center rounded-lg border ${
                    isLight ? "border-cyan-200 bg-cyan-50" : "border-cyan-300/20 bg-cyan-300/10"
                  }`}>
                    <BrainCircuit className={`size-4 ${isLight ? "text-cyan-700" : "text-cyan-200"}`} />
                  </div>
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>Documentation Agent</p>
                    <p className={`truncate text-xs ${isLight ? "text-slate-500" : "text-white/38"}`}>Generates and edits engineering docs</p>
                  </div>
                </div>
                {onClose && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    title="View document"
                    onClick={onClose}
                    className={`h-8 shrink-0 px-2.5 sm:hidden ${isLight ? "text-slate-600 hover:bg-slate-100 hover:text-slate-950" : "text-white/68 hover:bg-white/8 hover:text-white"}`}
                  >
                    <FileText className="size-4" />
                    <span className="hidden min-[340px]:inline">View doc</span>
                    <span className="min-[340px]:hidden">Doc</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3 sm:space-y-5 sm:p-4">
              <div className={`rounded-lg border border-dashed p-3 sm:p-4 ${
                isLight ? "border-cyan-200 bg-cyan-50/70" : "border-cyan-300/24 bg-cyan-300/[0.04]"
              }`}>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept=".txt,.md,.mdx,.json,.csv,.ts,.tsx,.js,.jsx,.py,.java,.go,.rs,.sql,.yaml,.yml,.xml,.html,.css"
                  onChange={handleFileUpload}
                />
                <div className="flex flex-col gap-3 min-[360px]:flex-row min-[360px]:items-center min-[360px]:justify-between">
                  <div className="min-w-0">
                    <p className={`text-xs font-medium uppercase tracking-[0.18em] ${isLight ? "text-cyan-700/60" : "text-cyan-100/45"}`}>Source files</p>
                    <p className={`mt-1 text-sm font-medium ${isLight ? "text-slate-950" : "text-white"}`}>{files.length} / {MAX_SOURCE_FILES} attached</p>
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
                      <div key={file.id} className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 ${
                        isLight ? "border-slate-200 bg-white/80" : "border-white/10 bg-black/20"
                      }`}>
                        <span className={`min-w-0 truncate text-xs ${isLight ? "text-slate-700" : "text-white/70"}`}>{file.name}</span>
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
                <p className={`mb-2 text-xs font-medium uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/30"}`}>Saved template</p>
                <div ref={templatePickerRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setTemplateOpen((current) => !current)}
                    className={`flex h-11 w-full items-center justify-between gap-3 rounded-lg border px-3.5 text-left text-sm outline-none transition focus:border-cyan-300/35 focus:ring-2 focus:ring-cyan-300/10 ${
                      isLight
                        ? "border-slate-200 bg-white/86 text-slate-900 shadow-sm"
                        : "border-white/10 bg-black/24 text-white/86 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-cyan-300/24"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {selectedTemplate?.name || "No template"}
                      </span>
                      <span className={`block truncate text-[11px] ${isLight ? "text-slate-500" : "text-white/34"}`}>
                        {selectedTemplate ? "Use this saved structure" : "Let Rainfall adapt to the source"}
                      </span>
                    </span>
                    <ChevronDown
                      className={`size-4 shrink-0 transition ${templateOpen ? "rotate-180" : ""} ${isLight ? "text-slate-500" : "text-white/45"}`}
                    />
                  </button>

                  <AnimatePresence>
                    {templateOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className={`absolute left-0 right-0 top-full z-50 mt-2 max-h-64 overflow-y-auto rounded-lg border p-1.5 shadow-2xl ${
                          isLight
                            ? "border-slate-200 bg-white text-slate-900 shadow-slate-900/12"
                            : "border-white/10 bg-[#0d1119] text-white shadow-black/45"
                        }`}
                      >
                        <TemplateOption
                          label="No template"
                          description="Adaptive structure"
                          selected={!selectedTemplateId}
                          isLight={isLight}
                          onSelect={() => {
                            setSelectedTemplateId("")
                            setTemplateOpen(false)
                          }}
                        />
                        {templates.map((template) => (
                          <TemplateOption
                            key={template.id}
                            label={template.name}
                            description="Saved template"
                            selected={selectedTemplateId === template.id}
                            isLight={isLight}
                            onSelect={() => {
                              setSelectedTemplateId(template.id)
                              setTemplateOpen(false)
                            }}
                          />
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div>
                <p className={`mb-2 text-xs font-medium uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/30"}`}>Input</p>
                {(generatedDocumentMode || editProLocked) && (
                  <div className={`mb-3 rounded-lg border px-3 py-2 text-xs leading-5 ${
                    editProLocked
                      ? isLight
                        ? "border-amber-200 bg-amber-50 text-amber-950"
                        : "border-amber-300/22 bg-amber-300/[0.07] text-amber-50/80"
                      : isLight
                        ? "border-cyan-200 bg-cyan-50 text-cyan-900"
                        : "border-cyan-300/18 bg-cyan-300/[0.06] text-cyan-50/74"
                  }`}>
                    {editProLocked
                      ? "Document editing is available on Pro. Free users can still generate a fresh document."
                      : isEditRequest
                        ? "Tell Rainfall what to adjust. Apply Edit updates the current document without replacing everything."
                      : "This document is ready. Add a short request to edit it, or paste new source if you want a fresh version."}
                  </div>
                )}
                {showCrmSourceNote && (
                  <div className={`mb-3 rounded-lg border px-3 py-2 text-xs leading-5 ${
                    isLight ? "border-cyan-200 bg-cyan-50 text-cyan-900" : "border-cyan-300/18 bg-cyan-300/[0.06] text-cyan-50/74"
                  }`}>
                    CRM context is loaded. Add any notes or leave it as-is, then generate the document.
                  </div>
                )}
                <Textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  className={`min-h-48 sm:min-h-64 ${isLight ? "border-slate-200 bg-white/80 text-slate-900 placeholder:text-slate-400" : ""}`}
                  placeholder={currentMarkdown.trim() ? "Tell Rainfall what to change, or paste new source to regenerate." : generatedDocumentMode ? "Optional: write instructions to regenerate or improve this CRM document." : "Describe the doc you want. Add source files above and choose a saved template if needed."}
                />
              </div>
            </div>

            <div className={`border-t p-3 sm:p-4 ${isLight ? "border-slate-200" : "border-white/10"}`}>
              <Button
                type="button"
                className="w-full"
                disabled={!canGenerate || generation.isStreaming}
                onClick={handleGenerate}
              >
                {editProLocked ? <LockKeyhole className="size-4" /> : <Sparkles className="size-4" />}
                {editProLocked ? "Pro Required for Edit" : isEditRequest ? "Apply Edit" : "Generate Documentation"}
              </Button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function TemplateOption({
  label,
  description,
  selected,
  isLight,
  onSelect,
}: {
  label: string
  description: string
  selected: boolean
  isLight: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition ${
        selected
          ? isLight
            ? "bg-cyan-50 text-cyan-950"
            : "bg-cyan-300/12 text-cyan-50"
          : isLight
            ? "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            : "text-white/68 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      <span className={`grid size-5 shrink-0 place-items-center rounded border ${
        selected
          ? "border-cyan-300/40 bg-cyan-300/15 text-cyan-200"
          : isLight
            ? "border-slate-200 text-transparent"
            : "border-white/10 text-transparent"
      }`}>
        <Check className="size-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{label}</span>
        <span className={`block truncate text-[11px] ${isLight ? "text-slate-500" : "text-white/34"}`}>{description}</span>
      </span>
    </button>
  )
}
