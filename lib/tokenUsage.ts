export type NormalizedTokenUsage = {
  promptTokens: number
  completionTokens: number
  totalTokens: number
  source: "provider" | "estimate"
}

type ProviderUsageShape = {
  prompt_tokens?: unknown
  completion_tokens?: unknown
  total_tokens?: unknown
  promptTokens?: unknown
  completionTokens?: unknown
  totalTokens?: unknown
  prompt_tokens_details?: {
    cached_tokens?: unknown
  }
  usage?: unknown
}

export function estimateTokensFromText(text: string, maxOutputTokens: number) {
  return Math.ceil(text.length / 4) + maxOutputTokens
}

export function normalizeTokenUsage(input: {
  providerUsage?: unknown
  sourceText: string
  maxOutputTokens: number
  preferProviderUsage: boolean
}): NormalizedTokenUsage {
  if (input.preferProviderUsage) {
    const providerUsage = extractProviderUsage(input.providerUsage)

    if (providerUsage) {
      return providerUsage
    }
  }

  const promptTokens = Math.ceil(input.sourceText.length / 4)
  const completionTokens = input.maxOutputTokens

  return {
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
    source: "estimate",
  }
}

export function extractProviderUsage(providerUsage?: unknown): NormalizedTokenUsage | null {
  const usage = unwrapUsage(providerUsage)
  if (!usage) return null

  const promptTokens = readNumber(usage.prompt_tokens ?? usage.promptTokens)
  const completionTokens = readNumber(usage.completion_tokens ?? usage.completionTokens)
  const cachedPromptTokens = readNumber(usage.prompt_tokens_details?.cached_tokens) ?? 0
  const billablePromptTokens = Math.max(0, (promptTokens ?? 0) - cachedPromptTokens)
  const totalTokens = sumKnownTokens(billablePromptTokens, completionTokens)

  if (!totalTokens || totalTokens <= 0) return null

  return {
    promptTokens: billablePromptTokens,
    completionTokens: completionTokens ?? 0,
    totalTokens,
    source: "provider",
  }
}

function unwrapUsage(providerUsage?: unknown): ProviderUsageShape | null {
  if (!providerUsage || typeof providerUsage !== "object") return null

  const usage = providerUsage as ProviderUsageShape
  if (usage.usage && typeof usage.usage === "object") {
    return usage.usage as ProviderUsageShape
  }

  return usage
}

function readNumber(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null
  return Math.max(0, Math.ceil(value))
}

function sumKnownTokens(promptTokens: number | null, completionTokens: number | null) {
  if (promptTokens === null && completionTokens === null) return null
  return (promptTokens ?? 0) + (completionTokens ?? 0)
}
