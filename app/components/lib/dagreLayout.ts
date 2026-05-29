import type { Edge, Node } from "@xyflow/react"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"

const NODE_W = 260
const NODE_H = 132

/**
 * Applies a top-down dagre layout to React Flow nodes/edges.
 */
export async function applyDagreLayout(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[]
): Promise<Node<WorkflowNodeData>[]> {
  const dagre = (await import("dagre")).default

  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  const uniquePhases = new Set(nodes.map((node) => node.data.phase).filter(Boolean))

  g.setGraph({
    rankdir: uniquePhases.size > 4 ? "LR" : "TB",
    ranksep: uniquePhases.size > 4 ? 120 : 118,
    nodesep: 62,
    edgesep: 36,
    marginx: 38,
    marginy: 68,
  })

  nodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_W, height: NODE_H })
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
        x: pos.x - NODE_W / 2,
        y: pos.y - NODE_H / 2,
      },
    }
  })
}
