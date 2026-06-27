import type { FlowData, NodeType, WorkflowEdge, WorkflowNode } from "@/app/components/workflow/types/workflow"

const NODE_TYPES = new Set<NodeType>([
  "step",
  "decision",
  "database",
  "api",
  "auth",
  "error",
  "success",
  "middleware",
  "queue",
  "external",
  "user",
  "compute",
])

/**
 * Extracts and parses a FLOW_JSON block from a streaming/complete AI response.
 * The AI is instructed to emit: FLOW_JSON:{...}
 * We find the marker, extract the balanced JSON object, and parse it.
 */
export function parseFlowJSON(content: string): FlowData | null {
  try {
    const marker = "FLOW_JSON"
    const idx = content.indexOf(marker)
    if (idx === -1) return null

    const afterMarker = content.slice(idx + marker.length).trimStart()
    let raw = afterMarker.startsWith(":") ? afterMarker.slice(1).trimStart() : afterMarker
    if (raw.startsWith("```")) {
      raw = raw.replace(/^```(?:json)?\s*/i, "").trimStart()
    }
    if (!raw.startsWith("{")) return null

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

    return normalizeFlowData(parsed as FlowData)
  } catch {
    return null
  }
}

/** Returns the text content that appears before the FLOW_JSON block */
export function extractPrefixText(content: string): string {
  const idx = content.indexOf("FLOW_JSON")
  if (idx <= 0) return ""
  return content.slice(0, idx).trim()
}

function normalizeFlowData(data: FlowData): FlowData | null {
  const nodes: WorkflowNode[] = (data.nodes ?? [])
    .filter((node) => node && node.id && node.title)
    .map((node, index) => ({
      ...node,
      id: String(node.id),
      title: String(node.title).slice(0, 80),
      description: node.description ? String(node.description).slice(0, 220) : undefined,
      detail: node.detail ? String(node.detail).slice(0, 520) : undefined,
      explanation: normalizeExplanation(node.explanation),
      type: NODE_TYPES.has(node.type as NodeType) ? node.type : "step",
      phase: node.phase ? String(node.phase).slice(0, 36) : inferPhase(node.type, index),
      risk: normalizeRisk(node.risk),
      confidence: normalizeConfidence(node.confidence),
      inputs: Array.isArray(node.inputs) ? node.inputs.map(String).slice(0, 5) : undefined,
      outputs: Array.isArray(node.outputs) ? node.outputs.map(String).slice(0, 5) : undefined,
      codeReferences: normalizeCodeReferences(node.codeReferences),
    }))

  const nodeIds = new Set(nodes.map((node) => node.id))
  const edges: WorkflowEdge[] = (data.edges ?? [])
    .filter((edge) => edge && nodeIds.has(String(edge.from)) && nodeIds.has(String(edge.to)) && String(edge.from) !== String(edge.to))
    .map((edge) => ({
      ...edge,
      from: String(edge.from),
      to: String(edge.to),
      label: edge.label ? String(edge.label).slice(0, 42) : undefined,
      kind: normalizeEdgeKind(edge.kind),
      dashed: Boolean(edge.dashed),
    }))

  if (nodes.length === 0) return null

  return {
    title: data.title ? String(data.title).slice(0, 90) : "System Flow",
    summary: data.summary ? String(data.summary).slice(0, 180) : undefined,
    graphType: normalizeGraphType(data.graphType),
    layout: normalizeLayout(data.layout),
    nodes,
    edges,
    insights: Array.isArray(data.insights) ? data.insights.map(String).slice(0, 3) : undefined,
  }
}

function normalizeExplanation(value: unknown): WorkflowNode["explanation"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined

  const explanation = value as Record<string, unknown>
  const purpose = normalizeText(explanation.purpose, 360)
  const howItWorks = normalizeTextList(explanation.howItWorks, 4, 280)
  const implementation = normalizeTextList(explanation.implementation, 3, 280)
  const caveats = normalizeTextList(explanation.caveats, 3, 280)

  if (!purpose && !howItWorks && !implementation && !caveats) return undefined

  return { purpose, howItWorks, implementation, caveats }
}

function normalizeText(value: unknown, maxLength: number) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, maxLength) : undefined
}

function normalizeTextList(value: unknown, maxItems: number, maxLength: number) {
  if (!Array.isArray(value)) return undefined

  const items = value
    .map((item) => normalizeText(item, maxLength))
    .filter((item): item is string => Boolean(item))
    .slice(0, maxItems)

  return items.length ? items : undefined
}

function normalizeCodeReferences(value: unknown): WorkflowNode["codeReferences"] {
  if (!Array.isArray(value)) return undefined

  const references = value
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      const ref = item as Record<string, unknown>
      return {
        label: ref.label ? String(ref.label).slice(0, 72) : undefined,
        file: ref.file ? String(ref.file).slice(0, 120) : undefined,
        lines: ref.lines ? String(ref.lines).slice(0, 32) : undefined,
        snippet: ref.snippet ? String(ref.snippet).slice(0, 140) : undefined,
      }
    })
    .filter((ref) => ref.file || ref.snippet || ref.label)
    .slice(0, 3)

  return references.length > 0 ? references : undefined
}

function normalizeRisk(value: unknown): WorkflowNode["risk"] {
  return value === "high" || value === "medium" || value === "low" ? value : undefined
}

function normalizeConfidence(value: unknown): WorkflowNode["confidence"] {
  return value === "high" || value === "medium" || value === "low" ? value : undefined
}

function normalizeEdgeKind(value: unknown): WorkflowEdge["kind"] {
  return value === "conditional" || value === "async" || value === "error" || value === "fallback" ? value : "primary"
}

function normalizeGraphType(value: unknown): FlowData["graphType"] {
  return value === "code" || value === "architecture" || value === "business" || value === "data" || value === "debug" ? value : "general"
}

function normalizeLayout(value: unknown): FlowData["layout"] {
  return value === "architecture" || value === "flow" ? value : undefined
}

function inferPhase(type: unknown, index: number) {
  if (type === "database") return "Data"
  if (type === "api" || type === "external") return "Integrations"
  if (type === "auth" || type === "middleware") return "Gateway"
  if (type === "queue") return "Async"
  if (type === "user") return "Actor"
  return index === 0 ? "Entry" : "Process"
}
