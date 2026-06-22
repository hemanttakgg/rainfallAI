"use client"

import { memo, useMemo } from "react"
import dynamic from "next/dynamic"
import { useWorkflowParser } from "@/app/components/hooks/useWorkflowParser"
import { cleanMarkdown } from "@/lib/clean-markdown"

const MarkdownRenderer = dynamic(
  () => import("@/app/components/markdown/MarkdownRenderer").then((module) => module.MarkdownRenderer),
  { ssr: false },
)
const FlowRenderer = dynamic(
  () => import("@/app/components/workflow/FlowRenderer").then((module) => module.FlowRenderer),
  { ssr: false, loading: () => <DiagramSkeleton theme="dark" /> },
)

interface Props {
  content: string
  isStreaming: boolean
  allowGraph?: boolean
  theme?: "dark" | "light"
}

function MessageContentComponent({ content, isStreaming, allowGraph = false, theme = "dark" }: Props) {
  const displayContent = useMemo(() => cleanMarkdown(content), [content])
  const { flowData, prefixText, hasFlowMarker } = useWorkflowParser(allowGraph ? displayContent : "")

  // Show skeleton while streaming a graph
  if (isStreaming && hasFlowMarker) {
    return <DiagramSkeleton theme={theme} />
  }

  // Render parsed flow diagram
  if (flowData) {
    return (
      <div>
        {prefixText && (
          <MarkdownRenderer content={prefixText} className="rfi-flow-prefix" />
        )}
        <FlowRenderer data={flowData} theme={theme} />
      </div>
    )
  }

  if (allowGraph && hasFlowMarker) {
    return <DiagramError theme={theme} />
  }

  // Regular markdown message
  return <MarkdownRenderer content={displayContent} />
}

function DiagramError({ theme }: { theme: "dark" | "light" }) {
  const isLight = theme === "light"

  return (
    <div
      style={{
        margin: "8px 0",
        borderRadius: 10,
        border: isLight ? "1px solid #fecaca" : "1px solid rgba(248,113,113,0.28)",
        background: isLight ? "#fff7f7" : "rgba(127,29,29,0.16)",
        color: isLight ? "#991b1b" : "#fecaca",
        padding: "14px 16px",
        fontSize: 13,
        lineHeight: 1.5,
      }}
    >
      Diagram could not be rendered from the generated graph data. Please regenerate the visualization.
    </div>
  )
}

function DiagramSkeleton({ theme }: { theme: "dark" | "light" }) {
  const isLight = theme === "light"

  return (
    <div style={{
      height: 440,
      background: isLight ? "#f8fafc" : "#08080f",
      border: isLight ? "1px solid #dbe3ee" : "1px solid rgba(255,255,255,0.07)",
      borderRadius: 14,
      overflow: "hidden",
      margin: "8px 0",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 18,
    }}>
      <div style={{ display: "flex", gap: 12 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 100, height: 58, borderRadius: 10, background: isLight ? "#ffffff" : "rgba(255,255,255,0.04)", border: isLight ? "1px solid #e2e8f0" : "1px solid rgba(255,255,255,0.07)", animation: `skelPulse 1.8s ease-in-out ${i * 0.2}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 2, height: 28, borderRadius: 1, background: isLight ? "#dbe3ee" : "rgba(255,255,255,0.08)", animation: `skelPulse 1.8s ease-in-out ${i * 0.3}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 100, height: 58, borderRadius: 10, background: isLight ? "#ffffff" : "rgba(255,255,255,0.04)", border: isLight ? "1px solid #e2e8f0" : "1px solid rgba(255,255,255,0.07)", animation: `skelPulse 1.8s ease-in-out ${i * 0.25 + 0.4}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(165,180,252,0.15)", borderTopColor: "#a5b4fc", animation: "skelSpin 0.8s linear infinite" }} />
        <span style={{ fontSize: 12, color: "rgba(165,180,252,0.45)", fontFamily: "system-ui" }}>Rainfall is mapping the flow...</span>
      </div>
      <style>{`
        @keyframes skelPulse { 0%,100%{opacity:.4} 50%{opacity:.85} }
        @keyframes skelSpin { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}

export const MessageContent = memo(MessageContentComponent)
