"use client"

import { memo } from "react"
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"
import { NODE_META } from "@/app/components/lib/nodeConfig"

type WorkflowNode = Node<WorkflowNodeData, "workflowNode">

function WorkflowNodeComponent({ data, selected }: NodeProps<WorkflowNode>) {
  const meta = NODE_META[data.type ?? "step"]
  const IconComp = meta.icon
  const active = selected
  const risk = data.risk
  const confidence = data.confidence
  const primaryReference = data.codeReferences?.[0]
  const dimmed = Boolean(data.dimmed)
  const connected = Boolean(data.connected)
  const nodeStateBorder = active || connected ? meta.color : "rgba(148,163,184,0.18)"
  const nodeStateBg = active
    ? meta.bg
    : connected
      ? `linear-gradient(180deg, ${meta.color}1c, rgba(9,12,20,0.98))`
      : "linear-gradient(180deg, rgba(17,21,33,0.98), rgba(9,12,20,0.98))"

  return (
    <div
      className="workflow-node"
      style={{
        width: 300,
        minHeight: 136,
        background: nodeStateBg,
        border: `${active || connected ? 1.4 : 1}px solid ${nodeStateBorder}`,
        borderRadius: 8,
        padding: "14px 15px 12px",
        fontFamily: "'Geist', 'SF Pro Text', system-ui, sans-serif",
        boxShadow: active
          ? `0 0 0 1px ${meta.color}33, 0 18px 42px rgba(0,0,0,0.42), 0 0 22px ${meta.glow}`
          : connected
            ? `0 16px 36px rgba(0,0,0,0.34), 0 0 18px ${meta.glow}`
            : "0 10px 26px rgba(0,0,0,0.28)",
        transition: "opacity 0.2s, filter 0.2s, border-color 0.2s, background 0.2s, box-shadow 0.2s",
        position: "relative",
        cursor: "grab",
        opacity: dimmed ? 0.34 : 1,
        filter: dimmed ? "saturate(0.6)" : "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 10,
          bottom: 10,
          left: 0,
          width: 3,
          borderRadius: "0 3px 3px 0",
          background: meta.color,
          opacity: active || connected ? 0.95 : 0.44,
          transition: "opacity 0.2s",
        }}
      />

      <div style={{ display: "flex", alignItems: "flex-start", gap: 11, marginBottom: data.description ? 8 : 0 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: active || connected ? `${meta.color}22` : "rgba(255,255,255,0.045)",
            border: `1px solid ${active || connected ? `${meta.color}55` : "rgba(255,255,255,0.08)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: active || connected ? meta.color : `${meta.color}9a`,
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
              fontSize: 9.5,
              color: active || connected ? meta.color : "rgba(203,213,225,0.42)",
              fontWeight: 800,
              letterSpacing: 0,
              textTransform: "uppercase",
            }}
          >
            {data.order ? `Step ${String(data.order).padStart(2, "0")}` : meta.label}
          </div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 750,
              color: active || connected ? "#f8fafc" : "#dbe4f0",
              letterSpacing: 0,
              lineHeight: 1.25,
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              transition: "color 0.2s",
            }}
          >
            {data.title}
          </div>
          {data.phase && (
            <div
              style={{
                marginTop: 4,
                fontSize: 9.5,
                color: "rgba(165,180,252,0.42)",
                fontWeight: 700,
                letterSpacing: 0.8,
                textTransform: "uppercase",
              }}
            >
              {data.phase.length > 28 ? `${data.phase.slice(0, 27)}...` : data.phase}
            </div>
          )}
        </div>
      </div>

      {data.description && (
        <p
          style={{
            margin: "0 0 10px",
            fontSize: 11.5,
            color: active || connected ? "rgba(241,245,249,0.72)" : "rgba(203,213,225,0.58)",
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

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 5 }}>
        <Badge color={meta.color} border={`${meta.color}30`} bg={`${meta.color}16`}>
          {meta.label}
        </Badge>
        {primaryReference && (
          <Badge color="#bae6fd" border="rgba(125,211,252,0.22)" bg="rgba(14,165,233,0.1)">
            {formatReferenceLabel(primaryReference.file, primaryReference.lines)}
          </Badge>
        )}
        {risk && (
          <Badge
            color={risk === "high" ? "#fecaca" : risk === "medium" ? "#fde68a" : "#bbf7d0"}
            border={risk === "high" ? "rgba(248,113,113,0.28)" : risk === "medium" ? "rgba(251,191,36,0.28)" : "rgba(74,222,128,0.24)"}
            bg={risk === "high" ? "rgba(248,113,113,0.13)" : risk === "medium" ? "rgba(251,191,36,0.12)" : "rgba(74,222,128,0.11)"}
          >
            {risk} risk
          </Badge>
        )}
        {confidence && (
          <span style={{ marginLeft: "auto" }}>
            <Badge color="rgba(226,232,255,0.44)" border="rgba(255,255,255,0.08)" bg="rgba(255,255,255,0.045)">
              {confidence}
            </Badge>
          </span>
        )}
      </div>

      <Handle type="target" position={Position.Top} style={{ background: meta.color, width: 8, height: 8, border: "1px solid rgba(5,7,11,0.8)" }} />
      <Handle type="source" position={Position.Bottom} style={{ background: meta.color, width: 8, height: 8, border: "1px solid rgba(5,7,11,0.8)" }} />
    </div>
  )
}

function Badge({
  children,
  color,
  border,
  bg,
}: {
  children: React.ReactNode
  color: string
  border: string
  bg: string
}) {
  return (
    <span
      style={{
        fontSize: 8.5,
        fontWeight: 800,
        letterSpacing: 0.4,
        color,
        background: bg,
        border: `0.5px solid ${border}`,
        borderRadius: 6,
        padding: "2px 6px",
        textTransform: "uppercase",
      }}
    >
      {children}
    </span>
  )
}

function formatReferenceLabel(file?: string, lines?: string) {
  const fallback = "Code ref"
  if (!file) return fallback

  const name = file.split(/[\\/]/).filter(Boolean).pop() || file
  return lines ? `${name}:${lines}` : name
}

export const WorkflowNode = memo(WorkflowNodeComponent)
