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
  const usesSideLane = kind !== "primary" || Boolean(data?.dashed)
  const [edgePath, labelX, labelY] = usesSideLane
    ? getSideLanePath({
        id,
        sourceX,
        sourceY,
        targetX,
        targetY,
      })
    : getBezierPath({
        sourceX, sourceY, sourcePosition,
        targetX, targetY, targetPosition,
        curvature: 0.28,
      })

  const sourceType = data?.sourceType ?? "step"
  const meta = NODE_META[sourceType as NodeType] ?? NODE_META.step
  const active = Boolean(selected || data?.active)
  const dimmed = Boolean(data?.dimmed)
  const kindColor =
    kind === "error" ? "#f87171" :
    kind === "async" ? "#22d3ee" :
    kind === "conditional" ? "#fbbf24" :
    kind === "fallback" ? "#c084fc" :
    meta.color

  const strokeColor = active ? kindColor : kind === "primary" ? "rgba(203,213,225,0.56)" : kindColor
  const strokeWidth = active ? 3.2 : kind === "primary" ? 2 : 1.85

  return (
    <>
      {/* Glow trail when active */}
      {active && (
        <BaseEdge
          id={`${id}-glow`}
          path={edgePath}
          style={{
            stroke: kindColor,
            strokeWidth: 10,
            opacity: 0.3,
            filter: "blur(6px)",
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
          strokeDasharray: data?.dashed || kind !== "primary" ? "7 6" : undefined,
          opacity: dimmed ? 0.24 : active ? 1 : kind === "primary" ? 0.82 : 0.76,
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
              background: active ? "#0b1020" : "rgba(8,13,24,0.96)",
              border: `0.8px solid ${active ? kindColor : "rgba(148,163,184,0.34)"}`,
              borderRadius: 6,
              padding: "3px 9px",
              fontSize: 10,
              fontWeight: 760,
              color: active ? kindColor : kind === "primary" ? "rgba(226,232,240,0.74)" : kindColor,
              whiteSpace: "nowrap",
              pointerEvents: "none",
              opacity: dimmed ? 0.2 : 1,
              boxShadow: "0 8px 18px rgba(0,0,0,0.32)",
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

function getSideLanePath({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
}: {
  id: string
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
}) {
  const verticalDistance = Math.max(80, Math.abs(targetY - sourceY))
  const direction = targetY >= sourceY ? 1 : -1
  const laneDistance = Math.min(220, Math.max(118, verticalDistance * 0.26))
  const side = hashEdgeId(id) % 2 === 0 ? -1 : 1
  const laneX = Math.max(sourceX, targetX) + side * laneDistance
  const sourceBendY = sourceY + direction * verticalDistance * 0.22
  const targetBendY = targetY - direction * verticalDistance * 0.22
  const laneY = sourceY + direction * verticalDistance * 0.42
  const path = [
    `M ${sourceX},${sourceY}`,
    `C ${sourceX},${sourceBendY} ${laneX},${sourceBendY} ${laneX},${laneY}`,
    `S ${laneX},${targetBendY} ${targetX},${targetY}`,
  ].join(" ")

  return [path, laneX, sourceY + direction * verticalDistance * 0.5] as const
}

function hashEdgeId(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  }
  return hash
}
