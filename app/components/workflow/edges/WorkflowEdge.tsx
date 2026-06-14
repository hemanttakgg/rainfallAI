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

/**
 * Custom React Flow edge with:
 * - Colored stroke based on source node type
 * - Dashed support
 * - Floating label badge
 * - Glow effect on hover (via CSS)
 */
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
    borderRadius: 12,
    offset: isArchitecture ? 48 : 42,
  })

  const active = Boolean(selected || data?.active)
  const dimmed = Boolean(data?.dimmed)
  const kindColor =
    kind === "error" ? "#ef4444" :
    kind === "async" ? "#8b5cf6" :
    kind === "conditional" ? "#f59e0b" :
    kind === "fallback" ? "#64748b" :
    isLight ? "#cbd5e1" : "#94a3b8"

  const strokeColor = active ? kindColor : kind === "primary" ? (isLight ? "#d9e1ec" : "rgba(203,213,225,0.56)") : kindColor
  const strokeWidth = active ? 2.2 : 1.6

  return (
    <>
      {active && (
        <BaseEdge
          id={`${id}-glow`}
          path={edgePath}
          style={{
            stroke: kindColor,
            strokeWidth: 5,
            opacity: 0.14,
          }}
        />
      )}

      <BaseEdge
        id={`${id}-hit-area`}
        path={edgePath}
        style={{
          stroke: "transparent",
          strokeWidth: 16,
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
          strokeDasharray: data?.dashed || kind === "async" ? "4 5" : undefined,
          opacity: dimmed ? 0.22 : active ? 1 : 0.95,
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
              background: isLight ? "#f6fff8" : "#080d18",
              border: `1px solid ${active ? kindColor : isLight ? "#cfdfd4" : "rgba(148,163,184,0.34)"}`,
              borderRadius: 5,
              padding: "3px 8px",
              maxWidth: 132,
              fontSize: 11,
              fontWeight: 650,
              color: active ? (isLight ? "#111827" : kindColor) : isLight ? "#315b45" : "rgba(226,232,240,0.74)",
              whiteSpace: "normal",
              textAlign: "center",
              lineHeight: 1.18,
              overflowWrap: "anywhere",
              pointerEvents: "none",
              opacity: dimmed ? 0.2 : 1,
              boxShadow: isLight ? "0 1px 4px rgba(15,23,42,0.08)" : "0 8px 18px rgba(0,0,0,0.32)",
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
