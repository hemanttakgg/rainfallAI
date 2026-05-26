"use client"

import type { ComponentProps } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Check, Copy } from "lucide-react"
import { FlowRenderer } from "@/app/components/workflow/FlowRenderer"
import { useWorkflowParser } from "@/app/components/hooks/useWorkflowParser"
import { cleanMarkdown } from "@/lib/clean-markdown"

interface Props {
  content: string
  isStreaming: boolean
  copiedCode: string | null
  onCopyCode: (text: string) => void
}

type CodeProps = ComponentProps<"code"> & {
  inline?: boolean
}

export function MessageContent({ content, isStreaming, copiedCode, onCopyCode }: Props) {
  const displayContent = cleanMarkdown(content)
  const { flowData, prefixText, hasFlowMarker } = useWorkflowParser(displayContent)

  // Show skeleton while streaming a graph
  if (isStreaming && hasFlowMarker) {
    return <DiagramSkeleton />
  }

  // Render parsed flow diagram
  if (flowData) {
    return (
      <div>
        {prefixText && (
          <div className="rfi-prose" style={{ marginBottom: 12 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{prefixText}</ReactMarkdown>
          </div>
        )}
        <FlowRenderer data={flowData} />
      </div>
    )
  }

  // Regular markdown message
  return (
    <div className="rfi-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ inline, className, children, ...props }: CodeProps) {
            const text = String(children).replace(/\n$/, "")
            const lang = className?.replace("language-", "").toUpperCase() || "CODE"
            if (inline) return <code className="rfi-icode">{children}</code>
            return (
              <div className="rfi-codeblock">
                <div className="rfi-codehdr">
                  <span className="rfi-codelang">{lang}</span>
                  <button className="rfi-copybtn" onClick={() => onCopyCode(text)}>
                    {copiedCode === text ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                  </button>
                </div>
                <pre className="rfi-codepre">
                  <code className="rfi-codetext" {...props}>{text}</code>
                </pre>
              </div>
            )
          },
        }}
      >
        {displayContent}
      </ReactMarkdown>
    </div>
  )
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
        <span style={{ fontSize: 12, color: "rgba(165,180,252,0.45)", fontFamily: "system-ui" }}>Building graph layout…</span>
      </div>
      <style>{`
        @keyframes skelPulse { 0%,100%{opacity:.4} 50%{opacity:.85} }
        @keyframes skelSpin { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}
