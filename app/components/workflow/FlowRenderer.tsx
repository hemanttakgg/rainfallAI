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
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: theme === "light" ? "#f8fafc" : "#05070b", padding: 14 }}>
          <div
            style={{
              width: "100%",
              height: "100%",
              overflow: "hidden",
              border: theme === "light" ? "1px solid #dbe3ee" : "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              background: theme === "light" ? "#ffffff" : "#07070d",
              boxShadow: theme === "light" ? "0 30px 90px rgba(15,23,42,0.16)" : "0 30px 90px rgba(0,0,0,0.72)",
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
        height: "min(74vh, 720px)",
        minHeight: 540,
        width: "100%",
        background: isLight ? "#f8fafc" : "#08080f",
        border: isLight ? "1px solid #dbe3ee" : "1px solid rgba(148,163,184,0.14)",
        borderRadius: 8,
        overflow: "hidden",
        margin: "8px 0",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Geist', 'SF Pro Text', system-ui, sans-serif",
        boxShadow: isLight ? "0 18px 54px rgba(15,23,42,0.1)" : "0 18px 54px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.04)",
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
