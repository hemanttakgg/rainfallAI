"use client"

import { memo } from "react"
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type Edge,
  type EdgeProps,
} from "@xyflow/react"
import { NODE_META } from "@/app/components/lib/nodeConfig"
import type { NodeType } from "@/app/components/workflow/types/workflow"

interface WorkflowEdgeData extends Record<string, unknown> {
  active?: boolean
  dashed?: boolean
  sourceType?: NodeType
  kind?: "primary" | "conditional" | "async" | "error" | "fallback"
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
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX, sourceY, sourcePosition,
    targetX, targetY, targetPosition,
  })

  const sourceType = data?.sourceType ?? "step"
  const meta = NODE_META[sourceType as NodeType] ?? NODE_META.step
  const active = Boolean(selected || data?.active)
  const kind = data?.kind ?? "primary"
  const kindColor =
    kind === "error" ? "#f87171" :
    kind === "async" ? "#22d3ee" :
    kind === "conditional" ? "#fbbf24" :
    kind === "fallback" ? "#c084fc" :
    meta.color

  const strokeColor = active ? kindColor : "rgba(255,255,255,0.2)"
  const strokeWidth = active ? 2.6 : 1.2

  return (
    <>
      {/* Glow trail when active */}
      {active && (
        <BaseEdge
          id={`${id}-glow`}
          path={edgePath}
          style={{
            stroke: kindColor,
            strokeWidth: 9,
            opacity: 0.3,
            filter: "blur(7px)",
          }}
        />
      )}

      <BaseEdge
        id={`${id}-hit-area`}
        path={edgePath}
        style={{
          stroke: "transparent",
          strokeWidth: 18,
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
          strokeDasharray: data?.dashed || kind !== "primary" ? "6 5" : undefined,
          opacity: active ? 0.95 : 0.68,
          transition: "stroke 0.2s, stroke-width 0.2s, opacity 0.2s",
        }}
      />

      {/* Floating label badge */}
      {label && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan"
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              background: "#090913",
              border: `0.6px solid ${active ? kindColor : "rgba(255,255,255,0.1)"}`,
              borderRadius: 8,
              padding: "2px 8px",
              fontSize: 9,
              fontWeight: 500,
              color: active ? kindColor : "rgba(255,255,255,0.38)",
              whiteSpace: "nowrap",
              pointerEvents: "none",
              transition: "border-color 0.2s, color 0.2s",
            }}
          >
            {String(label).length > 18 ? String(label).slice(0, 17) + "..." : label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

export const WorkflowEdge = memo(WorkflowEdgeComponent)
