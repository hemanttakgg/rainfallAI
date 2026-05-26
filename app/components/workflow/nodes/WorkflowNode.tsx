"use client"

import { memo } from "react"
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"
import { NODE_META } from "@/app/components/lib/nodeConfig"

type WorkflowNode = Node<WorkflowNodeData, "workflowNode">

/**
 * Custom React Flow node. Preserves the original dark-glass aesthetic:
 * colored top accent, icon badge, title, description, type badge, phase label.
 */
function WorkflowNodeComponent({ data, selected }: NodeProps<WorkflowNode>) {
  const meta = NODE_META[data.type ?? "step"]
  const IconComp = meta.icon
  const active = selected

  return (
    <div
      className="workflow-node"
      style={{
        width: 210,
        background: active ? meta.bg : "rgba(12,12,20,0.96)",
        border: `${active ? 1.6 : 1}px solid ${active ? meta.color : meta.border}`,
        borderRadius: 11,
        padding: "14px 14px 12px",
        fontFamily: "'Geist', 'SF Pro Text', system-ui, sans-serif",
        boxShadow: active ? `0 0 20px ${meta.glow}` : "none",
        transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
        position: "relative",
        cursor: "grab",
      }}
    >
      {/* Top accent line */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 11,
          right: 11,
          height: 2.5,
          borderRadius: 1.5,
          background: meta.color,
          opacity: active ? 0.9 : 0.3,
          transition: "opacity 0.2s",
        }}
      />

      {/* Header row: icon + title */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: data.description ? 6 : 0 }}>
        {/* Icon badge */}
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: active ? `${meta.color}22` : "rgba(255,255,255,0.05)",
            border: `0.8px solid ${active ? `${meta.color}55` : "rgba(255,255,255,0.08)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: active ? meta.color : `${meta.color}88`,
            flexShrink: 0,
            transition: "background 0.2s, color 0.2s",
          }}
        >
          <IconComp size={13} strokeWidth={1.8} />
        </div>

        {/* Title */}
        <span
          style={{
            fontSize: 11.5,
            fontWeight: 600,
            color: active ? "#f4f4f8" : "#c8c8d4",
            letterSpacing: -0.2,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            flex: 1,
            transition: "color 0.2s",
          }}
        >
          {data.title}
        </span>
      </div>

      {/* Description */}
      {data.description && (
        <p
          style={{
            margin: "0 0 8px",
            fontSize: 9.5,
            color: active ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.25)",
            lineHeight: 1.5,
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            transition: "color 0.2s",
          }}
        >
          {data.description}
        </p>
      )}

      {/* Footer: phase label left, type badge right */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
        {data.phase ? (
          <span style={{ fontSize: 8.5, color: "rgba(165,180,252,0.38)", fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase" }}>
            {data.phase.length > 16 ? data.phase.slice(0, 15) + "…" : data.phase}
          </span>
        ) : <span />}

        {/* Type badge */}
        <span
          style={{
            fontSize: 8,
            fontWeight: 700,
            letterSpacing: 0.4,
            color: meta.color,
            background: `${meta.color}16`,
            border: `0.5px solid ${meta.color}30`,
            borderRadius: 6,
            padding: "2px 6px",
            textTransform: "uppercase",
          }}
        >
          {meta.label}
        </span>
      </div>

      {/* React Flow handles */}
      <Handle type="target" position={Position.Top}    style={{ background: meta.color, width: 6, height: 6, border: "none" }} />
      <Handle type="source" position={Position.Bottom} style={{ background: meta.color, width: 6, height: 6, border: "none" }} />
    </div>
  )
}

export const WorkflowNode = memo(WorkflowNodeComponent)
