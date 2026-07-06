"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { ArrowUp, CloudRain, FileText, ImagePlus, Network, Plus, Square, Workflow, X } from "lucide-react"
import { useWorkflowState } from "@/app/components/hooks/useWorkflowState"
import { isDocsTool, isVisualTool, TOOLS } from "@/app/components/lib/tools"
import { parseFlowJSON } from "@/app/components/lib/flowParser"
import {
  classifyDocumentIntentLocally,
  shouldUseLocalDecision,
  type DocumentIntentDecision,
} from "@/app/components/lib/documentIntent"

const MessageContent = dynamic(
  () => import("@/app/components/MessageContent").then((module) => module.MessageContent),
  { ssr: false },
)
const MentorMenu = dynamic(
  () => import("@/app/components/workflow/MentorMenu").then((module) => module.MentorMenu),
  { ssr: false },
)
const QuotaNotificationCard = dynamic(
  () => import("@/workspace/QuotaNotificationCard").then((module) => module.QuotaNotificationCard),
  { ssr: false },
)

const SUGGESTED_PROMPTS = [
  { label: "Map a system", prompt: "Visualize a JWT auth flow", icon: Network, toolId: "visualize", requiresCrmScan: false },
  { label: "Use CRM context", prompt: "Write a Zoho function using my CRM API names", icon: Workflow, requiresCrmScan: true },
  { label: "Audit fields", prompt: "Which CRM fields are required for Deals?", icon: FileText, requiresCrmScan: true },
  { label: "Explain code", prompt: "Explain middleware chains", icon: CloudRain, requiresCrmScan: false },
]

const availableTools = TOOLS.flatMap((category) => category.items)

function formatAttachmentSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

type RequirementInputProps = {
  onOpenDocs: (source: string) => void
  theme?: "dark" | "light"
}

