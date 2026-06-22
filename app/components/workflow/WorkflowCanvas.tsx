"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  useViewport,
  MarkerType,
  type Node,
  type Edge,
  type EdgeMouseHandler,
  type NodeMouseHandler,
  type NodeTypes,
  type EdgeTypes,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"

import { WorkflowNode } from "./nodes/WorkflowNode"
import { WorkflowEdge } from "./edges/WorkflowEdge"
import { WorkflowToolbar } from "./WorkflowToolbar"
import { WorkflowSidebar } from "./WorkflowSidebar"
import { useWorkflowLayout } from "@/app/components/hooks/useWorkflowLayout"
import { NODE_META } from "@/app/components/lib/nodeConfig"
import { WORKFLOW_NODE_HEIGHT, WORKFLOW_NODE_WIDTH } from "@/app/components/lib/dagreLayout"
import type { FlowData, NodeType } from "@/app/components/workflow/types/workflow"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"

const NODE_TYPES: NodeTypes = {
  workflowNode: WorkflowNode as unknown as NodeTypes[string],
}
const EDGE_TYPES: EdgeTypes = {
  workflowEdge: WorkflowEdge as unknown as EdgeTypes[string],
}

function ScaleIndicator({ theme, compact }: { theme: "dark" | "light"; compact: boolean }) {
  const { zoom } = useViewport()
  const isLight = theme === "light"

  return (
    <div style={{
      position: "absolute", bottom: compact ? 14 : 18, left: compact ? 66 : 86,
      fontSize: 10.5, color: isLight ? "#64748b" : "rgba(226,232,240,0.54)",
      background: isLight ? "rgba(255,255,255,0.92)" : "rgba(9,14,25,0.86)", borderRadius: 999,
      padding: "5px 9px", fontVariantNumeric: "tabular-nums",
      border: isLight ? "1px solid #e2e8f0" : "1px solid rgba(125,211,252,0.16)",
      zIndex: 5, pointerEvents: "none",
      boxShadow: isLight ? "0 8px 18px rgba(15,23,42,0.08)" : "0 16px 38px rgba(0,0,0,0.34)",
      backdropFilter: "blur(14px)",
    }}>
      {Math.round(zoom * 100)}%
    </div>
  )
}

interface Props {
  data: FlowData
  title: string
  theme?: "dark" | "light"
  fullscreen?: boolean
  minimapDefault?: boolean
  onOpenFullscreen?: () => void
  onCloseFullscreen?: () => void
}

