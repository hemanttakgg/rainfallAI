"use client"

import { useCallback, useState, useMemo } from "react"
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useViewport,
  type Node,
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
import type { FlowData, NodeType } from "@/app/components/workflow/types/workflow"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"

const NODE_TYPES: NodeTypes = {
  workflowNode: WorkflowNode as unknown as NodeTypes[string],
}
const EDGE_TYPES: EdgeTypes = {
  workflowEdge: WorkflowEdge as unknown as EdgeTypes[string],
}

function ScaleIndicator() {
  const { zoom } = useViewport()
  return (
    <div style={{
      position: "absolute", bottom: 14, left: 14,
      fontSize: 10, color: "rgba(255,255,255,0.2)",
      background: "rgba(0,0,0,0.4)", borderRadius: 5,
      padding: "3px 7px", fontVariantNumeric: "tabular-nums",
      zIndex: 5, pointerEvents: "none",
    }}>
      {Math.round(zoom * 100)}%
    </div>
  )
}

interface Props {
  data: FlowData
  title: string
  fullscreen?: boolean
  minimapDefault?: boolean
  onOpenFullscreen?: () => void
  onCloseFullscreen?: () => void
}

export function WorkflowCanvas({
  data,
  title,
  fullscreen = false,
  minimapDefault = false,
  onOpenFullscreen,
  onCloseFullscreen,
}: Props) {
  const { nodes, edges, isLayoutReady } = useWorkflowLayout(data)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const [showMinimap, setShowMinimap] = useState(minimapDefault)

  // Debug logs — remove once working
  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  )

  const annotatedEdges = useMemo(() => {
    const nodeTypeMap = new Map(nodes.map((n) => [n.id, n.data.type]))
    return edges.map((e) => ({
      ...e,
      selected:
        e.id === selectedEdgeId ||
        (selectedNodeId !== null && (e.source === selectedNodeId || e.target === selectedNodeId)),
      data: {
        ...(e.data ?? {}),
        active:
          e.id === selectedEdgeId ||
          (selectedNodeId !== null && (e.source === selectedNodeId || e.target === selectedNodeId)),
        sourceType: nodeTypeMap.get(e.source) ?? "step",
      },
    }))
  }, [edges, nodes, selectedEdgeId, selectedNodeId])

  const nodesWithSelection = useMemo(() =>
    nodes.map((n) => ({ ...n, selected: n.id === selectedNodeId })),
    [nodes, selectedNodeId]
  )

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

  if (!isLayoutReady) return <CanvasSkeleton />

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", minHeight: 0 }}>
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
        fitView
        fitViewOptions={{ padding: fullscreen ? 0.11 : 0.2 }}
        minZoom={0.1}
        maxZoom={2.8}
        style={{
          width: "100%",
          height: "100%",
          background: "radial-gradient(ellipse at 28% 18%, rgba(56,189,248,0.1) 0%, transparent 42%), radial-gradient(ellipse at 80% 70%, rgba(168,85,247,0.08) 0%, transparent 46%), #06080d",
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={0.75}
          color="rgba(255,255,255,0.055)"
        />

        {showMinimap && (
          <MiniMap
            pannable
            zoomable
            position="bottom-right"
            nodeColor={(n) => {
              const d = n.data as WorkflowNodeData
              return NODE_META[(d?.type as NodeType) ?? "step"].color
            }}
            nodeStrokeColor={(n) => {
              const d = n.data as WorkflowNodeData
              return NODE_META[(d?.type as NodeType) ?? "step"].border
            }}
            nodeStrokeWidth={3}
            nodeBorderRadius={4}
            maskColor="rgba(3,7,18,0.52)"
            maskStrokeColor="rgba(165,180,252,0.22)"
            maskStrokeWidth={1}
            style={{
              width: fullscreen ? 238 : 178,
              height: fullscreen ? 156 : 122,
              right: 14,
              bottom: 14,
              background: "rgba(9,13,24,0.94)",
              border: "1px solid rgba(165,180,252,0.18)",
              borderRadius: 8,
              boxShadow: "0 18px 48px rgba(0,0,0,0.46)",
            }}
          />
        )}

        <Controls
          position="bottom-left"
          showInteractive={false}
          style={{
            bottom: 14,
            left: 14,
            background: "rgba(9,13,24,0.92)",
            border: "1px solid rgba(165,180,252,0.14)",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 18px 42px rgba(0,0,0,0.38)",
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
          showMinimap={showMinimap}
          onToggleMinimap={() => setShowMinimap((s) => !s)}
          fullscreen={fullscreen}
          onOpenFullscreen={onOpenFullscreen}
          onCloseFullscreen={onCloseFullscreen}
        />

        <ScaleIndicator />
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

function CanvasSkeleton() {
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
      background: "#08080f",
    }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 100, height: 58, borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", animation: `skelPulse 1.8s ease-in-out ${i * 0.2}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 2, height: 28, borderRadius: 1, background: "rgba(255,255,255,0.08)", animation: `skelPulse 1.8s ease-in-out ${i * 0.3}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 100, height: 58, borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", animation: `skelPulse 1.8s ease-in-out ${i * 0.25 + 0.4}s infinite` }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(165,180,252,0.15)", borderTopColor: "#a5b4fc", animation: "skelSpin 0.8s linear infinite" }} />
        <span style={{ fontSize: 12, color: "rgba(165,180,252,0.45)", fontFamily: "system-ui" }}>Building graph layout…</span>
      </div>
      <style>{`
        @keyframes skelPulse { 0%,100%{opacity:.4} 50%{opacity:.85} }
        @keyframes skelSpin { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}
