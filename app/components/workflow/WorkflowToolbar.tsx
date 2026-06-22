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
    width: 30,
    height: 30,
    borderRadius: 8,
    border: "1px solid rgba(125,211,252,0.14)",
    background: "rgba(255,255,255,0.052)",
    color: "rgba(226,232,255,0.58)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }

  return (
    <>
    <div
      className="workflow-toolbar"
      style={{
        position: "absolute",
        top: 14,
        left: 14,
        right: 14,
        minHeight: 62,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "9px 12px 9px 16px",
        background: "linear-gradient(180deg, rgba(8,13,24,0.9), rgba(5,9,17,0.82))",
        border: "1px solid rgba(125,211,252,0.14)",
        borderRadius: 14,
        boxShadow: "0 22px 60px rgba(0,0,0,0.36), inset 0 1px 0 rgba(255,255,255,0.06)",
        backdropFilter: "blur(18px)",
        zIndex: 10,
        fontFamily: "'Geist', system-ui, sans-serif",
      }}
    >
      <div className="workflow-toolbar-title" style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 820, color: "#eef2ff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {title}
          </div>
          {graphType && (
            <span style={{ flexShrink: 0, border: "1px solid rgba(34,211,238,0.22)", background: "rgba(34,211,238,0.09)", color: "#a5f3fc", borderRadius: 999, padding: "3px 8px", fontSize: 9.5, fontWeight: 820, textTransform: "uppercase" }}>
              {graphType}
            </span>
          )}
        </div>
        <div style={{ fontSize: 11, color: "rgba(226,232,255,0.44)", marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {summary || `${nodeCount} nodes / ${edgeCount} connections`}
        </div>
        {insights && insights.length > 0 && (
          <div style={{ marginTop: 3, fontSize: 9.5, color: "rgba(251,191,36,0.62)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {insights[0]}
          </div>
        )}
      </div>

      <div className="workflow-toolbar-stats" style={{ display: fullscreen ? "flex" : "none", gap: 7, flexShrink: 0 }}>
        <Metric label="Starts" value={stats.starts} />
        <Metric label="Branches" value={stats.branches} />
        <Metric label="Ends" value={stats.endings} />
      </div>

      <div className="workflow-toolbar-search" style={{ position: "relative", width: 224, flexShrink: 0 }}>
        <Search size={13} style={{ position: "absolute", left: 11, top: 9, color: "rgba(226,232,255,0.34)", pointerEvents: "none" }} />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search nodes..."
          style={{
            width: "100%",
            height: 31,
            padding: "0 12px 0 31px",
            borderRadius: 9,
            background: "rgba(255,255,255,0.052)",
            border: "1px solid rgba(125,211,252,0.14)",
            color: "#eef2ff",
            fontSize: 11.5,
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
              borderRadius: 10,
              background: "rgba(8,12,22,0.98)",
              border: "1px solid rgba(125,211,252,0.16)",
              backdropFilter: "blur(16px)",
              zIndex: 100,
              boxShadow: "0 22px 54px rgba(0,0,0,0.54)",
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

      <div className="workflow-toolbar-controls" style={{ display: "flex", gap: 5, flexShrink: 0 }}>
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
              borderColor: active ? "rgba(56,189,248,0.34)" : "rgba(125,211,252,0.14)",
              color: active ? "#7dd3fc" : btnStyle.color,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = active ? "rgba(56,189,248,0.2)" : "rgba(255,255,255,0.1)"
              e.currentTarget.style.color = active ? "#bae6fd" : "#fff"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = active ? "rgba(56,189,248,0.14)" : "rgba(255,255,255,0.052)"
              e.currentTarget.style.color = active ? "#7dd3fc" : "rgba(226,232,255,0.52)"
            }}
          >
            <Icon size={12} />
          </button>
        ))}
      </div>
    </div>
    <style>{`
      @media (max-width: 680px) {
        .workflow-toolbar {
          top: 10px !important;
          left: 10px !important;
          right: 10px !important;
          min-height: 0 !important;
          flex-wrap: wrap !important;
          align-items: stretch !important;
          gap: 8px !important;
          padding: 8px !important;
          border-radius: 12px !important;
        }
        .workflow-toolbar-title {
          flex: 1 1 100% !important;
          order: 1 !important;
        }
        .workflow-toolbar-stats {
          display: none !important;
        }
        .workflow-toolbar-search {
          order: 2 !important;
          flex: 1 1 148px !important;
          width: auto !important;
          min-width: 0 !important;
        }
        .workflow-toolbar-controls {
          order: 3 !important;
          gap: 4px !important;
        }
        .workflow-toolbar-controls button {
          width: 28px !important;
          height: 28px !important;
          border-radius: 7px !important;
        }
      }
      @media (max-width: 380px) {
        .workflow-toolbar {
          gap: 6px !important;
        }
        .workflow-toolbar-title {
          display: none !important;
        }
        .workflow-toolbar-search {
          flex-basis: 100% !important;
        }
        .workflow-toolbar-controls {
          margin-left: auto !important;
        }
      }
    `}</style>
    </>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div
      style={{
        minWidth: 64,
        height: 36,
        borderRadius: 9,
        border: "1px solid rgba(125,211,252,0.13)",
        background: "rgba(255,255,255,0.045)",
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
