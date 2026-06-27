import { useState, useRef, useCallback, useEffect } from "react"
import type { ChatMessage, Tool } from "@/app/components/workflow/types/workflow"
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

/**
 * Manages chat messages, streaming API calls, and tool selection.
 * Extracted from the main component for clean separation of concerns.
 */
export function useWorkflowState() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [activeTool, setActiveTool] = useState<Tool | null>(null)
  const [quotaNotice, setQuotaNotice] = useState<QuotaNoticeState>({ open: false })

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fullTextRef = useRef("")
  const abortRef = useRef<AbortController | null>(null)

  const send = useCallback(async (overrideText?: string, options?: SendOptions) => {
    const text = (overrideText ?? input).trim()
    if (!text || loading) return

    abortRef.current?.abort()
    const abortController = new AbortController()
    abortRef.current = abortController

    const tool = options?.ignoreTool || isFutureToolInstruction(text) ? null : activeTool
    const userContent = tool ? tool.prompt(text) : text
    const displayContent = text

    const memoryWindow = tool && isVisualTool(tool.id) ? MAX_VISUAL_MEMORY_MESSAGES : MAX_CHAT_MEMORY_MESSAGES
    const historyMessages = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .filter((m) => m.content.trim() && !m.isStreaming)
      .slice(-memoryWindow)
      .map((m) => ({ role: m.role, content: m.content }))

    const visualMode = tool ? isVisualTool(tool.id) : false

    setInput("")
    // setActiveTool(null)
    setMessages((m) => [...m, { role: "user", content: displayContent }])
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
  }, [input, loading, activeTool, messages])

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
