import type { FlowData } from "@/app/components/workflow/types/workflow"

/**
 * Extracts and parses a FLOW_JSON block from a streaming/complete AI response.
 * The AI is instructed to emit: FLOW_JSON:{...}
 * We find the marker, extract the balanced JSON object, and parse it.
 */
export function parseFlowJSON(content: string): FlowData | null {
  try {
    const marker = "FLOW_JSON:"
    const idx = content.indexOf(marker)
    if (idx === -1) return null

    const raw = content.slice(idx + marker.length).trim()

    // Find balanced closing brace
    let depth = 0
    let end = -1
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] === "{") depth++
      else if (raw[i] === "}") {
        depth--
        if (depth === 0) { end = i; break }
      }
    }

    if (end === -1) return null

    const parsed = JSON.parse(raw.slice(0, end + 1))
    if (!parsed.nodes || !Array.isArray(parsed.nodes)) return null

    return parsed as FlowData
  } catch {
    return null
  }
}

/** Returns the text content that appears before the FLOW_JSON block */
export function extractPrefixText(content: string): string {
  const idx = content.indexOf("FLOW_JSON:")
  if (idx <= 0) return ""
  return content.slice(0, idx).trim()
}
