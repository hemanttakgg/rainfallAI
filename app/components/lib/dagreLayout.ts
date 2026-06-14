import type { Edge, Node } from "@xyflow/react"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"
import type { FlowData } from "@/app/components/workflow/types/workflow"

export const WORKFLOW_NODE_WIDTH = 300
export const WORKFLOW_NODE_HEIGHT = 92

type LayoutOptions = Pick<FlowData, "graphType" | "layout">

/**
 * Applies a top-down dagre layout to React Flow nodes/edges.
 */
export async function applyDagreLayout(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
  options: LayoutOptions = {}
): Promise<Node<WorkflowNodeData>[]> {
  const dagre = (await import("dagre")).default
  const architectureMode = options.graphType === "architecture" || options.layout === "architecture"

  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({
    rankdir: architectureMode ? "LR" : "TB",
    ranksep: architectureMode ? (nodes.length > 12 ? 280 : 230) : (nodes.length > 12 ? 170 : 145),
    nodesep: architectureMode ? (nodes.length > 12 ? 140 : 118) : (nodes.length > 12 ? 150 : 128),
    edgesep: architectureMode ? 92 : 84,
    marginx: 120,
    marginy: 120,
  })

  nodes.forEach((node) => {
    g.setNode(node.id, { width: WORKFLOW_NODE_WIDTH, height: WORKFLOW_NODE_HEIGHT })
  })

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target)
  })

  dagre.layout(g)

  return nodes.map((node) => {
    const pos = g.node(node.id)
    return {
      ...node,
      position: {
        x: pos.x - WORKFLOW_NODE_WIDTH / 2,
        y: pos.y - WORKFLOW_NODE_HEIGHT / 2,
      },
    }
  })
}
