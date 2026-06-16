type DocumentActionInput = {
  instruction: string
  currentMarkdown?: string
  hasFiles?: boolean
  templateId?: string | null
}

export function shouldEditCurrentDocument({
  instruction,
  currentMarkdown = "",
  hasFiles = false,
  templateId = null,
}: DocumentActionInput) {
  const text = instruction.trim()
  if (!currentMarkdown.trim() || !text) return false
  if (hasFiles || templateId) return false

  const lower = text.toLowerCase()
  const meaningfulLines = text.split("\n").filter((line) => line.trim()).length

  if (text.length > 1800 || meaningfulLines > 8) return false
  if (looksLikeFreshSource(lower)) return false

  return EDIT_PATTERNS.some((pattern) => pattern.test(lower))
}

function looksLikeFreshSource(value: string) {
  return /```|import\s+|export\s+|function\s+\w+|const\s+\w+|class\s+\w+|create\s+table|app\/api|route\.(get|post|put|patch|delete)|router\.(get|post|put|patch|delete)/.test(value)
}

const EDIT_PATTERNS = [
  /^(change|update|edit|rewrite|revise|replace|remove|delete|fix|improve|shorten|expand|rename)\b/,
  /\b(change|update|edit|rewrite|revise|replace|remove|delete|fix|improve|shorten|expand|rename)\b.*\b(section|part|paragraph|line|heading|overview|intro|summary|example|document|doc|this|that|above|current)\b/,
  /\bmake\s+(it|this|that|the doc|the document)\b/,
  /\b(add|include|insert)\s+(a|an|one|new)?\s*(section|note|warning|example|summary|paragraph|heading)\b/,
]
