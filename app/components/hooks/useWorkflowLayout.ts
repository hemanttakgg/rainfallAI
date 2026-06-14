import { useState, useEffect } from "react"
import type { Node, Edge } from "@xyflow/react"
import type { FlowData } from "@/app/components/workflow/types/workflow"
import { applyDagreLayout } from "@/app/components/lib/dagreLayout"
import { buildFlowElements, type WorkflowNodeData } from "@/app/components/lib/nodeFactory"

interface WorkflowLayout {
  nodes: Node<WorkflowNodeData>[]
  edges: Edge[]
  isLayoutReady: boolean
}

/**
 * Converts FlowData into React Flow nodes/edges with dagre layout applied.
 * Handles async layout computation and returns a ready flag.
 */
export function useWorkflowLayout(data: FlowData | null): WorkflowLayout {
  const [layout, setLayout] = useState<WorkflowLayout>({
    nodes: [],
    edges: [],
    isLayoutReady: false,
  })

  useEffect(() => {
    let isCurrent = true

    Promise.resolve().then(async () => {
      if (!data) {
        if (isCurrent) {
          setLayout({ nodes: [], edges: [], isLayoutReady: false })
        }
        return
      }

      if (isCurrent) {
        setLayout((current) => ({ ...current, isLayoutReady: false }))
      }

      const { nodes: rawNodes, edges: rawEdges } = buildFlowElements(data)
      const layoutedNodes = await applyDagreLayout(rawNodes, rawEdges, {
        graphType: data.graphType,
        layout: data.layout,
      })

      if (isCurrent) {
        setLayout({ nodes: layoutedNodes, edges: rawEdges, isLayoutReady: true })
      }
    })

    return () => {
      isCurrent = false
    }
  }, [data])

  return layout
}
