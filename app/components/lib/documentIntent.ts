export type IntentRoute = "documentation" | "chat" | "ambiguous"

export type DocumentIntentDecision = {
  route: IntentRoute
  confidence: number
  docType:
    | "api"
    | "component"
    | "schema"
    | "workflow"
    | "process"
    | "business"
    | "general"
    | "unknown"
  reason: string
  source: "heuristic" | "ai" | "fallback"
}

export function classifyDocumentIntentLocally(input: string): DocumentIntentDecision {
  const text = input.trim()
  const lower = text.toLowerCase()
  const wordCount = text.split(/\s+/).filter(Boolean).length

  if (wordCount < 4) {
    return {
      route: "chat",
      confidence: 0.95,
      docType: "unknown",
      reason: "Input is too short to be useful source material for a document.",
      source: "heuristic",
    }
  }

  const technicalSignals: Array<[RegExp, DocumentIntentDecision["docType"]]> = [
    [/https?:\/\/|\b(method|get|post|put|patch|delete|endpoint|query params|sample output|request body|response)\b/, "api"],
    [/\b(create table|select .* from|foreign key|primary key|schema|database)\b/, "schema"],
    [/\b(type|interface|function|const|class|component|props|export)\b/, "component"],
  ]

  for (const [pattern, docType] of technicalSignals) {
    if (pattern.test(lower)) {
      return {
        route: "documentation",
        confidence: 0.92,
        docType,
        reason: `Input contains clear ${docType} documentation signals.`,
        source: "heuristic",
      }
    }
  }

  const structuredDocSignals: Array<[RegExp, DocumentIntentDecision["docType"]]> = [
    [/\b(step\s*\d+|workflow|handoff|approval|retry|failure handling)\b/, "workflow"],
    [/\b(process|sop|policy|procedure|operating procedure|runbook)\b/, "process"],
    [/\b(requirements|prd|business rules|acceptance criteria|stakeholder|client notes)\b/, "business"],
    [/\b(documentation|docs|readme|guide|manual|specification|spec)\b/, "general"],
    [/(^|\n)\s*[-*]\s+\S+|(^|\n)\s*\d+\.\s+\S+/, "general"],
  ]

  for (const [pattern, docType] of structuredDocSignals) {
    if (pattern.test(lower)) {
      return {
        route: "documentation",
        confidence: 0.78,
        docType,
        reason: `Input appears to be structured ${docType} material.`,
        source: "heuristic",
      }
    }
  }

  const casualChatPatterns = [
    /^(hi|hello|hey|yo|thanks|thank you)\b/,
    /\b(how are you|what do you think|can you explain|help me understand|what is|why is|how do i)\b/,
    /\?$/,
  ]

  if (casualChatPatterns.some((pattern) => pattern.test(lower))) {
    return {
      route: "chat",
      confidence: 0.86,
      docType: "unknown",
      reason: "Input looks like a conversational question rather than source material.",
      source: "heuristic",
    }
  }

  if (wordCount >= 40) {
    return {
      route: "ambiguous",
      confidence: 0.55,
      docType: "general",
      reason: "Input is long enough to become a document, but intent is unclear.",
      source: "heuristic",
    }
  }

  return {
    route: "ambiguous",
    confidence: 0.5,
    docType: "unknown",
    reason: "Input does not have enough clear document or chat signals.",
    source: "heuristic",
  }
}

export function shouldUseLocalDecision(decision: DocumentIntentDecision) {
  return decision.route !== "ambiguous" && decision.confidence >= 0.82
}
