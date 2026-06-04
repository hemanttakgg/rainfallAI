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

  return (
    <div
      className="workflow-node"
      style={{
        width: 260,
        minHeight: 126,
        background: active ? meta.bg : "linear-gradient(180deg, rgba(15,18,29,0.98), rgba(8,10,17,0.98))",
        border: `${active ? 1.6 : 1}px solid ${active ? meta.color : "rgba(255,255,255,0.1)"}`,
        borderRadius: 12,
        padding: "15px 15px 13px",
        fontFamily: "'Geist', 'SF Pro Text', system-ui, sans-serif",
        boxShadow: active ? `0 0 26px ${meta.glow}, 0 18px 42px rgba(0,0,0,0.38)` : "0 12px 32px rgba(0,0,0,0.28)",
        transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
        position: "relative",
        cursor: "grab",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 12,
          right: 12,
          height: 3,
          borderRadius: 2,
          background: meta.color,
          opacity: active ? 0.95 : 0.34,
          transition: "opacity 0.2s",
        }}
      />

      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: data.description ? 8 : 0 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            background: active ? `${meta.color}22` : "rgba(255,255,255,0.055)",
            border: `0.8px solid ${active ? `${meta.color}55` : "rgba(255,255,255,0.08)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: active ? meta.color : `${meta.color}9a`,
            flexShrink: 0,
            transition: "background 0.2s, color 0.2s",
          }}
        >
          <IconComp size={15} strokeWidth={1.8} />
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 750,
              color: active ? "#f8fafc" : "#e6e9f2",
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
              {data.phase.length > 24 ? `${data.phase.slice(0, 23)}...` : data.phase}
            </div>
          )}
        </div>
      </div>

      {data.description && (
        <p
          style={{
            margin: "0 0 10px",
            fontSize: 11,
            color: active ? "rgba(255,255,255,0.64)" : "rgba(255,255,255,0.48)",
            lineHeight: 1.55,
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            transition: "color 0.2s",
          }}
        >
          {data.description}
        </p>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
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

      <Handle type="target" position={Position.Top} style={{ background: meta.color, width: 7, height: 7, border: "1px solid rgba(5,7,11,0.8)" }} />
      <Handle type="source" position={Position.Bottom} style={{ background: meta.color, width: 7, height: 7, border: "1px solid rgba(5,7,11,0.8)" }} />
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
