"use client"

import { useCallback, useRef, useState } from "react"

import { inferSourceKind } from "@/ai/documentation-generator"
import { cleanMarkdown } from "@/lib/clean-markdown"
import type { GenerationState, WorkspaceDocument } from "@/types/documentation"

const initialMarkdown = `# Untitled Technical Documentation

## Start Here
Paste implementation details, routes, schemas, components, folder trees, or architecture notes into the AI panel. The workspace will generate a structured reference and stream it directly into this editor.

## Draft Notes
- Use \`/\` inside the editor for block commands.
- Export or copy the resulting Markdown when the document is ready.
`

export function useDocumentStream() {
  const abortRef = useRef<AbortController | null>(null)
  const streamedRef = useRef("")
  const [document, setDocument] = useState<WorkspaceDocument>({
    id: "doc-current",
    title: "Untitled Technical Documentation",
    source: "",
    kind: "general",
    markdown: initialMarkdown,
    sections: [],
  })
  const [generation, setGeneration] = useState<GenerationState>({
    isStreaming: false,
    progress: 0,
    activeSection: "Idle",
  })

  const generate = useCallback(async (source: string) => {
    abortRef.current?.abort()
    const abortController = new AbortController()
    abortRef.current = abortController
    streamedRef.current = ""

    const kind = inferSourceKind(source)
    const title = buildTitle(kind, source)

    setDocument((current) => ({
      ...current,
      title,
      source,
      kind,
      markdown: "",
      sections: [],
    }))
    setGeneration({ isStreaming: true, progress: 8, activeSection: "Generating with OpenAI" })

    try {
      const response = await fetch("/api/docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, kind }),
        signal: abortController.signal,
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: "Documentation generation failed" }))
        throw new Error(error.error || "Documentation generation failed")
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No documentation stream returned")

      const decoder = new TextDecoder()
      let chunkCount = 0

      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          const finalChunk = decoder.decode()
          if (finalChunk) {
            streamedRef.current = cleanMarkdown(streamedRef.current + finalChunk)
          }
          break
        }

        streamedRef.current = cleanMarkdown(streamedRef.current + decoder.decode(value, { stream: true }))
        chunkCount += 1
        const progress = Math.min(96, 10 + chunkCount * 3)
        const activeSection = inferActiveSection(progress)
        const currentMarkdown = streamedRef.current

        setDocument((current) => ({
          ...current,
          markdown: currentMarkdown,
          sections: extractSections(currentMarkdown, true),
        }))
        setGeneration((current) => {
          if (current.progress === progress && current.activeSection === activeSection) return current
          return { isStreaming: true, progress, activeSection }
        })
      }

      const finalMarkdown = streamedRef.current || "# Documentation\n\nOpenAI returned an empty response."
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
    } catch (error) {
      if (abortController.signal.aborted) return

      const message = error instanceof Error ? error.message : "Documentation generation failed"
      setDocument((current) => ({
        ...current,
        markdown: `# Documentation generation failed\n\n${message}`,
      }))
      setGeneration({ isStreaming: false, progress: 0, activeSection: "Failed" })
    }
  }, [])

  const stop = useCallback(() => {
    abortRef.current?.abort()
    const finalMarkdown = streamedRef.current
    if (finalMarkdown) {
      setDocument((current) => ({
        ...current,
        markdown: finalMarkdown,
        sections: extractSections(finalMarkdown, false),
      }))
    }
    setGeneration((current) => ({ ...current, isStreaming: false, activeSection: "Paused" }))
  }, [])

  const updateMarkdown = useCallback((markdown: string) => {
    setDocument((current) => ({ ...current, markdown }))
  }, [])

  return {
    document,
    generation,
    generate,
    stop,
    updateMarkdown,
  }
}

function inferActiveSection(progress: number) {
  if (progress < 20) return "Mapping source"
  if (progress < 44) return "Drafting overview"
  if (progress < 68) return "Building reference"
  if (progress < 88) return "Adding examples"
  return "Polishing"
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