export default function RequirementInput({ onOpenDocs, theme = "dark" }: RequirementInputProps) {
  const {
    messages, input, setInput, loading,
    attachments, attachmentError, addImageFiles, removeAttachment, clearAttachmentError,
    activeTool, setActiveTool,
    quotaNotice, dismissQuotaNotice,
    textareaRef, send, stop, handleToolSelect,
  } = useWorkflowState()

  const [menuOpen, setMenuOpen] = useState(false)
  const [classifyingIntent, setClassifyingIntent] = useState(false)
  const [hasCrmSnapshot, setHasCrmSnapshot] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const isAutoScrollEnabledRef = useRef(true)
  const plusRef = useRef<HTMLButtonElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)

  const isVisual = activeTool ? isVisualTool(activeTool.id) : false
  const isLight = theme === "light"
  const canSend = input.trim().length > 0 || attachments.length > 0
  const palette = {
    pageBg: isLight
      ? "linear-gradient(180deg, #f8fbff 0%, #f4f8fb 58%, #eef5f8 100%)"
      : "linear-gradient(180deg, #0a0d13 0%, #080910 52%, #090b10 100%)",
    text: isLight ? "#0f172a" : "#e8e8ed",
    muted: isLight ? "rgba(15,23,42,0.58)" : "rgba(255,255,255,0.42)",
    strongMuted: isLight ? "rgba(15,23,42,0.72)" : "rgba(255,255,255,0.55)",
    panelBg: isLight ? "rgba(255,255,255,0.9)" : "rgba(10,13,19,0.95)",
    border: isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.1)",
    softBorder: isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.07)",
    inputBg: isLight ? "rgba(255,255,255,0.78)" : "rgba(255,255,255,0.05)",
    buttonBg: isLight ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.05)",
    buttonText: isLight ? "rgba(15,23,42,0.62)" : "rgba(255,255,255,0.58)",
    userBubble: isLight ? "rgba(15,23,42,0.055)" : "rgba(255,255,255,0.06)",
  }

  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return

    function updateAutoScrollState() {
      const currentScroller = scrollRef.current
      if (!currentScroller) return

      const distanceFromBottom =
        currentScroller.scrollHeight - currentScroller.scrollTop - currentScroller.clientHeight
      isAutoScrollEnabledRef.current = distanceFromBottom < 80
    }

    updateAutoScrollState()
    scroller.addEventListener("scroll", updateAutoScrollState, { passive: true })

    return () => {
      scroller.removeEventListener("scroll", updateAutoScrollState)
    }
  }, [])

  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller || !isAutoScrollEnabledRef.current) return

    const latestMessage = messages[messages.length - 1]
    const latestIsGraph =
      latestMessage?.role === "assistant" &&
      latestMessage.responseMode === "visual" &&
      Boolean(parseFlowJSON(latestMessage.content))

    if (latestIsGraph) {
      scroller.querySelector("[data-flow-message='true']")?.scrollIntoView({
        behavior: latestMessage?.isStreaming ? "auto" : "smooth",
        block: "start",
      })
      return
    }

    scroller.scrollTo({ top: scroller.scrollHeight, behavior: latestMessage?.isStreaming ? "auto" : "smooth" })
  }, [messages])

  useEffect(() => {
    if (!input && textareaRef.current) {
      textareaRef.current.style.height = "auto"
    }
  }, [input, textareaRef])

  useEffect(() => {
    let active = true

    async function loadCrmSnapshotStatus() {
      try {
        const response = await fetch("/api/integrations/zoho/snapshot", { cache: "no-store" })
        const data = (await response.json().catch(() => ({}))) as { hasSnapshot?: boolean }

        if (active) setHasCrmSnapshot(Boolean(response.ok && data.hasSnapshot))
      } catch {
        if (active) setHasCrmSnapshot(false)
      }
    }

    void loadCrmSnapshotStatus()

    return () => {
      active = false
    }
  }, [])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const files = Array.from(e.clipboardData.files)
    const sourceFiles = files.length
      ? files
      : Array.from(e.clipboardData.items)
          .filter((item) => item.kind === "file")
          .map((item) => item.getAsFile())
          .filter((file): file is File => Boolean(file))
    const imageFiles = sourceFiles
      .filter((file) => file.type.startsWith("image/"))
      .filter((file, index, list) =>
        list.findIndex((candidate) =>
          candidate.name === file.name &&
          candidate.size === file.size &&
          candidate.type === file.type &&
          candidate.lastModified === file.lastModified
        ) === index
      )
    if (!imageFiles.length) return

    e.preventDefault()
    void addImageFiles(imageFiles)
  }

  function handleImageInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.length) {
      void addImageFiles(e.target.files)
    }

    e.target.value = ""
  }

  async function handleSend() {
    const text = input.trim()
    if (!canSend || loading || classifyingIntent) return

    if (attachments.length > 0 && activeTool && isDocsTool(activeTool.id)) {
      setActiveTool(null)
      send(text, { ignoreTool: true })
      return
    }

    if (activeTool && isDocsTool(activeTool.id)) {
      const intent = await resolveDocumentIntent(text)

      if (intent.route !== "documentation" || intent.confidence < 0.72) {
        setActiveTool(null)
        send(text, { ignoreTool: true })
        return
      }

      setInput("")
      setActiveTool(null)
      onOpenDocs(text)
      return
    }

    send()
  }

  function handleSuggestionClick(prompt: string, toolId?: string) {
    const tool = toolId ? availableTools.find((item) => item.id === toolId) : null

    setInput(prompt)
    if (tool) handleToolSelect(tool)
    else setActiveTool(null)

    textareaRef.current?.focus()
  }

  async function resolveDocumentIntent(text: string): Promise<DocumentIntentDecision> {
    const localDecision = classifyDocumentIntentLocally(text)
    if (shouldUseLocalDecision(localDecision)) return localDecision

    setClassifyingIntent(true)

    try {
      const response = await fetch("/api/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: text }),
      })

      if (!response.ok) throw new Error("Intent classifier failed")

      return (await response.json()) as DocumentIntentDecision
    } catch {
      return {
        route: "chat",
        confidence: 0,
        docType: "unknown",
        reason: "Intent classification failed, so the request was handled as chat.",
        source: "fallback",
      }
    } finally {
      setClassifyingIntent(false)
    }
  }

  return (
    <div className={isLight ? "rfi-shell rfi-light" : "rfi-shell rfi-dark"} style={{
      display: "flex", flexDirection: "column", height: "100%", maxHeight: "100%",
      background: palette.pageBg,
      fontFamily: "var(--font-poppins), 'SF Pro Text', -apple-system, system-ui, sans-serif",
      color: palette.text,
      position: "relative", overflow: "hidden",
    }}>

      {/* ── Header ── */}
      {/* <header style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "14px 20px 12px",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(12px)",
        background: "rgba(10,13,19,0.88)",
        flexShrink: 0, zIndex: 10,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 9,
          background: "linear-gradient(135deg, rgba(34,211,238,0.18) 0%, rgba(245,158,11,0.12) 100%)",
          border: "1px solid rgba(34,211,238,0.28)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#67e8f9", flexShrink: 0,
          boxShadow: "0 0 16px rgba(34,211,238,0.12)",
        }}>
          <Sparkles size={15} strokeWidth={1.8} />
        </div>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: "#f6f8fb", letterSpacing: "0" }}>
            Engineering Mentor
          </div>
          <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.34)", letterSpacing: "0" }}>
            Graph-powered - AI-assisted
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            fontSize: 11, color: "rgba(103,232,249,0.72)",
            background: "rgba(34,211,238,0.08)",
            border: "1px solid rgba(34,211,238,0.16)",
            borderRadius: 8, padding: "5px 10px",
          }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 6px #4ade80" }} />
            ChatGPT 5.5
          </div>
        </div>
      </header> */}

      {/* ── Messages ── */}
      <div ref={scrollRef} className="rfi-scroll" style={{
        flex: 1, overflowY: "auto", padding: "24px 24px 10px",
        scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.08) transparent",
      }}>
        {/* Empty state */}
        {messages.length === 0 && (
          <div className="rfi-empty-state" style={{ minHeight: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, textAlign: "center", padding: "40px 20px" }}>
            <div className="rfi-empty-mark" style={{
              width: 62, height: 62, borderRadius: 16,
              background: isLight ? "linear-gradient(135deg, rgba(14,165,233,0.13), rgba(16,185,129,0.1))" : "linear-gradient(135deg, rgba(34,211,238,0.18), rgba(16,185,129,0.1))",
              border: `1px solid ${isLight ? "rgba(14,165,233,0.22)" : "rgba(34,211,238,0.24)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#67e8f9", boxShadow: isLight ? "0 18px 50px rgba(14,165,233,0.12)" : "0 0 42px rgba(34,211,238,0.12)",
            }}>
              <RainfallAvatar size={31} iconSize={27} dotSize={6} />
            </div>
            <div className="rfi-empty-copy">
              <p style={{
                margin: "0 0 8px",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: isLight ? "rgba(8,145,178,0.72)" : "rgba(103,232,249,0.62)",
              }}>
                Rainfall workspace
              </p>
              <h2 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 750, color: palette.text, letterSpacing: "0" }}>
                Ask, map, or document your system
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: palette.muted, lineHeight: 1.7, maxWidth: 520 }}>
                Bring code, CRM metadata, process notes, or a rough idea. Rainfall turns it into answers, diagrams, and documentation your team can use.
              </p>
            </div>
            <div className="rfi-suggestion-grid" style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 10,
              width: "100%",
              maxWidth: 660,
              marginTop: 4,
            }}>
              {SUGGESTED_PROMPTS.filter((item) => !item.requiresCrmScan || hasCrmSnapshot).map(({ label, prompt, icon: Icon, toolId }) => (
                <button
                  className="rfi-suggestion-card"
                  key={prompt}
                  onClick={() => handleSuggestionClick(prompt, toolId)}
                  style={{
                    minHeight: 82,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "14px 15px",
                    borderRadius: 12,
                    fontSize: 12.5,
                    background: isLight ? "rgba(255,255,255,0.78)" : "rgba(255,255,255,0.026)",
                    border: `1px solid ${isLight ? "rgba(15,23,42,0.1)" : "rgba(255,255,255,0.075)"}`,
                    color: palette.buttonText,
                    cursor: "pointer",
                    boxShadow: "none",
                    transition: "background 260ms var(--rfi-ease), border-color 260ms var(--rfi-ease), color 260ms var(--rfi-ease), transform 260ms var(--rfi-ease)",
                    textAlign: "left",
                  }}
                  onMouseEnter={(e) => { const el = e.currentTarget; el.style.background = isLight ? "rgba(236,254,255,0.8)" : "rgba(34,211,238,0.055)"; el.style.borderColor = "rgba(34,211,238,0.26)"; el.style.color = "#67e8f9"; el.style.transform = "translateY(-1px)" }}
                  onMouseLeave={(e) => { const el = e.currentTarget; el.style.background = isLight ? "rgba(255,255,255,0.78)" : "rgba(255,255,255,0.026)"; el.style.borderColor = isLight ? "rgba(15,23,42,0.1)" : "rgba(255,255,255,0.075)"; el.style.color = palette.buttonText; el.style.transform = "translateY(0)" }}
                >
                  <span style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: isLight ? "rgba(14,165,233,0.1)" : "rgba(34,211,238,0.075)",
                    border: `1px solid ${isLight ? "rgba(14,165,233,0.18)" : "rgba(34,211,238,0.16)"}`,
                    color: "#67e8f9",
                  }}>
                    <Icon size={17} strokeWidth={1.9} />
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", marginBottom: 4, fontWeight: 700, color: isLight ? "rgba(15,23,42,0.9)" : "rgba(255,255,255,0.9)" }}>
                      {label}
                    </span>
                    <span style={{ display: "block", lineHeight: 1.45, color: isLight ? "rgba(15,23,42,0.58)" : "rgba(255,255,255,0.56)" }}>{prompt}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message list */}
        {messages.map((msg, i) => (
          <div key={i} className="rfi-message-row" style={{
            display: "flex", gap: 10, marginBottom: 20,
            flexDirection: msg.role === "user" ? "row-reverse" : "row",
            alignItems: "flex-start",
            minWidth: 0,
          }}>
            {/* Bubble */}
          <div
  className={msg.role === "user" ? "rfi-user-bubble" : "rfi-assistant-bubble"}
  style={{
    width: msg.role === "user" ? "fit-content" : "100%",
    maxWidth: msg.role === "user"
      ? (msg.attachments?.length ? "min(88%, 34rem)" : "min(82%, 42rem)")
      : "100%",
    minWidth: 0,
    background: msg.role === "user"
      ? (isLight ? "linear-gradient(135deg, rgba(255,255,255,0.98), rgba(248,250,252,0.9))" : "linear-gradient(135deg, rgba(30,41,59,0.96), rgba(15,23,42,0.9))")
      : "transparent",
    border: msg.role === "user" ? `1px solid ${isLight ? "rgba(15,23,42,0.11)" : "rgba(148,163,184,0.18)"}` : "none",
    borderRadius: msg.role === "user" ? "18px 18px 7px 18px" : 0,
    padding: msg.role === "user" ? (msg.attachments?.length ? 8 : "11px 15px") : 0,
    boxShadow: msg.role === "user" ? (isLight ? "0 14px 34px rgba(15,23,42,0.08)" : "0 18px 40px rgba(0,0,0,0.28)") : "none",
    backdropFilter: msg.role === "user" ? "blur(14px)" : undefined,
  }}
  data-flow-message={
    msg.role === "assistant" && msg.responseMode === "visual" && Boolean(parseFlowJSON(msg.content))
      ? "true"
      : undefined
  }
>
  {msg.isStreaming && !msg.content ? (
    <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "3px 0 4px" }}>
      <div
        aria-hidden
        style={{
          position: "relative",
          width: 26,
          height: 22,
          color: "#67e8f9",
        }}
      >
        <CloudRain size={22} strokeWidth={1.8} />
        {[0, 1, 2].map((j) => (
          <span
            key={j}
            style={{
              position: "absolute",
              left: 7 + j * 5,
              top: 13,
              width: 2,
              height: 7,
              borderRadius: 2,
              background: j === 1 ? "#67e8f9" : "rgba(103,232,249,0.55)",
              animation: `rainfallDrop 1s ease-in ${j * 0.14}s infinite`,
            }}
          />
        ))}
      </div>
      <span style={{ fontSize: 13, color: isLight ? "rgba(15,23,42,0.54)" : "rgba(226,232,240,0.58)", fontWeight: 600 }}>
        Raining...
      </span>
      <style>{`
        @keyframes rainfallDrop {
          0% {
            opacity: 0;
            transform: translateY(-3px);
          }
          35% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translateY(8px);
          }
        }
      `}</style>
    </div>
  ) : msg.role === "user" ? (
    <div style={{ display: "flex", flexDirection: "column", gap: msg.content && msg.attachments?.length ? 10 : 0, minWidth: 0 }}>
      {msg.attachments?.length ? (
        <div
          className="rfi-message-attachments"
          style={{
            display: "grid",
            gridTemplateColumns: msg.attachments.length === 1 ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))",
            gap: 7,
            width: "100%",
            maxWidth: msg.attachments.length === 1 ? "min(100%, 360px)" : "min(100%, 340px)",
          }}
        >
          {msg.attachments.map((attachment) => (
            <figure
              key={attachment.id}
              className="rfi-message-attachment"
              style={{
                margin: 0,
                position: "relative",
                overflow: "hidden",
                borderRadius: 12,
                border: `1px solid ${isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.12)"}`,
                background: isLight ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.05)",
                boxShadow: isLight ? "0 10px 24px rgba(15,23,42,0.08)" : "0 14px 34px rgba(0,0,0,0.26)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={attachment.dataUrl}
                alt={attachment.name || "Attached image"}
                style={{
                  width: "100%",
                  height: msg.attachments && msg.attachments.length > 1 ? 150 : "auto",
                  maxHeight: msg.attachments && msg.attachments.length > 1 ? 150 : 320,
                  minHeight: msg.attachments && msg.attachments.length > 1 ? 150 : 96,
                  objectFit: msg.attachments && msg.attachments.length > 1 ? "cover" : "contain",
                  background: isLight ? "rgba(241,245,249,0.9)" : "rgba(2,6,23,0.65)",
                  display: "block",
                }}
              />
            </figure>
          ))}
        </div>
      ) : null}
      {msg.content ? (
        <div
          className="rfi-message-text"
          style={{
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            overflowWrap: "anywhere",
            lineHeight: 1.58,
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: 0,
            color: isLight ? "rgba(15,23,42,0.88)" : "rgba(248,250,252,0.9)",
          }}
        >
          {msg.content}
        </div>
      ) : null}
    </div>
  ) : (
    <MessageContent
      content={msg.content}
      isStreaming={msg.isStreaming ?? false}
      allowGraph={msg.responseMode === "visual"}
      theme={theme}
    />
  )}
