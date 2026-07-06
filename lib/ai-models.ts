import OpenAI from "openai"

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
const DEFAULT_PRO_MODEL = "gpt-5-mini"
const DEFAULT_FREE_MODEL = "gpt-5-nano"
const DEFAULT_PRO_CODE_MODEL = "gpt-5-mini"
const DEFAULT_INTENT_MODEL = "gpt-5-nano"
const DEFAULT_VISION_MODEL = "gpt-5-mini"

const OPENROUTER_FREE_CHAT_MODELS = [
  "openai/gpt-oss-120b:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
]

const OPENROUTER_FREE_DOCS_MODELS = [
  "nvidia/nemotron-3-super-120b-a12b:free",
  "openai/gpt-oss-120b:free",
]

export function hasAnyAiProviderKey() {
  return Boolean(process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY)
}

export function getRainfallChatModels(isPro: boolean) {
  return isPro ? getProModels() : getFreeModels(OPENROUTER_FREE_CHAT_MODELS)
}

export function getRainfallCodeChatModels(isPro: boolean) {
  return isPro ? getProCodeModels() : getFreeModels(OPENROUTER_FREE_CHAT_MODELS)
}

export function getRainfallVisionChatModels(isPro: boolean) {
  const explicitOpenAiVisionModel =
    process.env.RAINFALL_VISION_MODEL ||
    process.env.OPENAI_VISION_MODEL
  const configuredOpenAiModel =
    explicitOpenAiVisionModel ||
    (isPro ? process.env.RAINFALL_PRO_MODEL || process.env.OPENAI_PRO_MODEL : "")

  if (process.env.OPENAI_API_KEY) {
    const models = splitModelList(configuredOpenAiModel || DEFAULT_VISION_MODEL).filter(modelSupportsImageInput)

    if (models.length || explicitOpenAiVisionModel) {
      return models
    }

    return splitModelList(DEFAULT_VISION_MODEL)
  }

  const configuredOpenRouterModel =
    process.env.OPENROUTER_VISION_MODEL ||
    process.env.OPENROUTER_PRO_VISION_MODEL

  if (process.env.OPENROUTER_API_KEY && configuredOpenRouterModel) {
    return splitModelList(configuredOpenRouterModel).filter(modelSupportsImageInput)
  }

  return []
}

export function getRainfallDocsModels(isPro: boolean) {
  return isPro ? getProModels() : getFreeModels(OPENROUTER_FREE_DOCS_MODELS)
}

export function getRainfallDocsEditModels(isPro: boolean) {
  return isPro ? getProModels() : getFreeModels(OPENROUTER_FREE_DOCS_MODELS)
}

export function getRainfallIntentModel() {
  if (process.env.OPENAI_API_KEY) {
    return process.env.RAINFALL_INTENT_MODEL || process.env.OPENAI_INTENT_MODEL || DEFAULT_INTENT_MODEL
  }

  return process.env.OPENROUTER_INTENT_MODEL || OPENROUTER_FREE_CHAT_MODELS[0]
}

export function createAiClientForModel(model: string) {
  const useOpenRouter = isOpenRouterModel(model)
  const apiKey = useOpenRouter ? process.env.OPENROUTER_API_KEY : process.env.OPENAI_API_KEY

  if (!apiKey) {
    throw new Error(`Missing ${useOpenRouter ? "OPENROUTER_API_KEY" : "OPENAI_API_KEY"} for model ${model}`)
  }

  return new OpenAI({
    apiKey,
    baseURL: useOpenRouter ? OPENROUTER_BASE_URL : undefined,
  })
}

export function getChatCompletionTokenLimit(model: string, maxTokens: number) {
  if (isOpenRouterModel(model)) {
    return { max_tokens: maxTokens }
  }

  return { max_completion_tokens: maxTokens }
}

export function getChatCompletionSampling(model: string, temperature: number) {
  if (isOpenRouterModel(model) || !model.startsWith("gpt-5")) {
    return { temperature }
  }

  return {}
}

type ChatVerbosity = "low" | "medium" | "high"
type ChatReasoningEffort = "none" | "minimal" | "low" | "medium" | "high" | "xhigh"

export function getChatCompletionPerformance(model: string, verbosity: ChatVerbosity = "medium") {
  if (isOpenRouterModel(model) || !model.startsWith("gpt-5")) {
    return {}
  }

  return {
    reasoning_effort: getReasoningEffort(model),
    verbosity,
  }
}

export function modelSupportsImageInput(model: string) {
  const normalized = model.toLowerCase()

  return (
    normalized.includes("gpt-5") ||
    normalized.includes("gpt-4o") ||
    normalized.includes("gpt-4.1") ||
    normalized.includes("o3") ||
    normalized.includes("o4") ||
    normalized.includes("vision") ||
    normalized.includes("multimodal") ||
    normalized.includes("pixtral") ||
    normalized.includes("llava") ||
    normalized.includes("gemini") ||
    /\bvl\b/.test(normalized) ||
    /qwen.*vl/.test(normalized) ||
    /claude-3/.test(normalized)
  )
}

function getReasoningEffort(model: string): ChatReasoningEffort {
  if (model.startsWith("gpt-5.5")) {
    return "medium"
  }

  if (model.startsWith("gpt-5-pro") || model.startsWith("gpt-5.2-pro")) {
    return "high"
  }

  if (model.startsWith("gpt-5.1")) {
    return "none"
  }

  return "minimal"
}

function getProModels() {
  const configuredModel = process.env.RAINFALL_PRO_MODEL || process.env.OPENAI_PRO_MODEL

  if (process.env.OPENAI_API_KEY) {
    return splitModelList(configuredModel || DEFAULT_PRO_MODEL)
  }

  if (process.env.OPENROUTER_PRO_MODEL) {
    return splitModelList(process.env.OPENROUTER_PRO_MODEL)
  }

  return OPENROUTER_FREE_CHAT_MODELS
}

function getProCodeModels() {
  const configuredModel =
    process.env.RAINFALL_PRO_CODE_MODEL ||
    process.env.OPENAI_PRO_CODE_MODEL ||
    process.env.RAINFALL_CODE_MODEL ||
    process.env.OPENAI_CODE_MODEL

  if (process.env.OPENAI_API_KEY) {
    return splitModelList(configuredModel || DEFAULT_PRO_CODE_MODEL)
  }

  if (process.env.OPENROUTER_PRO_CODE_MODEL || process.env.OPENROUTER_CODE_MODEL) {
    return splitModelList(process.env.OPENROUTER_PRO_CODE_MODEL || process.env.OPENROUTER_CODE_MODEL || "")
  }

  return OPENROUTER_FREE_CHAT_MODELS
}

function getFreeModels(openRouterFallback: string[]) {
  if (process.env.OPENAI_API_KEY) {
    return splitModelList(DEFAULT_FREE_MODEL)
  }

  return openRouterFallback
}

function splitModelList(value: string) {
  return value
    .split(",")
    .map((model) => model.trim())
    .filter(Boolean)
}

function isOpenRouterModel(model: string) {
  return model.includes("/")
}
