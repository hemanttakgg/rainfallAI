import type { Edge, Node } from "@xyflow/react"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"

const NODE_W = 210
const NODE_H = 80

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
  g.setGraph({ rankdir: "TB", ranksep: 100, nodesep: 48 })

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
