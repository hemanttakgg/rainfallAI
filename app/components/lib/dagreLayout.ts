import type { Edge, Node } from "@xyflow/react"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"

const NODE_W = 300
const NODE_H = 142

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
  g.setGraph({
    rankdir: "TB",
    ranksep: Math.max(142, nodes.length > 12 ? 178 : 156),
    nodesep: Math.max(96, nodes.length > 12 ? 124 : 108),
    edgesep: 58,
    marginx: 96,
    marginy: 92,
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