</div>
          </div>
        ))}
      </div>

      <QuotaNotificationCard
        open={quotaNotice.open}
        resetsAt={quotaNotice.resetsAt}
        onDismiss={dismissQuotaNotice}
      />

      {/* ── Input area ── */}
      <div className="rfi-input-shell" style={{
        padding: "12px 24px 18px",
        borderTop: `1px solid ${palette.softBorder}`,
        background: palette.panelBg,
        backdropFilter: "blur(12px)",
        flexShrink: 0,
      }}>
        {/* Active tool pill */}
        {activeTool && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: isVisual ? "rgba(52,211,153,0.1)" : "rgba(34,211,238,0.1)",
              border: `1px solid ${isVisual ? "rgba(52,211,153,0.3)" : "rgba(34,211,238,0.3)"}`,
              borderRadius: 8, padding: "5px 9px",
              color: isVisual ? "#34d399" : "#67e8f9",
              fontSize: 12, fontWeight: 500,
            }}>
              <activeTool.icon size={12} />
              {activeTool.label}
              <button
                onClick={() => setActiveTool(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", opacity: 0.5, padding: 0, display: "flex", marginLeft: 2 }}
              >
                <X size={11} />
              </button>
            </div>
          </div>
        )}

        {attachments.length > 0 && (
          <div
            className="rfi-attachment-tray"
            style={{
              display: "flex",
              gap: 7,
              overflowX: "auto",
              padding: "0 2px 10px",
              scrollbarWidth: "thin",
            }}
          >
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="rfi-attachment-chip"
                title={`${attachment.name || "Image"} (${formatAttachmentSize(attachment.size)})`}
                style={{
                  position: "relative",
                  width: 112,
                  minWidth: 112,
                  height: 88,
                  borderRadius: 14,
                  border: `1px solid ${isLight ? "rgba(15,23,42,0.13)" : "rgba(255,255,255,0.13)"}`,
                  background: isLight ? "rgba(255,255,255,0.82)" : "rgba(255,255,255,0.06)",
                  overflow: "hidden",
                  boxShadow: isLight ? "0 8px 18px rgba(15,23,42,0.08)" : "0 12px 26px rgba(0,0,0,0.24)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={attachment.dataUrl}
                  alt={attachment.name || "Attached image"}
                  style={{
                    display: "block",
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    background: isLight ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.05)",
                  }}
                />
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: "auto 0 0",
                    padding: "18px 7px 6px",
                    background: "linear-gradient(180deg, transparent, rgba(2,6,23,0.78))",
                    color: "#fff",
                    fontSize: 10,
                    lineHeight: 1.2,
                    fontWeight: 600,
                    textShadow: "0 1px 3px rgba(0,0,0,0.45)",
                  }}
                >
                  <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {attachment.name || "Image"}
                  </span>
                  <span style={{ display: "block", opacity: 0.72, fontWeight: 500 }}>
                    {formatAttachmentSize(attachment.size)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(attachment.id)}
                  title="Remove image"
                  style={{
                    position: "absolute",
                    top: 5,
                    right: 5,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    border: `1px solid ${isLight ? "rgba(15,23,42,0.16)" : "rgba(255,255,255,0.18)"}`,
                    background: isLight ? "rgba(255,255,255,0.94)" : "rgba(2,6,23,0.82)",
                    color: isLight ? "rgba(15,23,42,0.72)" : "rgba(255,255,255,0.86)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {attachmentError && (
          <div
            role="status"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 9,
              padding: "7px 9px",
              borderRadius: 9,
              border: `1px solid ${isLight ? "rgba(220,38,38,0.18)" : "rgba(251,113,133,0.22)"}`,
              background: isLight ? "rgba(254,242,242,0.85)" : "rgba(127,29,29,0.18)",
              color: isLight ? "rgba(153,27,27,0.9)" : "rgba(254,202,202,0.92)",
              fontSize: 12,
              lineHeight: 1.4,
            }}
          >
            <span>{attachmentError}</span>
            <button
              type="button"
              onClick={clearAttachmentError}
              title="Dismiss"
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                border: "none",
                background: "transparent",
                color: "inherit",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <X size={13} />
            </button>
          </div>
        )}

        <div className="rfi-composer-row" style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            hidden
            onChange={handleImageInputChange}
          />

          {/* Tool picker and upload buttons */}
          <div className="rfi-tool-cluster" style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <button
                className="rfi-plus-button"
                ref={plusRef}
                onClick={() => setMenuOpen((o) => !o)}
                style={{
                  width: 44, height: 44, borderRadius: "50%",
                  background: menuOpen ? "rgba(34,211,238,0.15)" : (isLight ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.07)"),
                  border: `1px solid ${menuOpen ? "rgba(34,211,238,0.4)" : palette.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer",
                  color: menuOpen ? "#67e8f9" : (isLight ? "rgba(15,23,42,0.55)" : "rgba(255,255,255,0.52)"),
                  transition: "background 260ms var(--rfi-ease), border-color 260ms var(--rfi-ease), color 260ms var(--rfi-ease), transform 260ms var(--rfi-ease)",
                  flexShrink: 0,
                }}
              >
                {menuOpen ? <X size={17} /> : <Plus size={18} />}
              </button>
              <MentorMenu
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                onSelect={(tool) => { handleToolSelect(tool); setMenuOpen(false) }}
                anchorRef={plusRef as React.RefObject<HTMLButtonElement>}
                theme={theme}
              />
            </div>
            <button
              type="button"
              className="rfi-image-button"
              onClick={() => imageInputRef.current?.click()}
              disabled={loading || classifyingIntent}
              title="Attach image"
              style={{
                position: "relative",
                width: 44,
                height: 44,
                borderRadius: "50%",
                border: `1px solid ${attachments.length ? "rgba(34,211,238,0.38)" : palette.border}`,
                background: attachments.length
                  ? (isLight ? "rgba(14,165,233,0.13)" : "rgba(34,211,238,0.13)")
                  : (isLight ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.045)"),
                color: attachments.length
                  ? "#67e8f9"
                  : (isLight ? "rgba(15,23,42,0.55)" : "rgba(255,255,255,0.52)"),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: loading || classifyingIntent ? "not-allowed" : "pointer",
                opacity: loading || classifyingIntent ? 0.45 : 1,
                flexShrink: 0,
                transition: "background 220ms var(--rfi-ease), color 220ms var(--rfi-ease), border-color 220ms var(--rfi-ease), transform 220ms var(--rfi-ease)",
              }}
            >
              <ImagePlus size={18} strokeWidth={1.9} />
              {attachments.length > 0 && (
                <span
                  aria-hidden
                  style={{
                    position: "absolute",
                    right: -2,
                    top: -3,
                    minWidth: 17,
                    height: 17,
                    padding: "0 5px",
                    borderRadius: 999,
                    background: isLight ? "#0891b2" : "#67e8f9",
                    color: isLight ? "#fff" : "#061014",
                    border: `1px solid ${isLight ? "rgba(255,255,255,0.9)" : "rgba(6,16,20,0.9)"}`,
                    fontSize: 10,
                    lineHeight: "15px",
                    fontWeight: 750,
                  }}
                >
                  {attachments.length}
                </span>
              )}
            </button>
          </div>

          {/* Textarea + send */}
          <div className="rfi-composer" style={{
            flex: 1, display: "flex", alignItems: "flex-end", gap: 8,
            background: isLight ? "rgba(255,255,255,0.88)" : "linear-gradient(135deg, rgba(255,255,255,0.065), rgba(255,255,255,0.035))",
            border: `1px solid ${activeTool ? (isVisual ? "rgba(52,211,153,0.35)" : "rgba(34,211,238,0.35)") : palette.border}`,
            borderRadius: 16, padding: "10px 10px 10px 16px",
            transition: "border-color 260ms var(--rfi-ease), box-shadow 260ms var(--rfi-ease), background 260ms var(--rfi-ease)",
            boxShadow: activeTool ? "0 0 0 3px rgba(34,211,238,0.05)" : (isLight ? "0 10px 24px rgba(15,23,42,0.05)" : "0 14px 34px rgba(0,0,0,0.22)"),
          }}>
            <textarea
              className="rfi-composer-input"
              ref={textareaRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                e.target.style.height = "auto"
                e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px"
              }}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={activeTool ? `Paste code, images, or describe what to ${activeTool.label.toLowerCase()}...` : "Ask anything, paste code, or add an image..."}
              disabled={loading}
              rows={1}
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                resize: "none", fontSize: 14, lineHeight: 1.6,
                color: palette.text, fontFamily: "inherit",
                maxHeight: 160, overflow: "auto", scrollbarWidth: "none",
              }}
            />
            <button
              onClick={loading ? stop : handleSend}
              disabled={(!canSend && !loading) || classifyingIntent}
              title={loading ? "Stop response" : "Send message"}
              style={{
                width: 32, height: 32, borderRadius: "50%",
                background: loading ? "#f43f5e" : classifyingIntent ? "rgba(255,255,255,0.1)" : (isVisual ? "#34d399" : "#67e8f9"),
                border: "none", cursor: "pointer", flexShrink: 0,
                color: loading ? "#fff" : "#061014",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "opacity 0.15s, transform 0.1s, background 0.2s",
                opacity: ((!canSend && !loading) || classifyingIntent) ? 0.25 : 1,
              }}
            >
              {loading ? <Square size={12} fill="currentColor" strokeWidth={2.5} /> : <ArrowUp size={15} strokeWidth={2.5} />}
            </button>
          </div>
        </div>

        <p style={{ fontSize: 11, color: isLight ? "rgba(15,23,42,0.35)" : "rgba(255,255,255,0.18)", textAlign: "center", margin: "8px 0 0" }}>
          AI can make mistakes. Check important information.
        </p>
      </div>

      {/* ── Global styles ── */}
      <style>{`
        .rfi-shell {
          --rfi-ease: cubic-bezier(0.22, 1, 0.36, 1);
          --rfi-spring: cubic-bezier(0.16, 1, 0.3, 1);
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
        .rfi-scroll,
        .rfi-message-row,
        .rfi-user-bubble,
        .rfi-assistant-bubble,
        .rfi-composer {
          min-width: 0;
        }
        .rfi-user-bubble {
          animation: rfi-bubble-in 260ms var(--rfi-spring) both;
        }
        .rfi-message-text {
          max-width: 100%;
          min-width: 0;
          overflow-wrap: anywhere;
        }
        .rfi-composer:focus-within {
          border-color: rgba(103,232,249,0.38) !important;
          box-shadow: 0 0 0 3px rgba(34,211,238,0.065), 0 16px 36px rgba(0,0,0,0.24) !important;
        }
        .rfi-light .rfi-composer:focus-within {
          box-shadow: 0 0 0 3px rgba(14,165,233,0.12), 0 12px 26px rgba(15,23,42,0.06) !important;
        }

        .rfi-empty-mark {
          animation: rfi-rise 520ms var(--rfi-spring) both;
        }
        .rfi-empty-copy {
          animation: rfi-rise 560ms var(--rfi-spring) 70ms both;
        }
        .rfi-suggestion-card {
          animation: rfi-card-in 560ms var(--rfi-spring) both;
          will-change: transform, border-color, background;
        }
        .rfi-suggestion-card:nth-child(1) { animation-delay: 120ms; }
        .rfi-suggestion-card:nth-child(2) { animation-delay: 160ms; }
        .rfi-suggestion-card:nth-child(3) { animation-delay: 200ms; }
        .rfi-suggestion-card:nth-child(4) { animation-delay: 240ms; }
        .rfi-suggestion-card:active {
          transform: translateY(0) scale(0.992) !important;
        }
        @keyframes rfi-rise {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.985);
            filter: blur(6px);
          }
          to {
            opacity: 1;
            transform: none;
            filter: blur(0);
          }
        }
        @keyframes rfi-card-in {
          from {
            opacity: 0;
            transform: translateY(12px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
        @keyframes rfi-bubble-in {
          from {
            opacity: 0;
            transform: translateY(4px) scale(0.99);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
        .rfi-prose { width: 100%; max-width: 100%; min-width: 0; overflow-x: hidden; font-size: 14px; line-height: 1.75; color: rgba(255,255,255,0.78); overflow-wrap: anywhere; word-break: break-word; }
        .rfi-prose > * { max-width: 100%; min-width: 0; }
        .rfi-prose > *:first-child { margin-top: 0; }
        .rfi-prose > *:last-child { margin-bottom: 0; }
        .rfi-flow-prefix { margin-bottom: 12px; }
        .rfi-prose p { margin: 0 0 11px; max-width: 100%; overflow-wrap: anywhere; }
        .rfi-prose p:last-child { margin-bottom: 0; }
        .rfi-prose h1,.rfi-prose h2,.rfi-prose h3 { color: #f7f8ff; font-weight: 650; margin: 16px 0 7px; letter-spacing: 0; line-height: 1.32; }
        .rfi-prose h1 { font-size: 18px; }
        .rfi-prose h2 { font-size: 16px; }
        .rfi-prose h3 { font-size: 14px; }
        .rfi-prose h1 .rfi-icode,
        .rfi-prose h2 .rfi-icode,
        .rfi-prose h3 .rfi-icode { font-size: 0.72em; vertical-align: 0.06em; }
        .rfi-prose ul,.rfi-prose ol { padding-left: 22px; margin: 7px 0 12px; }
        .rfi-prose li { margin: 4px 0; padding-left: 2px; }
        .rfi-prose li > ul,.rfi-prose li > ol { margin: 4px 0 4px; }
        .rfi-prose strong { color: #f0f0f8; font-weight: 600; }
        .rfi-prose em { color: rgba(255,255,255,0.72); }
        .rfi-prose a { color: #67e8f9; text-decoration: none; border-bottom: 1px solid rgba(103,232,249,0.32); }
        .rfi-prose a:hover { color: #a5f3fc; border-bottom-color: rgba(165,243,252,0.72); }
        .rfi-blockquote { border-left: 3px solid rgba(34,211,238,0.55); border-radius: 0 8px 8px 0; background: rgba(34,211,238,0.07); padding: 10px 13px; color: rgba(255,255,255,0.68); margin: 11px 0; }

        .rfi-icode { display: inline; max-width: 100%; background: rgba(34,211,238,0.11); border: 1px solid rgba(34,211,238,0.16); color: #a5f3fc; padding: 2px 5px; border-radius: 5px; font-family: 'Fira Code','Cascadia Code','Geist Mono',monospace; font-size: 0.88em; white-space: break-spaces; overflow-wrap: anywhere; word-break: break-word; }
        .rfi-tablewrap { width: 100%; max-width: 100%; min-width: 0; overflow-x: auto; overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch; margin: 12px 0; border: 1px solid rgba(255,255,255,0.09); border-radius: 8px; }
        .rfi-tablewrap table { width: max-content; min-width: 100%; max-width: none; border-collapse: collapse; margin: 0; }
        .rfi-prose th,.rfi-prose td { border-bottom: 1px solid rgba(255,255,255,0.08); border-right: 1px solid rgba(255,255,255,0.08); padding: 8px 10px; vertical-align: top; white-space: normal; min-width: 140px; max-width: min(420px, 74vw); overflow-wrap: anywhere; word-break: break-word; }
        .rfi-prose th:last-child,.rfi-prose td:last-child { border-right: 0; }
        .rfi-prose tr:last-child td { border-bottom: 0; }
        .rfi-prose th { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.9); font-weight: 600; }
        .rfi-codeblock { display: block; width: 100%; max-width: 100%; min-width: 0; margin: 12px 0; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); background: #0b0f17; overflow: hidden; box-shadow: 0 14px 40px rgba(0,0,0,0.2); }
        .rfi-codehdr { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 36px; padding: 7px 12px; border-bottom: 1px solid rgba(255,255,255,0.07); background: rgba(255,255,255,0.035); }
        .rfi-codelang { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 650; color: rgba(255,255,255,0.45); font-family: 'Fira Code','Cascadia Code','Geist Mono',monospace; }
        .rfi-copybtn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-width: 72px; height: 26px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.09); font-size: 11.5px; color: rgba(255,255,255,0.62); background: rgba(255,255,255,0.04); cursor: pointer; padding: 0 9px; transition: color 0.15s, border-color 0.15s, background 0.15s; font-family: inherit; }
        .rfi-copybtn:hover { color: rgba(255,255,255,0.9); border-color: rgba(103,232,249,0.28); background: rgba(103,232,249,0.08); }
        .rfi-copybtn:focus-visible { outline: 2px solid rgba(103,232,249,0.8); outline-offset: 2px; }
        .rfi-codepre,.rfi-shiki pre { display: block; max-width: 100%; min-width: 0; margin: 0; padding: 15px; overflow-x: auto; overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch; white-space: pre; background: transparent !important; }
        .rfi-codepre:focus-visible,.rfi-shiki pre:focus-visible { outline: 2px solid rgba(103,232,249,0.55); outline-offset: -2px; }
        .rfi-codetext,.rfi-shiki code { display: block; min-width: max-content; font-family: 'Fira Code','Cascadia Code','Geist Mono',monospace; font-size: 12.5px; line-height: 1.72; color: #c8c8d4; }
        .rfi-shiki span { color: var(--shiki-dark); }
        .rfi-shiki .line { min-height: 1.72em; }
        .rfi-light .rfi-prose { color: rgba(15,23,42,0.8); }
        .rfi-light .rfi-prose h1,
        .rfi-light .rfi-prose h2,
        .rfi-light .rfi-prose h3,
        .rfi-light .rfi-prose strong { color: #0f172a; }
        .rfi-light .rfi-prose em { color: rgba(15,23,42,0.68); }
        .rfi-light .rfi-prose a { color: #0369a1; border-bottom-color: rgba(3,105,161,0.28); }
        .rfi-light .rfi-prose a:hover { color: #075985; border-bottom-color: rgba(7,89,133,0.62); }
        .rfi-light .rfi-blockquote { background: rgba(14,165,233,0.08); color: rgba(15,23,42,0.74); }
        .rfi-light .rfi-icode { background: rgba(14,165,233,0.1); border-color: rgba(14,165,233,0.2); color: #075985; }
        .rfi-light .rfi-tablewrap { border-color: rgba(15,23,42,0.12); }
        .rfi-light .rfi-prose th,
        .rfi-light .rfi-prose td { border-bottom-color: rgba(15,23,42,0.1); border-right-color: rgba(15,23,42,0.1); color: rgba(15,23,42,0.78); }
        .rfi-light .rfi-prose th { background: rgba(15,23,42,0.045); color: #0f172a; }
        .rfi-light .rfi-codeblock { background: #f8fafc; border-color: rgba(15,23,42,0.12); box-shadow: none; }
        .rfi-light .rfi-codehdr { background: rgba(15,23,42,0.035); border-bottom-color: rgba(15,23,42,0.08); }
        .rfi-light .rfi-codelang,
        .rfi-light .rfi-copybtn { color: rgba(15,23,42,0.58); }
        .rfi-light .rfi-copybtn { border-color: rgba(15,23,42,0.1); background: rgba(15,23,42,0.03); }
        .rfi-light .rfi-copybtn:hover { color: #0f172a; border-color: rgba(3,105,161,0.28); background: rgba(14,165,233,0.08); }
        .rfi-light .rfi-codetext,
        .rfi-light .rfi-shiki code { color: #1e293b; }
        .rfi-light .rfi-shiki span { color: var(--shiki-light); }
        @media (max-width: 760px) {
          .rfi-scroll {
            padding: 18px 14px 8px !important;
          }
          .rfi-message-row {
            gap: 8px !important;
            margin-bottom: 16px !important;
          }
          .rfi-user-bubble {
            max-width: 88% !important;
            padding: 10px 13px !important;
            border-radius: 16px 16px 6px 16px !important;
          }
          .rfi-message-text {
            font-size: 13.5px !important;
            line-height: 1.55 !important;
          }
          .rfi-prose {
            font-size: 13.5px !important;
            line-height: 1.68 !important;
          }
          .rfi-prose h1 {
            font-size: 16px !important;
          }
          .rfi-prose h2 {
            font-size: 15px !important;
          }
          .rfi-prose h3 {
            font-size: 13.5px !important;
          }
          .rfi-tablewrap {
            margin: 10px 0 !important;
            border-radius: 7px !important;
          }
          .rfi-tablewrap table {
            min-width: 520px !important;
          }
          .rfi-prose th,
          .rfi-prose td {
            min-width: 128px !important;
            max-width: 240px !important;
            padding: 7px 8px !important;
            font-size: 12.5px !important;
            line-height: 1.55 !important;
          }
          .rfi-codehdr {
            min-height: 34px !important;
            padding: 6px 9px !important;
          }
          .rfi-copybtn {
            min-width: 34px !important;
            width: 34px !important;
            padding: 0 !important;
          }
          .rfi-copybtn span {
            display: none !important;
          }
          .rfi-codepre,
          .rfi-shiki pre {
            padding: 12px !important;
          }
          .rfi-codetext,
          .rfi-shiki code {
            font-size: 11.5px !important;
            line-height: 1.62 !important;
          }
          .rfi-input-shell {
            padding: 10px 12px calc(14px + env(safe-area-inset-bottom)) !important;
          }
          .rfi-composer-row {
            gap: 7px !important;
          }
          .rfi-plus-button {
            width: 40px !important;
            height: 40px !important;
          }
          .rfi-image-button {
            width: 40px !important;
            height: 40px !important;
          }
          .rfi-attachment-chip {
            width: 64px !important;
            min-width: 64px !important;
            height: 64px !important;
          }
          .rfi-composer {
            border-radius: 15px !important;
            padding: 8px 8px 8px 12px !important;
          }
          .rfi-composer-input {
            font-size: 13px !important;
            line-height: 1.55 !important;
          }
          .rfi-suggestion-grid {
            grid-template-columns: 1fr !important;
            max-width: 420px !important;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .rfi-empty-mark,
          .rfi-empty-copy,
          .rfi-suggestion-card {
            animation: none !important;
          }
          .rfi-suggestion-card,
          button {
            transition-duration: 0.01ms !important;
          }
        }

        /* React Flow overrides */
        .react-flow__node { cursor: grab; }
        .react-flow__node:active { cursor: grabbing; }
        .react-flow__handle { opacity: 0; transition: opacity 0.2s; }
        .react-flow__node:hover .react-flow__handle { opacity: 1; }
      `}</style>
    </div>
  )
}

function RainfallAvatar({ size = 18, iconSize = 16, dotSize = 4 }: { size?: number; iconSize?: number; dotSize?: number }) {
  return (
    <div
      aria-label="Rainfall"
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CloudRain size={iconSize} strokeWidth={1.9} />
      <span
        aria-hidden
        style={{
          position: "absolute",
          right: Math.max(1, Math.round(size * 0.06)),
          bottom: 0,
          width: dotSize,
          height: dotSize,
          borderRadius: "50%",
          background: "#34d399",
          boxShadow: "0 0 8px rgba(52,211,153,0.75)",
        }}
      />
    </div>
  )
}
