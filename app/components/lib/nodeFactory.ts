import { MarkerType, type Node, type Edge } from "@xyflow/react"
import type { FlowData, WorkflowNode, WorkflowEdge, NodeType } from "@/app/components/workflow/types/workflow"
import { DEFAULT_NODE_TYPE } from "@/app/components/lib/nodeConfig"

export interface WorkflowNodeData extends Record<string, unknown> {
  title: string
  description?: string
  type: NodeType
  phase?: string
  detail?: string
  explanation?: WorkflowNode["explanation"]
  risk?: "low" | "medium" | "high"
  confidence?: "low" | "medium" | "high"
  inputs?: string[]
  outputs?: string[]
  codeReferences?: WorkflowNode["codeReferences"]
  order?: number
  layout?: FlowData["layout"] | FlowData["graphType"]
  theme?: "dark" | "light"
  dimmed?: boolean
  connected?: boolean
}

/**
 * Converts raw FlowData into React Flow nodes and edges.
 * Layout positions are set to 0,0 here — the layout engine
 * (useWorkflowLayout) applies actual positions afterward.
 */
export function buildFlowElements(data: FlowData): {
  nodes: Node<WorkflowNodeData>[]
  edges: Edge[]
} {
  const nodes: Node<WorkflowNodeData>[] = data.nodes
    .filter((n) => n && n.id)
    .map((n: WorkflowNode, index) => ({
      id: n.id,
      type: "workflowNode",
      position: { x: 0, y: 0 },
      data: {
        title: n.title,
        description: n.description,
        type: (n.type ?? DEFAULT_NODE_TYPE) as NodeType,
        phase: n.phase,
        detail: n.detail,
        explanation: n.explanation,
        risk: n.risk,
        confidence: n.confidence,
        inputs: n.inputs,
        outputs: n.outputs,
        codeReferences: n.codeReferences,
        order: index + 1,
      },
    }))

  const edges: Edge[] = data.edges.map((e: WorkflowEdge, i) => ({
    id: `e-${e.from}-${e.to}-${i}`,
    source: e.from,
    target: e.to,
    label: e.label,
    type: "workflowEdge",
    animated: e.kind === "async",
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 20,
      height: 20,
      color: getEdgeColor(e.kind),
    },
    data: { dashed: e.dashed ?? (e.kind === "error" || e.kind === "fallback"), kind: e.kind ?? "primary" },
  }))

  return { nodes, edges }
}

function getEdgeColor(kind?: WorkflowEdge["kind"]) {
  if (kind === "error") return "#fb7185"
  if (kind === "async") return "#22d3ee"
  if (kind === "conditional") return "#fbbf24"
  if (kind === "fallback") return "#a78bfa"
  return "#93a4bb"
}