export function WorkflowCanvas({
  data,
  title,
  theme = "dark",
  fullscreen = false,
  minimapDefault = false,
  onOpenFullscreen,
  onCloseFullscreen,
}: Props) {
  const isLight = theme === "light"
  const { nodes, edges, isLayoutReady } = useWorkflowLayout(data)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const [showMinimap, setShowMinimap] = useState(minimapDefault)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [viewportSize, setViewportSize] = useState({ width: 1, height: 1 })

  useEffect(() => {
    const element = canvasRef.current
    if (!element) return

    const updateSize = () => {
      const rect = element.getBoundingClientRect()
      setViewportSize({ width: rect.width, height: rect.height })
    }

    updateSize()
    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(element)

    return () => resizeObserver.disconnect()
  }, [])

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  )
  const selectedNeighborhood = useMemo(() => {
    if (!selectedNodeId) return null

    const ids = new Set<string>([selectedNodeId])
    edges.forEach((edge) => {
      if (edge.source === selectedNodeId) ids.add(edge.target)
      if (edge.target === selectedNodeId) ids.add(edge.source)
    })

    return ids
  }, [edges, selectedNodeId])

  const annotatedEdges = useMemo(() => {
    const nodeTypeMap = new Map(nodes.map((n) => [n.id, n.data.type]))
    return edges.map((e) => ({
      ...e,
      markerEnd: {
        ...(typeof e.markerEnd === "object" ? e.markerEnd : {}),
        type: MarkerType.ArrowClosed,
        color: getWorkflowEdgeColor(e.data?.kind),
      },
      selected:
        e.id === selectedEdgeId ||
        (selectedNodeId !== null && (e.source === selectedNodeId || e.target === selectedNodeId)),
      data: {
        ...(e.data ?? {}),
        layout: data.layout ?? data.graphType,
        theme,
        active:
          e.id === selectedEdgeId ||
          (selectedNodeId !== null && (e.source === selectedNodeId || e.target === selectedNodeId)),
        dimmed:
          selectedNodeId !== null &&
          e.source !== selectedNodeId &&
          e.target !== selectedNodeId,
        sourceType: nodeTypeMap.get(e.source) ?? "step",
      },
    }))
  }, [data.graphType, data.layout, edges, nodes, selectedEdgeId, selectedNodeId, theme])

  const nodesWithSelection = useMemo(() =>
    nodes.map((n) => ({
      ...n,
      selected: n.id === selectedNodeId,
        data: {
          ...n.data,
          theme,
          layout: data.layout ?? data.graphType,
          connected: selectedNeighborhood?.has(n.id) && n.id !== selectedNodeId,
        dimmed: selectedNeighborhood !== null && !selectedNeighborhood.has(n.id),
      },
    })),
    [data.graphType, data.layout, nodes, selectedNeighborhood, selectedNodeId, theme]
  )

  const graphStats = useMemo(() => getGraphStats(nodes, edges), [nodes, edges])
  const initialZoom = fullscreen ? 0.78 : nodes.length > 14 ? 0.5 : nodes.length > 9 ? 0.58 : 0.68
  const compactCanvas = viewportSize.width < 420

  const onNodeClick: NodeMouseHandler = useCallback((_, node) => {
    setSelectedEdgeId(null)
    setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
  }, [])

  const onEdgeClick: EdgeMouseHandler = useCallback((_, edge) => {
    setSelectedNodeId(null)
    setSelectedEdgeId((prev) => (prev === edge.id ? null : edge.id))
  }, [])

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null)
    setSelectedEdgeId(null)
  }, [])

  if (!isLayoutReady) return <CanvasSkeleton theme={theme} />

  return (
    <div ref={canvasRef} style={{ position: "relative", width: "100%", height: "100%", minHeight: 0 }}>
      <ReactFlow
        nodes={nodesWithSelection}
        edges={annotatedEdges}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        edgesFocusable
        edgesReconnectable={false}
        fitView={fullscreen}
        fitViewOptions={{ padding: fullscreen ? 0.1 : 0.12, maxZoom: fullscreen ? 0.98 : 1.05 }}
        defaultViewport={{
          x: fullscreen ? 40 : 76,
          y: fullscreen ? 40 : 92,
          zoom: initialZoom,
        }}
        minZoom={0.08}
        maxZoom={2.8}
        style={{
          width: "100%",
          height: "100%",
          background: isLight
            ? "#f8fafc"
            : "radial-gradient(circle at 50% 0%, rgba(34,211,238,0.12), transparent 34%), radial-gradient(circle at 15% 25%, rgba(96,165,250,0.1), transparent 30%), radial-gradient(circle at 82% 72%, rgba(168,85,247,0.08), transparent 32%), linear-gradient(135deg, #060b13 0%, #030509 54%, #080b14 100%)",
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={28}
          size={isLight ? 0.9 : 0.8}
          color={isLight ? "#d7dee8" : "rgba(148,163,184,0.075)"}
        />

        {showMinimap && (
          <WorkflowMiniMap
            nodes={nodesWithSelection as Node<WorkflowNodeData>[]}
            edges={edges}
            theme={theme}
            layout={data.layout ?? data.graphType}
            fullscreen={fullscreen}
            viewportSize={viewportSize}
          />
        )}

        <Controls
          position="bottom-left"
          showInteractive={false}
          style={{
            bottom: compactCanvas ? 14 : 18,
            left: compactCanvas ? 14 : 18,
            background: isLight ? "rgba(255,255,255,0.94)" : "rgba(9,14,25,0.86)",
            border: isLight ? "1px solid #dbe3ee" : "1px solid rgba(125,211,252,0.16)",
            borderRadius: 10,
            overflow: "hidden",
            boxShadow: isLight ? "0 10px 22px rgba(15,23,42,0.1)" : "0 18px 42px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.06)",
            backdropFilter: "blur(14px)",
          }}
        />

        <WorkflowToolbar
          title={title}
          summary={data.summary}
          graphType={data.graphType}
          insights={data.insights}
          nodeCount={data.nodes.length}
          edgeCount={data.edges.length}
          rawNodes={data.nodes}
          stats={graphStats}
          showMinimap={showMinimap}
          onToggleMinimap={() => setShowMinimap((s) => !s)}
          fullscreen={fullscreen}
          onOpenFullscreen={onOpenFullscreen}
          onCloseFullscreen={onCloseFullscreen}
        />

        <ScaleIndicator theme={theme} compact={compactCanvas} />
      </ReactFlow>

      <WorkflowSidebar
        selectedNode={selectedNode as Node<WorkflowNodeData> | null}
        allNodes={nodes as Node<WorkflowNodeData>[]}
        edges={edges}
        onClose={() => setSelectedNodeId(null)}
        onSelectNode={setSelectedNodeId}
      />
    </div>
  )
}

function CanvasSkeleton({ theme }: { theme: "dark" | "light" }) {
  const isLight = theme === "light"

  return (
    <div style={{
      width: "100%",
      height: "100%",
      minHeight: 400,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 18,
      background: isLight ? "#f8fafc" : "#08080f",
    }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 100, height: 58, borderRadius: 10, background: isLight ? "#ffffff" : "rgba(255,255,255,0.04)", border: isLight ? "1px solid #e2e8f0" : "1px solid rgba(255,255,255,0.07)", animation: `skelPulse 1.8s ease-in-out ${i * 0.2}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 2, height: 28, borderRadius: 1, background: isLight ? "#dbe3ee" : "rgba(255,255,255,0.08)", animation: `skelPulse 1.8s ease-in-out ${i * 0.3}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 100, height: 58, borderRadius: 10, background: isLight ? "#ffffff" : "rgba(255,255,255,0.04)", border: isLight ? "1px solid #e2e8f0" : "1px solid rgba(255,255,255,0.07)", animation: `skelPulse 1.8s ease-in-out ${i * 0.25 + 0.4}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 14, height: 14, borderRadius: "50%", border: isLight ? "2px solid #dbe3ee" : "2px solid rgba(165,180,252,0.15)", borderTopColor: isLight ? "#64748b" : "#a5b4fc", animation: "skelSpin 0.8s linear infinite" }} />
        <span style={{ fontSize: 12, color: isLight ? "#64748b" : "rgba(165,180,252,0.45)", fontFamily: "system-ui" }}>Rainfall is mapping the flow...</span>
      </div>
      <style>{`
        @keyframes skelPulse { 0%,100%{opacity:.4} 50%{opacity:.85} }
        @keyframes skelSpin { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}

function WorkflowMiniMap({
  nodes,
  edges,
  theme,
  layout,
  fullscreen,
  viewportSize,
}: {
  nodes: Node<WorkflowNodeData>[]
  edges: Edge[]
  theme: "dark" | "light"
  layout?: string
  fullscreen: boolean
  viewportSize: { width: number; height: number }
}) {
  const viewport = useViewport()
  const isLight = theme === "light"
  const isArchitecture = layout === "architecture"
  const compact = viewportSize.width < 420
  const width = compact ? Math.max(132, Math.min(154, viewportSize.width - 118)) : fullscreen ? 238 : 178
  const height = compact ? Math.round(width * 0.66) : fullscreen ? 156 : 122
  const nodeWidth = WORKFLOW_NODE_WIDTH
  const nodeHeight = WORKFLOW_NODE_HEIGHT
  const padding = 14

  const bounds = nodes.reduce(
    (acc, node) => ({
      minX: Math.min(acc.minX, node.position.x),
      minY: Math.min(acc.minY, node.position.y),
      maxX: Math.max(acc.maxX, node.position.x + nodeWidth),
      maxY: Math.max(acc.maxY, node.position.y + nodeHeight),
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
  )

  if (!nodes.length || !Number.isFinite(bounds.minX)) return null

  const graphWidth = Math.max(1, bounds.maxX - bounds.minX)
  const graphHeight = Math.max(1, bounds.maxY - bounds.minY)
  const scale = Math.min((width - padding * 2) / graphWidth, (height - padding * 2) / graphHeight)
  const offsetX = (width - graphWidth * scale) / 2
  const offsetY = (height - graphHeight * scale) / 2
  const nodeById = new Map(nodes.map((node) => [node.id, node]))

  const project = (x: number, y: number) => ({
    x: offsetX + (x - bounds.minX) * scale,
    y: offsetY + (y - bounds.minY) * scale,
  })
  const visibleWorld = {
    x: -viewport.x / viewport.zoom,
    y: -viewport.y / viewport.zoom,
    width: viewportSize.width / viewport.zoom,
    height: viewportSize.height / viewport.zoom,
  }
  const visibleTopLeft = project(visibleWorld.x, visibleWorld.y)
  const visibleBottomRight = project(visibleWorld.x + visibleWorld.width, visibleWorld.y + visibleWorld.height)
  const visibleRect = {
    x: Math.max(8, Math.min(width - 8, visibleTopLeft.x)),
    y: Math.max(8, Math.min(height - 8, visibleTopLeft.y)),
    width: Math.max(8, Math.min(width - 8, visibleBottomRight.x) - Math.max(8, Math.min(width - 8, visibleTopLeft.x))),
    height: Math.max(8, Math.min(height - 8, visibleBottomRight.y) - Math.max(8, Math.min(height - 8, visibleTopLeft.y))),
  }

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        right: compact ? 10 : 14,
        bottom: compact ? 10 : 14,
        width,
        height,
        zIndex: 9,
        borderRadius: 8,
        border: isLight ? "1px solid #dbe3ee" : "1px solid rgba(125,211,252,0.22)",
        background: isLight ? "#ffffff" : "linear-gradient(180deg, rgba(11,18,32,0.97), rgba(7,12,22,0.98))",
        boxShadow: isLight ? "0 12px 28px rgba(15,23,42,0.12)" : "0 18px 48px rgba(0,0,0,0.46), inset 0 1px 0 rgba(255,255,255,0.04)",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <rect
          x={8}
          y={8}
          width={width - 16}
          height={height - 16}
          rx={4}
          fill={isLight ? "#f8fafc" : "rgba(15,23,42,0.42)"}
          stroke={isLight ? "#e2e8f0" : "rgba(148,163,184,0.26)"}
        />
        {edges.map((edge) => {
          const source = nodeById.get(edge.source)
          const target = nodeById.get(edge.target)
          if (!source || !target) return null

          const start = isArchitecture
            ? project(source.position.x + nodeWidth, source.position.y + nodeHeight / 2)
            : project(source.position.x + nodeWidth / 2, source.position.y + nodeHeight)
          const end = isArchitecture
            ? project(target.position.x, target.position.y + nodeHeight / 2)
            : project(target.position.x + nodeWidth / 2, target.position.y)

          return (
            <line
              key={edge.id}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke={isLight ? "#cbd5e1" : "rgba(203,213,225,0.5)"}
              strokeWidth={1.15}
            />
          )
        })}
        {nodes.map((node) => {
          const data = node.data
          const meta = NODE_META[(data.type as NodeType) ?? "step"]
          const topLeft = project(node.position.x, node.position.y)
          const selected = Boolean(node.selected)
          const miniNodeWidth = Math.max(16, nodeWidth * scale)
          const miniNodeHeight = Math.max(10, nodeHeight * scale)

          return (
            <g key={node.id}>
              <rect
                x={topLeft.x}
                y={topLeft.y}
                width={miniNodeWidth}
                height={miniNodeHeight}
                rx={2}
                fill={isLight ? "#ffffff" : "rgba(15,23,42,0.92)"}
                stroke={selected ? meta.color : isLight ? "#cbd5e1" : meta.color}
                strokeOpacity={selected ? 0.95 : data.dimmed ? 0.22 : 0.75}
                strokeWidth={selected ? 1.5 : 0.8}
              />
              <rect
                x={topLeft.x}
                y={topLeft.y}
                width={Math.max(2, miniNodeWidth * 0.08)}
                height={miniNodeHeight}
                rx={1}
                fill={meta.color}
                fillOpacity={data.dimmed ? 0.32 : 0.9}
              />
              <line
                x1={topLeft.x + miniNodeWidth * 0.22}
                y1={topLeft.y + miniNodeHeight * 0.35}
                x2={topLeft.x + miniNodeWidth * 0.78}
                y2={topLeft.y + miniNodeHeight * 0.35}
                stroke={isLight ? "#94a3b8" : "rgba(226,232,240,0.56)"}
                strokeWidth={0.8}
                strokeLinecap="round"
                opacity={data.dimmed ? 0.28 : 1}
              />
              <line
                x1={topLeft.x + miniNodeWidth * 0.22}
                y1={topLeft.y + miniNodeHeight * 0.58}
                x2={topLeft.x + miniNodeWidth * 0.58}
                y2={topLeft.y + miniNodeHeight * 0.58}
                stroke={meta.color}
                strokeWidth={0.8}
                strokeLinecap="round"
                opacity={data.dimmed ? 0.28 : 0.85}
              />
            </g>
          )
        })}
        <rect
          x={visibleRect.x}
          y={visibleRect.y}
          width={visibleRect.width}
          height={visibleRect.height}
          rx={3}
          fill={isLight ? "rgba(99,102,241,0.08)" : "rgba(125,211,252,0.1)"}
          stroke={isLight ? "#4f46e5" : "#7dd3fc"}
          strokeOpacity={0.86}
          strokeWidth={1.3}
          strokeDasharray="4 3"
        />
      </svg>
    </div>
  )
}

function getGraphStats(nodes: Node<WorkflowNodeData>[], edges: Edge[]) {
  const incoming = new Map(nodes.map((node) => [node.id, 0]))
  const outgoing = new Map(nodes.map((node) => [node.id, 0]))

  edges.forEach((edge) => {
    incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1)
    outgoing.set(edge.source, (outgoing.get(edge.source) ?? 0) + 1)
  })

  return {
    starts: [...incoming.values()].filter((count) => count === 0).length,
    endings: [...outgoing.values()].filter((count) => count === 0).length,
    branches: [...outgoing.values()].filter((count) => count > 1).length,
  }
}

function getWorkflowEdgeColor(kind: unknown) {
  if (kind === "error") return "#fb7185"
  if (kind === "async") return "#22d3ee"
  if (kind === "conditional") return "#fbbf24"
  if (kind === "fallback") return "#a78bfa"
  return "#93a4bb"
}
