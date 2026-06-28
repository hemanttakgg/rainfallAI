"use client"

import { useCallback, useRef, useState } from "react"

import { inferSourceKind } from "@/ai/documentation-generator"
import { shouldEditCurrentDocument } from "@/lib/document-action"
import { cleanMarkdown } from "@/lib/clean-markdown"
import type { DocumentationGenerateInput, GenerationState, WorkspaceDocument } from "@/types/documentation"

type QuotaNoticeState = {
  open: boolean
  resetsAt?: string | null
}

const DOCUMENT_STREAM_FLUSH_MS = 140

export function useDocumentStream() {
  const abortRef = useRef<AbortController | null>(null)
  const streamedRef = useRef("")
  const streamModeRef = useRef<"idle" | "generate" | "edit">("idle")
  const [document, setDocument] = useState<WorkspaceDocument>({
    id: "doc-current",
    title: "Untitled Technical Documentation",
    source: "",
    kind: "general",
    markdown: "",
    sections: [],
  })
  const [generation, setGeneration] = useState<GenerationState>({
    isStreaming: false,
    progress: 0,
    activeSection: "Idle",
  })
  const [quotaNotice, setQuotaNotice] = useState<QuotaNoticeState>({ open: false })

  const editCurrentDocument = useCallback(async (input: {
    instruction: string
    currentMarkdown: string
    source: string
    kind: WorkspaceDocument["kind"]
    title: string
    abortController: AbortController
  }) => {
    setGeneration({ isStreaming: true, progress: 12, activeSection: "Editing current document" })
    streamModeRef.current = "edit"

    try {
      const response = await fetch("/api/docs/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instruction: input.instruction,
          markdown: input.currentMarkdown,
          source: input.source,
          kind: input.kind,
        }),
        signal: input.abortController.signal,
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          error: "Documentation edit failed",
        }))

        if (error.code === "TOKEN_LIMIT_REACHED") {
          setQuotaNotice({ open: true, resetsAt: error.quota?.resetsAt ?? null })
          setGeneration({
            isStreaming: false,
            progress: 0,
            activeSection: "Generation credits unavailable",
          })
          streamModeRef.current = "idle"
          return
        }

        if (error.code === "PRO_REQUIRED") {
          setGeneration({
            isStreaming: false,
            progress: 0,
            activeSection: "Upgrade to Pro to edit documents",
          })
          streamModeRef.current = "idle"
          return
        }

        throw new Error(error.error || "Documentation edit failed")
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No documentation edit stream returned")

      const decoder = new TextDecoder()
      let chunkCount = 0
      let lastFlushAt = 0
      streamedRef.current = ""
      setQuotaNotice({ open: false })

      const flushEditPreview = (force = false) => {
        const now = Date.now()
        if (!force && now - lastFlushAt < DOCUMENT_STREAM_FLUSH_MS) return

        lastFlushAt = now
        const currentMarkdown = cleanMarkdown(streamedRef.current)
        if (!currentMarkdown) return

        setDocument((current) => ({
          ...current,
          title: input.title,
          markdown: currentMarkdown,
          sections: extractSections(currentMarkdown, true),
        }))
      }

      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          const finalChunk = decoder.decode()
          if (finalChunk) {
            streamedRef.current += finalChunk
          }
          break
        }

        streamedRef.current += decoder.decode(value, { stream: true })
        chunkCount += 1
        const progress = Math.min(96, 16 + chunkCount * 4)
        const activeSection = inferEditActiveSection(progress)

        flushEditPreview()
        setGeneration((current) => {
          if (current.progress === progress && current.activeSection === activeSection) return current
          return { isStreaming: true, progress, activeSection }
        })
      }

      const finalMarkdown = cleanMarkdown(streamedRef.current) || input.currentMarkdown
      setDocument((current) => ({
        ...current,
        title: input.title,
        markdown: finalMarkdown,
        sections: extractSections(finalMarkdown, false),
      }))
      setGeneration({
        isStreaming: false,
        progress: 100,
        activeSection: "Edit applied",
      })
      streamModeRef.current = "idle"
    } catch (error) {
      if (input.abortController.signal.aborted) return

      const message = error instanceof Error ? error.message : "Documentation edit failed"
      console.error(message)
      setGeneration({ isStreaming: false, progress: 0, activeSection: "Edit failed" })
      streamModeRef.current = "idle"
    }
  }, [])

  const generate = useCallback(async (input: string | DocumentationGenerateInput) => {
    abortRef.current?.abort()
    const abortController = new AbortController()
    abortRef.current = abortController
    streamedRef.current = ""
    streamModeRef.current = "generate"

    const payload =
      typeof input === "string"
        ? { source: input, files: [], templateId: null }
        : { source: input.source, files: input.files ?? [], templateId: input.templateId ?? null }

    if (
      shouldEditCurrentDocument({
        instruction: payload.source,
        currentMarkdown: document.markdown,
        hasFiles: Boolean(payload.files.length),
        templateId: payload.templateId,
      })
    ) {
      await editCurrentDocument({
        instruction: payload.source,
        currentMarkdown: document.markdown,
        source: document.source,
        kind: document.kind,
        title: document.title,
        abortController,
      })
      return
    }

    const sourceForAnalysis = buildSourceForAnalysis(payload.source, payload.files)
    const kind = inferSourceKind(sourceForAnalysis)
    const title = buildTitle(kind, sourceForAnalysis)

    setDocument((current) => ({ ...current, title, source: sourceForAnalysis, kind }))
    setGeneration({ isStreaming: true, progress: 8, activeSection: "Rainfall is gathering context" })

    try {
      const response = await fetch("/api/docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, kind }),
        signal: abortController.signal,
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          error: "Documentation generation failed",
        }))

        if (error.code === "TOKEN_LIMIT_REACHED") {
          setQuotaNotice({ open: true, resetsAt: error.quota?.resetsAt ?? null })
          setGeneration({
            isStreaming: false,
            progress: 0,
            activeSection: "Generation credits unavailable",
          })
          streamModeRef.current = "idle"
          return
        }

        if (error.code === "TOO_MANY_FILES") {
          setGeneration({
            isStreaming: false,
            progress: 0,
            activeSection: error.error || "Too many attached files",
          })
          streamModeRef.current = "idle"
          return
        }

        throw new Error(error.error || "Documentation generation failed")
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No documentation stream returned")

      const decoder = new TextDecoder()
      let chunkCount = 0
      let lastFlushAt = 0

      setQuotaNotice({ open: false })
      setDocument((current) => ({
        ...current,
        markdown: "",
        sections: [],
      }))

      const flushGeneratePreview = (force = false) => {
        const now = Date.now()
        if (!force && now - lastFlushAt < DOCUMENT_STREAM_FLUSH_MS) return

        lastFlushAt = now
        const currentMarkdown = cleanMarkdown(streamedRef.current)

        setDocument((current) => ({
          ...current,
          markdown: currentMarkdown,
          sections: extractSections(currentMarkdown, true),
        }))
      }

      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          const finalChunk = decoder.decode()
          if (finalChunk) {
            streamedRef.current += finalChunk
          }
          break
        }

        streamedRef.current += decoder.decode(value, { stream: true })
        chunkCount += 1
        const progress = Math.min(96, 10 + chunkCount * 3)
        const activeSection = inferActiveSection(progress)

        flushGeneratePreview()
        setGeneration((current) => {
          if (current.progress === progress && current.activeSection === activeSection) return current
          return { isStreaming: true, progress, activeSection }
        })
      }

      const finalMarkdown = cleanMarkdown(streamedRef.current) || "# Documentation\n\nRainfall returned an empty response."
      setDocument((current) => ({
        ...current,
        markdown: finalMarkdown,
        sections: extractSections(finalMarkdown, false),
      }))
      setGeneration({
        isStreaming: false,
        progress: 100,
        activeSection: "Ready",
      })
      streamModeRef.current = "idle"
    } catch (error) {
      if (abortController.signal.aborted) return

      const message = error instanceof Error ? error.message : "Documentation generation failed"
      console.error(message)
      setGeneration({ isStreaming: false, progress: 0, activeSection: "Generation failed" })
      streamModeRef.current = "idle"
    }
  }, [document.kind, document.markdown, document.source, document.title, editCurrentDocument])

  const stop = useCallback(() => {
    abortRef.current?.abort()
    const finalMarkdown = cleanMarkdown(streamedRef.current)
    if (finalMarkdown && streamModeRef.current === "generate") {
      setDocument((current) => ({
        ...current,
        markdown: finalMarkdown,
        sections: extractSections(finalMarkdown, false),
      }))
    }
    streamModeRef.current = "idle"
    setGeneration((current) => ({ ...current, isStreaming: false, activeSection: "Paused" }))
  }, [])

  const updateMarkdown = useCallback((markdown: string) => {
    setDocument((current) => ({ ...current, markdown }))
  }, [])

  const loadMarkdown = useCallback((markdown: string, source = "") => {
    setDocument({
      id: "doc-current",
      title: buildTitle("general", source || markdown),
      source,
      kind: "general",
      markdown,
      sections: extractSections(markdown, false),
    })
    setGeneration({
      isStreaming: false,
      progress: 100,
      activeSection: "Ready",
    })
  }, [])

  const dismissQuotaNotice = useCallback(() => {
    setQuotaNotice((current) => ({ ...current, open: false }))
  }, [])

  return {
    document,
    generation,
    quotaNotice,
    dismissQuotaNotice,
    generate,
    loadMarkdown,
    stop,
    updateMarkdown,
  }
}

