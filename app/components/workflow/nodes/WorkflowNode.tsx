"use client"

import { memo } from "react"
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"
import { NODE_META } from "@/app/components/lib/nodeConfig"
import { WORKFLOW_NODE_HEIGHT, WORKFLOW_NODE_WIDTH } from "@/app/components/lib/dagreLayout"

type WorkflowNode = Node<WorkflowNodeData, "workflowNode">

function WorkflowNodeComponent({ data, selected }: NodeProps<WorkflowNode>) {
  const meta = NODE_META[data.type ?? "step"]
  const IconComp = meta.icon
  const active = selected
  const dimmed = Boolean(data.dimmed)
  const connected = Boolean(data.connected)
  const isLight = data.theme !== "dark"
  const isArchitecture = data.layout === "architecture"
  const isDecision = !isArchitecture && data.type === "decision"
  const nodeStateBorder = active || connected ? meta.color : isLight ? "#d8dee9" : "rgba(148,163,184,0.22)"

  return (
    <div
      className="workflow-node"
      style={{
        width: WORKFLOW_NODE_WIDTH,
        minHeight: WORKFLOW_NODE_HEIGHT,
        background: isLight ? "#ffffff" : "linear-gradient(180deg, rgba(17,21,33,0.98), rgba(9,12,20,0.98))",
        border: `${active || connected ? 1.5 : 1}px solid ${nodeStateBorder}`,
        borderRadius: 8,
        padding: isDecision ? "12px 28px" : "12px 14px",
        fontFamily: "'Geist', 'SF Pro Text', system-ui, sans-serif",
        clipPath: isDecision
          ? "polygon(8% 0, 92% 0, 100% 50%, 92% 100%, 8% 100%, 0 50%)"
          : undefined,
        boxShadow: active
          ? `0 0 0 3px ${meta.color}1f, 0 10px 24px ${isLight ? "rgba(15,23,42,0.1)" : "rgba(0,0,0,0.42)"}`
          : connected
            ? `0 0 0 2px ${meta.color}16, 0 8px 20px ${isLight ? "rgba(15,23,42,0.08)" : "rgba(0,0,0,0.32)"}`
            : isLight ? "0 6px 18px rgba(15,23,42,0.07)" : "0 10px 26px rgba(0,0,0,0.28)",
        transition: "opacity 0.2s, filter 0.2s, border-color 0.2s, background 0.2s, box-shadow 0.2s",
        position: "relative",
        cursor: "grab",
        opacity: dimmed ? 0.42 : 1,
        filter: dimmed ? "saturate(0.75)" : "none",
        overflowWrap: "anywhere",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
        <div
          style={{
            width: isDecision ? 32 : 36,
            height: isDecision ? 32 : 36,
            borderRadius: 8,
            background: isLight ? `${meta.color}12` : `${meta.color}18`,
            border: `1px solid ${isLight ? `${meta.color}26` : `${meta.color}36`}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: meta.color,
            flexShrink: 0,
            transition: "background 0.2s, color 0.2s",
          }}
        >
          <IconComp size={15} strokeWidth={1.8} />
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              marginBottom: 4,
              fontSize: 11,
              color: isLight ? "#7b8798" : "rgba(203,213,225,0.52)",
              fontWeight: 650,
              letterSpacing: 0,
            }}
          >
            {isDecision ? "Branch" : meta.label}
          </div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 720,
              color: isLight ? "#111827" : "#e5edf7",
              letterSpacing: 0,
              lineHeight: 1.25,
              overflowWrap: "anywhere",
              transition: "color 0.2s",
            }}
          >
            {data.title}
          </div>
        </div>
      </div>

      {data.description && !isDecision && (
        <p
          style={{
            margin: "9px 0 0 47px",
            fontSize: 12,
            color: isLight ? "#64748b" : "rgba(203,213,225,0.62)",
            lineHeight: 1.35,
            overflowWrap: "anywhere",
            display: "-webkit-box",
            overflow: "hidden",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            transition: "color 0.2s",
          }}
        >
          {data.description}
        </p>
      )}

      <Handle type="target" position={isArchitecture ? Position.Left : Position.Top} style={{ background: isLight ? "#cbd5e1" : meta.color, width: 7, height: 7, border: `1px solid ${isLight ? "#ffffff" : "rgba(5,7,11,0.8)"}` }} />
      <Handle type="source" position={isArchitecture ? Position.Right : Position.Bottom} style={{ background: isLight ? "#cbd5e1" : meta.color, width: 7, height: 7, border: `1px solid ${isLight ? "#ffffff" : "rgba(5,7,11,0.8)"}` }} />
    </div>
  )
}

export const WorkflowNode = memo(WorkflowNodeComponent)
