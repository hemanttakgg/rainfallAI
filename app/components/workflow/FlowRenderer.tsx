"use client"

import { ReactFlowProvider } from "@xyflow/react"
import { useEffect, useState } from "react"
import { WorkflowCanvas } from "./WorkflowCanvas"
import type { FlowData } from "@/app/components/workflow/types/workflow"

interface Props {
  data: FlowData
  theme?: "dark" | "light"
}

/**
 * Wraps WorkflowCanvas in a sized container for embedding in chat messages.
 * ReactFlowProvider must wrap any component that uses useReactFlow hooks.
 *
 * IMPORTANT: ReactFlow needs a parent with a concrete pixel height.
 * The outer div sets the height; the inner div fills it with flex: 1 + minHeight: 0.
 */
export function FlowRenderer({ data, theme = "dark" }: Props) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    if (!isFullscreen) return

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isFullscreen])

  return (
    <>
      <GraphSurface data={data} theme={theme} onOpenFullscreen={() => setIsFullscreen(true)} />

      {isFullscreen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: theme === "light" ? "#f8fafc" : "#03060b", padding: 14 }}>
          <div
            style={{
              width: "100%",
              height: "100%",
              overflow: "hidden",
              border: theme === "light" ? "1px solid #dbe3ee" : "1px solid rgba(125,211,252,0.16)",
              borderRadius: 16,
              background: theme === "light" ? "#ffffff" : "#050912",
              boxShadow: theme === "light" ? "0 30px 90px rgba(15,23,42,0.16)" : "0 36px 110px rgba(0,0,0,0.78), inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          >
            <ReactFlowProvider>
              <div style={{ position: "relative", width: "100%", height: "100%" }}>
                <WorkflowCanvas
                  data={data}
                  title={data.title || "Flow Diagram"}
                  theme={theme}
                  fullscreen
                  minimapDefault
                  onCloseFullscreen={() => setIsFullscreen(false)}
                />
              </div>
            </ReactFlowProvider>
          </div>
        </div>
      )}
    </>
  )
}

function GraphSurface({ data, theme = "dark", onOpenFullscreen }: Props & { onOpenFullscreen: () => void }) {
  const isLight = theme === "light"

  return (
    <div
      style={{
        height: "min(82vh, 860px)",
        minHeight: 640,
        width: "100%",
        background: isLight
          ? "linear-gradient(180deg, #f8fafc, #eef4fb)"
          : "radial-gradient(circle at 50% -14%, rgba(34,211,238,0.18), transparent 34%), linear-gradient(180deg, #07101a, #03060b 72%)",
        border: isLight ? "1px solid #dbe3ee" : "1px solid rgba(125,211,252,0.16)",
        borderRadius: 16,
        overflow: "hidden",
        margin: "12px 0",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Geist', 'SF Pro Text', system-ui, sans-serif",
        boxShadow: isLight
          ? "0 22px 64px rgba(15,23,42,0.12)"
          : "0 28px 86px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
    >
      <ReactFlowProvider>
        <div style={{ flex: 1, minHeight: 0, position: "relative", width: "100%" }}>
          <WorkflowCanvas
            data={data}
            title={data.title || "Flow Diagram"}
            theme={theme}
            minimapDefault={false}
            onOpenFullscreen={onOpenFullscreen}
          />
        </div>
      </ReactFlowProvider>
    </div>
  )
}
