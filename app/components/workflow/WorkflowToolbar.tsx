"use client"

import { useState, type CSSProperties } from "react"
import { useReactFlow } from "@xyflow/react"
import { Map as MapIcon, Maximize2, Minimize2, RotateCcw, Search, ZoomIn, ZoomOut } from "lucide-react"
import type { WorkflowNode } from "@/app/components/workflow/types/workflow"

interface Props {
  title: string
  summary?: string
  graphType?: string
  insights?: string[]
  nodeCount: number
  edgeCount: number
  rawNodes: WorkflowNode[]
  stats: {
    starts: number
    endings: number
    branches: number
  }
  showMinimap: boolean
  onToggleMinimap: () => void
  fullscreen?: boolean
  onOpenFullscreen?: () => void
  onCloseFullscreen?: () => void
}

export function WorkflowToolbar({
  title,
  summary,
  graphType,
  insights,
  nodeCount,
  edgeCount,
  rawNodes,
  stats,
  showMinimap,
  onToggleMinimap,
  fullscreen = false,
  onOpenFullscreen,
  onCloseFullscreen,
}: Props) {
  const { zoomIn, zoomOut, fitView, setCenter } = useReactFlow()
  const [searchQuery, setSearchQuery] = useState("")

  const searchResults = searchQuery.trim()
    ? rawNodes.filter(
        (n) =>
          n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.phase?.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8)
    : []

  function focusNode(nodeId: string) {
    setCenter(0, 0, { zoom: 1.2 })
    fitView({ nodes: [{ id: nodeId }], duration: 500, padding: 0.3 })
    setSearchQuery("")
  }

  const btnStyle: CSSProperties = {
    width: 28,
    height: 28,
    borderRadius: 6,
    border: "1px solid rgba(165,180,252,0.12)",
    background: "rgba(255,255,255,0.045)",
    color: "rgba(226,232,255,0.52)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        minHeight: 58,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 12px 8px 14px",
        background: "rgba(7,10,18,0.88)",
        borderBottom: "1px solid rgba(165,180,252,0.12)",
        backdropFilter: "blur(16px)",
        zIndex: 10,
        fontFamily: "'Geist', system-ui, sans-serif",
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#eef2ff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {title}
          </div>
          {graphType && (
            <span style={{ flexShrink: 0, border: "1px solid rgba(34,211,238,0.22)", background: "rgba(34,211,238,0.08)", color: "#a5f3fc", borderRadius: 999, padding: "2px 7px", fontSize: 9, fontWeight: 800, textTransform: "uppercase" }}>
              {graphType}
            </span>
          )}
        </div>
        <div style={{ fontSize: 10.5, color: "rgba(226,232,255,0.38)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {summary || `${nodeCount} nodes / ${edgeCount} connections`}
        </div>
        {insights && insights.length > 0 && (
          <div style={{ marginTop: 3, fontSize: 9.5, color: "rgba(251,191,36,0.62)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {insights[0]}
          </div>
        )}
      </div>

      <div style={{ display: fullscreen ? "flex" : "none", gap: 6, flexShrink: 0 }}>
        <Metric label="Starts" value={stats.starts} />
        <Metric label="Branches" value={stats.branches} />
        <Metric label="Ends" value={stats.endings} />
      </div>

      <div style={{ position: "relative", width: 210, flexShrink: 0 }}>
        <Search size={12} style={{ position: "absolute", left: 10, top: 8, color: "rgba(226,232,255,0.32)", pointerEvents: "none" }} />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search nodes..."
          style={{
            width: "100%",
            height: 28,
            padding: "0 11px 0 28px",
            borderRadius: 7,
            background: "rgba(255,255,255,0.045)",
            border: "1px solid rgba(165,180,252,0.12)",
            color: "#eef2ff",
            fontSize: 11,
            outline: "none",
          }}
        />

        {searchQuery.trim() && searchResults.length > 0 && (
          <div
            style={{
              position: "absolute",
              top: 34,
              left: 0,
              right: 0,
              maxHeight: 190,
              overflowY: "auto",
              borderRadius: 8,
              background: "rgba(8,11,20,0.98)",
              border: "1px solid rgba(165,180,252,0.14)",
              backdropFilter: "blur(16px)",
              zIndex: 100,
              boxShadow: "0 18px 42px rgba(0,0,0,0.5)",
            }}
          >
            {searchResults.map((node) => (
              <button
                key={node.id}
                onClick={() => focusNode(node.id)}
                style={{
                  width: "100%",
                  padding: "9px 11px",
                  border: "none",
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                  background: "transparent",
                  color: "#eef2ff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700 }}>{node.title}</div>
                {node.phase && (
                  <div style={{ fontSize: 9, marginTop: 2, color: "rgba(226,232,255,0.36)" }}>{node.phase}</div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
        {[
          { icon: ZoomOut, action: () => zoomOut({ duration: 200 }), title: "Zoom out" },
          { icon: ZoomIn, action: () => zoomIn({ duration: 200 }), title: "Zoom in" },
          { icon: RotateCcw, action: () => fitView({ duration: 400, padding: 0.12 }), title: "Fit view" },
          { icon: MapIcon, action: onToggleMinimap, title: "Toggle minimap", active: showMinimap },
          fullscreen
            ? { icon: Minimize2, action: onCloseFullscreen, title: "Close fullscreen" }
            : { icon: Maximize2, action: onOpenFullscreen, title: "Open fullscreen" },
        ].filter((item) => Boolean(item.action)).map(({ icon: Icon, action, title: t, active }) => (
          <button
            key={t}
            onClick={action}
            title={t}
            style={{
              ...btnStyle,
              background: active ? "rgba(56,189,248,0.14)" : btnStyle.background,
              borderColor: active ? "rgba(56,189,248,0.32)" : "rgba(165,180,252,0.12)",
              color: active ? "#7dd3fc" : btnStyle.color,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = active ? "rgba(56,189,248,0.2)" : "rgba(255,255,255,0.09)"
              e.currentTarget.style.color = active ? "#bae6fd" : "#fff"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = active ? "rgba(56,189,248,0.14)" : "rgba(255,255,255,0.045)"
              e.currentTarget.style.color = active ? "#7dd3fc" : "rgba(226,232,255,0.52)"
            }}
          >
            <Icon size={12} />
          </button>
        ))}
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div
      style={{
        minWidth: 64,
        height: 32,
        borderRadius: 7,
        border: "1px solid rgba(148,163,184,0.12)",
        background: "rgba(15,23,42,0.64)",
        padding: "4px 8px",
      }}
    >
      <div style={{ fontSize: 11, color: "#eef2ff", fontWeight: 800, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ marginTop: 3, fontSize: 8.5, color: "rgba(203,213,225,0.42)", fontWeight: 800, textTransform: "uppercase" }}>
        {label}
      </div>
    </div>
  )
}
