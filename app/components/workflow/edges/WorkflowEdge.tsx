"use client"

import { memo } from "react"
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type Edge,
  type EdgeProps,
} from "@xyflow/react"
import type { NodeType } from "@/app/components/workflow/types/workflow"

interface WorkflowEdgeData extends Record<string, unknown> {
  active?: boolean
  dashed?: boolean
  sourceType?: NodeType
  kind?: "primary" | "conditional" | "async" | "error" | "fallback"
  dimmed?: boolean
}

type WorkflowEdge = Edge<WorkflowEdgeData, "workflowEdge">

function WorkflowEdgeComponent({
  id,
  sourceX, sourceY,
  targetX, targetY,
  sourcePosition,
  targetPosition,
  data,
  label,
  selected,
  markerEnd,
}: EdgeProps<WorkflowEdge>) {
  const kind = data?.kind ?? "primary"
  const isLight = data?.theme !== "dark"
  const isArchitecture = data?.layout === "architecture"
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 20,
    offset: isArchitecture ? 62 : 54,
  })

  const active = Boolean(selected || data?.active)
  const dimmed = Boolean(data?.dimmed)
  const kindColor =
    kind === "error" ? "#fb7185" :
    kind === "async" ? "#22d3ee" :
    kind === "conditional" ? "#fbbf24" :
    kind === "fallback" ? "#a78bfa" :
    isLight ? "#9fb0c8" : "#93a4bb"

  const strokeColor = active ? kindColor : kind === "primary" ? (isLight ? "#c9d6e6" : "rgba(180,196,216,0.66)") : kindColor
  const strokeWidth = active ? 3 : kind === "primary" ? 2.1 : 2.3

  return (
    <>
      <BaseEdge
        id={`${id}-ambient`}
        path={edgePath}
        style={{
          stroke: kindColor,
          strokeWidth: active ? 10 : 7,
          opacity: dimmed ? 0.025 : active ? 0.22 : 0.075,
        }}
      />

      <BaseEdge
        id={`${id}-hit-area`}
        path={edgePath}
        style={{
          stroke: "transparent",
          strokeWidth: 22,
          pointerEvents: "stroke",
        }}
      />

      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: strokeColor,
          strokeWidth,
          strokeDasharray: data?.dashed || kind === "async" ? "7 7" : undefined,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          opacity: dimmed ? 0.2 : active ? 1 : 0.9,
          filter: active ? `drop-shadow(0 0 9px ${kindColor}66)` : undefined,
          transition: "stroke 0.2s, stroke-width 0.2s, opacity 0.2s",
        }}
      />

      {label && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan"
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              background: isLight ? "rgba(255,255,255,0.94)" : "rgba(7,12,22,0.94)",
              border: `1px solid ${active ? `${kindColor}aa` : isLight ? "rgba(148,163,184,0.28)" : "rgba(148,163,184,0.24)"}`,
              borderRadius: 999,
              padding: "5px 10px",
              maxWidth: 162,
              fontSize: 10.5,
              fontWeight: 800,
              color: active ? (isLight ? "#0f172a" : kindColor) : isLight ? "#42526a" : "rgba(226,232,240,0.72)",
              whiteSpace: "normal",
              textAlign: "center",
              lineHeight: 1.12,
              letterSpacing: 0,
              textTransform: "uppercase",
              overflowWrap: "anywhere",
              pointerEvents: "none",
              opacity: dimmed ? 0.2 : 0.98,
              boxShadow: isLight ? "0 10px 24px rgba(15,23,42,0.1)" : "0 18px 38px rgba(0,0,0,0.46), inset 0 1px 0 rgba(255,255,255,0.06)",
              backdropFilter: "blur(14px)",
              transition: "border-color 0.2s, color 0.2s",
              zIndex: 10,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

export const WorkflowEdge = memo(WorkflowEdgeComponent)
