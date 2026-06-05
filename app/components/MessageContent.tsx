"use client"

import { memo, useMemo } from "react"
import { MarkdownRenderer } from "@/app/components/markdown/MarkdownRenderer"
import { FlowRenderer } from "@/app/components/workflow/FlowRenderer"
import { useWorkflowParser } from "@/app/components/hooks/useWorkflowParser"
import { cleanMarkdown } from "@/lib/clean-markdown"

interface Props {
  content: string
  isStreaming: boolean
  allowGraph?: boolean
}

function MessageContentComponent({ content, isStreaming, allowGraph = false }: Props) {
  const displayContent = useMemo(() => cleanMarkdown(content), [content])
  const { flowData, prefixText, hasFlowMarker } = useWorkflowParser(allowGraph ? displayContent : "")

  // Show skeleton while streaming a graph
  if (isStreaming && hasFlowMarker) {
    return <DiagramSkeleton />
  }

  // Render parsed flow diagram
  if (flowData) {
    return (
      <div>
        {prefixText && (
          <MarkdownRenderer content={prefixText} className="rfi-flow-prefix" />
        )}
        <FlowRenderer data={flowData} />
      </div>
    )
  }

  // Regular markdown message
  return <MarkdownRenderer content={displayContent} />
}

function DiagramSkeleton() {
  return (
    <div style={{
      height: 440,
      background: "#08080f",
      border: "1px solid rgba(255,255,255,0.07)",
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
          <div key={i} style={{ width: 100, height: 58, borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", animation: `skelPulse 1.8s ease-in-out ${i * 0.2}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 2, height: 28, borderRadius: 1, background: "rgba(255,255,255,0.08)", animation: `skelPulse 1.8s ease-in-out ${i * 0.3}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 100, height: 58, borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", animation: `skelPulse 1.8s ease-in-out ${i * 0.25 + 0.4}s infinite` }} />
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
