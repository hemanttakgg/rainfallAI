import { useMemo } from "react"
import { parseFlowJSON, extractPrefixText } from "@/app/components/lib/flowParser"
import type { FlowData } from "@/app/components/workflow/types/workflow"

interface ParsedMessage {
  flowData: FlowData | null
  prefixText: string
  hasFlowMarker: boolean
}

/**
 * Parses an AI message string for embedded FLOW_JSON data.
 * Returns the parsed flow, any prefix text, and a streaming indicator.
 */
export function useWorkflowParser(content: string): ParsedMessage {
  return useMemo(() => {
    const hasFlowMarker = content.includes("FLOW_JSON:")
    const flowData = parseFlowJSON(content)
    const prefixText = flowData ? extractPrefixText(content) : ""
    return { flowData, prefixText, hasFlowMarker }
  }, [content])
}
