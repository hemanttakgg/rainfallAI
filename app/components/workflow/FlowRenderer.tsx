"use client"

import { ReactFlowProvider } from "@xyflow/react"
import { useEffect, useState } from "react"
import { WorkflowCanvas } from "./WorkflowCanvas"
import type { FlowData } from "@/app/components/workflow/types/workflow"

interface Props {
  data: FlowData
}

/**
 * Wraps WorkflowCanvas in a sized container for embedding in chat messages.
 * ReactFlowProvider must wrap any component that uses useReactFlow hooks.
 *
 * IMPORTANT: ReactFlow needs a parent with a concrete pixel height.
 * The outer div sets the height; the inner div fills it with flex: 1 + minHeight: 0.
 */
export function FlowRenderer({ data }: Props) {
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
      <GraphSurface data={data} onOpenFullscreen={() => setIsFullscreen(true)} />

      {isFullscreen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "#05070b", padding: 14 }}>
          <div
            style={{
              width: "100%",
              height: "100%",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              background: "#07070d",
              boxShadow: "0 30px 90px rgba(0,0,0,0.72)",
            }}
          >
            <ReactFlowProvider>
              <div style={{ position: "relative", width: "100%", height: "100%" }}>
                <WorkflowCanvas
                  data={data}
                  title={data.title || "Flow Diagram"}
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

function GraphSurface({ data, onOpenFullscreen }: Props & { onOpenFullscreen: () => void }) {
  return (
    <div
      style={{
        height: "min(74vh, 720px)",
        minHeight: 540,
        width: "100%",
        background: "#08080f",
        border: "1px solid rgba(165,180,252,0.12)",
        borderRadius: 14,
        overflow: "hidden",
        margin: "8px 0",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Geist', 'SF Pro Text', system-ui, sans-serif",
        boxShadow: "0 20px 70px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.04)",
      }}
    >
      <ReactFlowProvider>
        <div style={{ flex: 1, minHeight: 0, position: "relative", width: "100%" }}>
          <WorkflowCanvas
            data={data}
            title={data.title || "Flow Diagram"}
            minimapDefault={false}
            onOpenFullscreen={onOpenFullscreen}
          />
        </div>
      </ReactFlowProvider>
    </div>
  )
}
