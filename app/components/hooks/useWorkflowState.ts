import { useState, useRef, useCallback, useEffect } from "react"
import type { ChatImageAttachment, ChatMessage, Tool } from "@/app/components/workflow/types/workflow"
import { isVisualTool } from "@/app/components/lib/tools"

type SendOptions = {
  ignoreTool?: boolean
}

type QuotaNoticeState = {
  open: boolean
  resetsAt?: string | null
}

const MAX_CHAT_MEMORY_MESSAGES = 40
const MAX_VISUAL_MEMORY_MESSAGES = 8
const MAX_IMAGE_ATTACHMENTS = 4
const MAX_IMAGE_ATTACHMENT_BYTES = 3 * 1024 * 1024
const MAX_IMAGE_ATTACHMENT_TOTAL_BYTES = 12 * 1024 * 1024
const SUPPORTED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"])

function isFutureToolInstruction(text: string) {
  const normalized = text.toLowerCase()

  return (
    normalized.includes("next message") ||
    normalized.includes("next prompt") ||
    normalized.includes("whenever i ask") ||
    normalized.includes("when i ask") ||
    normalized.includes("when i say") ||
    normalized.includes("later when") ||
    normalized.includes("in my next")
  )
}

function createAttachmentId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function readImageFile(file: File): Promise<ChatImageAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read image."))
        return
      }

      resolve({
        id: createAttachmentId(),
        name: file.name || "pasted-image",
        type: file.type,
        size: file.size,
        dataUrl: reader.result,
      })
    }

    reader.onerror = () => reject(reader.error ?? new Error("Could not read image."))
    reader.readAsDataURL(file)
  })
}

function getFileAttachmentKey(file: File) {
  return `${file.name || "pasted-image"}:${file.type}:${file.size}`
}

function getAttachmentKey(attachment: ChatImageAttachment) {
  return `${attachment.name}:${attachment.type}:${attachment.size}`
}

function getAttachmentHistoryText(attachments?: ChatImageAttachment[]) {
  if (!attachments?.length) return ""

  return attachments
    .map((attachment, index) => `[Attached image ${index + 1} omitted from history: ${attachment.name}]`)
    .join("\n")
}

function buildUserContent(text: string, attachments: ChatImageAttachment[]) {
  if (!attachments.length) return text

  return [
    { type: "text" as const, text },
    ...attachments.map((attachment) => ({
      type: "image_url" as const,
      image_url: {
        url: attachment.dataUrl,
        detail: "high" as const,
      },
    })),
  ]
}

function getLatestImageMessageIndex(messages: ChatMessage[]) {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (message.role === "user" && message.attachments?.length) return index
  }

  return -1
}

/**
 * Manages chat messages, streaming API calls, and tool selection.
 * Extracted from the main component for clean separation of concerns.
 */