function buildSourceForAnalysis(source: string, files: DocumentationGenerateInput["files"]) {
  const fileText = files?.map((file) => `${file.name}\n${file.content}`).join("\n\n") ?? ""
  return [source, fileText].filter((part) => part.trim()).join("\n\n")
}

function inferActiveSection(progress: number) {
  if (progress < 20) return "Mapping source"
  if (progress < 44) return "Drafting overview"
  if (progress < 68) return "Building reference"
  if (progress < 88) return "Adding examples"
  return "Polishing"
}

function inferEditActiveSection(progress: number) {
  if (progress < 30) return "Reading current document"
  if (progress < 62) return "Applying requested edit"
  if (progress < 88) return "Preserving structure"
  return "Polishing edit"
}

function buildTitle(kind: WorkspaceDocument["kind"], input: string) {
  const readableKind: Record<WorkspaceDocument["kind"], string> = {
    api: "API Reference",
    react: "Component Documentation",
    sql: "Database Schema Guide",
    folder: "Repository Architecture",
    workflow: "Workflow Runbook",
    service: "Service Documentation",
    general: "Technical Documentation",
  }
  const firstLine = input
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean)

  if (!firstLine) return readableKind[kind]

  const cleaned = firstLine.replace(/[{}()[\];]/g, " ").replace(/\s+/g, " ").slice(0, 42)

  return `${readableKind[kind]}: ${cleaned}`
}

function extractSections(markdown: string, isStreaming: boolean) {
  return markdown
    .split("\n")
    .filter((line) => /^#{1,3}\s+/.test(line))
    .map((line, index, headings) => ({
      id: `section-${index}`,
      title: line.replace(/^#{1,3}\s+/, "").trim(),
      status: isStreaming && index === headings.length - 1 ? ("streaming" as const) : ("ready" as const),
    }))
}
