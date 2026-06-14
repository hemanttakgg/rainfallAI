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
  const isRisky = data.risk === "high" || data.type === "error"
  const nodeStateBorder = active || connected ? meta.color : isLight ? "#d8dee9" : "rgba(148,163,184,0.2)"
  const chipBorder = isLight ? "rgba(15,23,42,0.1)" : "rgba(148,163,184,0.16)"
  const chipBackground = isLight ? "rgba(248,250,252,0.88)" : "rgba(255,255,255,0.045)"
  const chipColor = isLight ? "#475569" : "rgba(226,232,240,0.64)"
  const riskColor =
    data.risk === "high" ? "#fb7185" :
    data.risk === "medium" ? "#fbbf24" :
    data.risk === "low" ? "#34d399" :
    undefined
  const order = typeof data.order === "number" ? String(data.order).padStart(2, "0") : null

  return (
    <div
      className="workflow-node"
      style={{
        width: WORKFLOW_NODE_WIDTH,
        minHeight: WORKFLOW_NODE_HEIGHT,
        background: isLight
          ? "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.96))"
          : `radial-gradient(circle at 12% 0%, ${meta.color}24, transparent 36%), linear-gradient(180deg, rgba(17,24,39,0.96), rgba(6,10,18,0.98) 74%)`,
        border: `${active || connected ? 1.5 : 1}px solid ${nodeStateBorder}`,
        borderRadius: 14,
        padding: 0,
        fontFamily: "'Geist', 'SF Pro Text', system-ui, sans-serif",
        boxShadow: active
          ? `0 0 0 4px ${meta.color}20, 0 24px 70px ${isLight ? "rgba(15,23,42,0.13)" : "rgba(0,0,0,0.62)"}, 0 0 42px ${meta.color}18`
          : connected
            ? `0 0 0 3px ${meta.color}12, 0 18px 48px ${isLight ? "rgba(15,23,42,0.1)" : "rgba(0,0,0,0.46)"}`
            : isLight ? "0 14px 42px rgba(15,23,42,0.08)" : "0 22px 60px rgba(0,0,0,0.42)",
        transition: "opacity 0.2s, filter 0.2s, border-color 0.2s, background 0.2s, box-shadow 0.2s, transform 0.2s",
        position: "relative",
        cursor: "grab",
        opacity: dimmed ? 0.42 : 1,
        filter: dimmed ? "saturate(0.75)" : "none",
        overflowWrap: "anywhere",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isLight
            ? `linear-gradient(90deg, ${meta.color}12, transparent 34%)`
            : "linear-gradient(135deg, rgba(255,255,255,0.08), transparent 34%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "0 0 auto 0",
          height: 2,
          background: `linear-gradient(90deg, ${meta.color}, transparent 76%)`,
          opacity: active || connected ? 0.95 : 0.62,
          pointerEvents: "none",
        }}
      />
      {isRisky && (
        <div
          style={{
            position: "absolute",
            inset: "0 auto 0 0",
            width: 3,
            background: "linear-gradient(180deg, #fb7185, rgba(251,113,133,0.18))",
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative", padding: "16px 18px 14px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 13 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: isLight
              ? `linear-gradient(180deg, ${meta.color}16, ${meta.color}08)`
              : `linear-gradient(180deg, ${meta.color}2b, rgba(255,255,255,0.04))`,
            border: `1px solid ${isLight ? `${meta.color}2d` : `${meta.color}42`}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: meta.color,
            flexShrink: 0,
            transition: "background 0.2s, color 0.2s",
            boxShadow: isLight ? "none" : `0 0 28px ${meta.color}14`,
          }}
        >
          <IconComp size={18} strokeWidth={1.85} />
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 6,
              fontSize: 10.5,
              color: isLight ? "#64748b" : "rgba(203,213,225,0.56)",
              fontWeight: 780,
              letterSpacing: 0,
            }}
          >
            <span style={{ textTransform: "uppercase" }}>{isDecision ? "Branch logic" : meta.label}</span>
            {order && (
              <span style={{ color: isLight ? "#94a3b8" : "rgba(148,163,184,0.58)", fontVariantNumeric: "tabular-nums" }}>
                {order}
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: 17,
              fontWeight: 780,
              color: isLight ? "#111827" : "#e5edf7",
              letterSpacing: 0,
              lineHeight: 1.2,
              overflowWrap: "anywhere",
              transition: "color 0.2s",
            }}
          >
            {data.title}
          </div>
        </div>
      </div>

      {data.description && (
        <p
          style={{
            margin: "11px 0 0 55px",
            fontSize: 12.5,
            color: isLight ? "#64748b" : "rgba(203,213,225,0.66)",
            lineHeight: 1.42,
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

        {(data.phase || data.risk || data.confidence) && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, margin: "13px 0 0 55px" }}>
            {data.phase && (
              <span style={{ maxWidth: 170, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", border: `1px solid ${chipBorder}`, background: chipBackground, color: chipColor, borderRadius: 999, padding: "4px 8px", fontSize: 10.5, fontWeight: 720 }}>
                {data.phase}
              </span>
            )}
            {data.risk && (
              <span style={{ border: `1px solid ${riskColor}36`, background: `${riskColor}12`, color: riskColor, borderRadius: 999, padding: "4px 8px", fontSize: 10.5, fontWeight: 780 }}>
                {data.risk} risk
              </span>
            )}
            {data.confidence && (
              <span style={{ border: `1px solid ${isLight ? "rgba(14,165,233,0.24)" : "rgba(125,211,252,0.24)"}`, background: isLight ? "rgba(14,165,233,0.08)" : "rgba(125,211,252,0.08)", color: isLight ? "#0369a1" : "#7dd3fc", borderRadius: 999, padding: "4px 8px", fontSize: 10.5, fontWeight: 780 }}>
                {data.confidence} confidence
              </span>
            )}
          </div>
        )}
      </div>

      <Handle type="target" position={isArchitecture ? Position.Left : Position.Top} style={{ background: meta.color, width: 9, height: 9, border: `2px solid ${isLight ? "#ffffff" : "#07111f"}`, opacity: active || connected ? 1 : 0.58 }} />
      <Handle type="source" position={isArchitecture ? Position.Right : Position.Bottom} style={{ background: meta.color, width: 9, height: 9, border: `2px solid ${isLight ? "#ffffff" : "#07111f"}`, opacity: active || connected ? 1 : 0.58 }} />
    </div>
  )
}

export const WorkflowNode = memo(WorkflowNodeComponent)