export function useWorkflowState() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [attachments, setAttachments] = useState<ChatImageAttachment[]>([])
  const [attachmentError, setAttachmentError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeTool, setActiveTool] = useState<Tool | null>(null)
  const [quotaNotice, setQuotaNotice] = useState<QuotaNoticeState>({ open: false })

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fullTextRef = useRef("")
  const abortRef = useRef<AbortController | null>(null)

  const addImageFiles = useCallback(async (fileList: File[] | FileList) => {
    const files = Array.from(fileList)
    if (!files.length) return

    const openSlots = MAX_IMAGE_ATTACHMENTS - attachments.length
    if (openSlots <= 0) {
      setAttachmentError(`Attach up to ${MAX_IMAGE_ATTACHMENTS} images per message.`)
      return
    }

    const imageFiles: File[] = []
    let nextError: string | null = null
    const currentBytes = attachments.reduce((total, attachment) => total + attachment.size, 0)
    const seenAttachmentKeys = new Set(attachments.map(getAttachmentKey))
    let selectedBytes = 0

    for (const file of files) {
      if (!SUPPORTED_IMAGE_TYPES.has(file.type)) {
        nextError = "Use PNG, JPEG, WebP, or GIF images."
        continue
      }

      if (file.size > MAX_IMAGE_ATTACHMENT_BYTES) {
        nextError = `Images must be ${formatBytes(MAX_IMAGE_ATTACHMENT_BYTES)} or smaller.`
        continue
      }

      if (currentBytes + selectedBytes + file.size > MAX_IMAGE_ATTACHMENT_TOTAL_BYTES) {
        nextError = `Images can use up to ${formatBytes(MAX_IMAGE_ATTACHMENT_TOTAL_BYTES)} per message.`
        continue
      }

      const attachmentKey = getFileAttachmentKey(file)
      if (seenAttachmentKeys.has(attachmentKey)) {
        nextError = "That image is already attached."
        continue
      }

      imageFiles.push(file)
      seenAttachmentKeys.add(attachmentKey)
      selectedBytes += file.size
    }

    const filesToRead = imageFiles.slice(0, openSlots)
    if (imageFiles.length > openSlots) {
      nextError = `Attach up to ${MAX_IMAGE_ATTACHMENTS} images per message.`
    }

    if (!filesToRead.length) {
      setAttachmentError(nextError)
      return
    }

    try {
      const nextAttachments = await Promise.all(filesToRead.map(readImageFile))
      setAttachments((current) => [...current, ...nextAttachments].slice(0, MAX_IMAGE_ATTACHMENTS))
      setAttachmentError(nextError)
    } catch (error) {
      setAttachmentError(error instanceof Error ? error.message : "Could not attach image.")
    }
  }, [attachments])

  const removeAttachment = useCallback((id: string) => {
    setAttachments((current) => current.filter((attachment) => attachment.id !== id))
    setAttachmentError(null)
  }, [])

  const clearAttachmentError = useCallback(() => {
    setAttachmentError(null)
  }, [])

  const send = useCallback(async (overrideText?: string, options?: SendOptions) => {
    const text = (overrideText ?? input).trim()
    const outgoingAttachments = attachments
    if ((!text && outgoingAttachments.length === 0) || loading) return

    abortRef.current?.abort()
    const abortController = new AbortController()
    abortRef.current = abortController

    const promptText = text || "Analyze the attached image."
    const tool = options?.ignoreTool || isFutureToolInstruction(promptText) ? null : activeTool
    const userContentText = tool ? tool.prompt(promptText) : promptText
    const userContent = buildUserContent(userContentText, outgoingAttachments)
    const displayContent = text

    const memoryWindow = tool && isVisualTool(tool.id) ? MAX_VISUAL_MEMORY_MESSAGES : MAX_CHAT_MEMORY_MESSAGES
    const memoryMessages = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .filter((m) => (m.content.trim() || m.attachments?.length) && !m.isStreaming)
      .slice(-memoryWindow)
    const latestImageMessageIndex = outgoingAttachments.length === 0 ? getLatestImageMessageIndex(memoryMessages) : -1
    const historyMessages = memoryMessages
      .map((m, index) => {
        const text = m.content.trim()
        const shouldResendImage = index === latestImageMessageIndex && m.role === "user" && Boolean(m.attachments?.length)
        const content = shouldResendImage
          ? buildUserContent(text || "Use this image for the follow-up question.", m.attachments ?? [])
          : [
              text,
              getAttachmentHistoryText(m.attachments),
            ].filter(Boolean).join("\n\n")

        return { role: m.role, content }
      })

    const visualMode = tool ? isVisualTool(tool.id) : false

    setInput("")
    setAttachments([])
    setAttachmentError(null)
    // setActiveTool(null)
    setMessages((m) => [...m, { role: "user", content: displayContent, attachments: outgoingAttachments }])
    setLoading(true)
    fullTextRef.current = ""
    setMessages((m) => [...m, { role: "assistant", content: "", isStreaming: true, responseMode: visualMode ? "visual" : "chat" }])
    setActiveTool(null)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visualMode,
          messages: [...historyMessages, { role: "user", content: userContent }],
        }),
        signal: abortController.signal,
      })

      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: `Request failed: ${res.status}` }))

        if (error.code === "TOKEN_LIMIT_REACHED") {
          setQuotaNotice({ open: true, resetsAt: error.quota?.resetsAt ?? null })
          setMessages((m) => m.filter((_, i) => i !== m.length - 1))
          return
        }

        if (error.code === "CONTENT_POLICY_BLOCKED") {
          const message = typeof error.error === "string"
            ? error.error
            : "I can't process that message because it was flagged by the AI provider's safety checks. Please rephrase it and try again."

          setMessages((current) => {
            const withoutAssistantPlaceholder = current.slice(0, -1)
            const withoutBlockedUser = withoutAssistantPlaceholder.slice(0, -1)

            return [
              ...withoutBlockedUser,
              {
                role: "assistant",
                content: message,
                isStreaming: false,
                responseMode: "chat",
              },
            ]
          })
          return
        }

        throw new Error(error.error || `Request failed: ${res.status}`)
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error("No response stream")

      setQuotaNotice({ open: false })

      const decoder = new TextDecoder()
      let fullText = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        fullText += decoder.decode(value, { stream: true })
        fullTextRef.current = fullText
        setMessages((m) =>
          m.map((msg, i) =>
            i === m.length - 1 ? { ...msg, content: fullText, isStreaming: true } : msg
          )
        )
      }

      const finalText = fullTextRef.current
      setMessages((m) =>
        m.map((msg, i) =>
          i === m.length - 1
            ? { ...msg, content: finalText || "No response.", isStreaming: false }
            : msg
        )
      )
    } catch (err: unknown) {
      if (abortController.signal.aborted) {
        const finalText = fullTextRef.current
        setMessages((m) =>
          m.map((msg, i) =>
            i === m.length - 1
              ? { ...msg, content: finalText || "Stopped.", isStreaming: false }
              : msg
          )
        )
        return
      }

      const message = err instanceof Error ? err.message : "Unknown error"
      setMessages((m) =>
        m.map((msg, i) =>
          i === m.length - 1 ? { ...msg, content: `Error: ${message}`, isStreaming: false } : msg
        )
      )
    } finally {
      if (abortRef.current === abortController) {
        abortRef.current = null
      }
      setLoading(false)
    }
  }, [input, attachments, loading, activeTool, messages])

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const handleToolSelect = useCallback((tool: Tool) => {
    setActiveTool(tool)
    textareaRef.current?.focus()
  }, [])

  const dismissQuotaNotice = useCallback(() => {
    setQuotaNotice((current) => ({ ...current, open: false }))
  }, [])

  useEffect(() => {
    if (typeof window === "undefined") return

    window.localStorage.removeItem("rainfall-chat-history-v1")
  }, [])

  return {
    messages,
    input,
    setInput,
    attachments,
    attachmentError,
    addImageFiles,
    removeAttachment,
    clearAttachmentError,
    loading,
    activeTool,
    setActiveTool,
    quotaNotice,
    dismissQuotaNotice,
    textareaRef,
    send,
    stop,
    handleToolSelect,
  }
}
