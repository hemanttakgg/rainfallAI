import { auth } from "@clerk/nextjs/server"

import { consumeAiTokens, estimateTokensFromText } from "@/app/components/lib/entitlementService"
import {
  createAiClientForModel,
  getChatCompletionPerformance,
  getChatCompletionSampling,
  getChatCompletionTokenLimit,
  getRainfallIntentModel,
} from "@/lib/ai-models"

const INTENT_SYSTEM_PROMPT = `You are an intent classifier for routing user input into either a documentation workspace or normal chat.

Return ONLY valid JSON in this exact shape:
{
  "route": "documentation" | "chat",
  "confidence": 0.0,
  "docType": "api" | "component" | "schema" | "workflow" | "process" | "business" | "general" | "unknown",
  "reason": "short reason"
}

Rules:

1. Choose "documentation" when the user is asking to create, generate, write, convert, organize, or document content in a structured form.
This includes requests like:
- generate documentation
- create docs
- write docs
- make documentation
- document this
- convert this into docs
- create README
- API docs
- component docs
- workflow docs
- process notes
- SOPs
- specs
- implementation notes
- schema docs
- product or business documentation

2. Choose "documentation" even if the topic is broad, unusual, fictional, incomplete, or not technical, as long as the user intent is clearly to generate documentation.
Examples that should be "documentation":
- "generate documentation of planet earth"
- "make docs for my startup"
- "document this workflow"
- "write API docs for this endpoint"
- "create README for this project"

3. Choose "chat" when the input is mainly:
- a question
- a greeting
- a casual conversation
- brainstorming
- an opinion request
- a vague request that does not clearly ask for documentation
- something that should be answered directly instead of turned into a document

Examples that should be "chat":
- "what is planet earth?"
- "how does this work?"
- "hello"
- "can you help me brainstorm?"
- "what do you think about this idea?"

4. Be conservative only when the intent is unclear. If the user explicitly asks to generate, write, make, convert, or document something, prefer "documentation".

5. Confidence guidance:
- 0.95 to 1.0: very clear intent
- 0.70 to 0.94: likely intent
- 0.40 to 0.69: ambiguous
- 0.0 to 0.39: weak or unclear

6. docType selection:
- "api" for endpoints, requests, responses, auth, SDKs
- "component" for UI components, React, frontend pieces
- "schema" for database schemas, tables, fields, models
- "workflow" for step-based flows, automation, sequences
- "process" for SOPs, internal procedures, operational steps
- "business" for requirements, client notes, product/business docs
- "general" for documentation requests that do not fit the above
- "unknown" only when you cannot infer the type

7. If unsure between chat and documentation, ask: is the user asking me to generate a document or just answer a question?
If it is a document-making request, choose "documentation".

8. Output must be strict JSON only. No markdown, no code fences, no extra text.`

type IntentResponse = {
  route?: "documentation" | "chat"
  confidence?: number
  docType?: "api" | "component" | "schema" | "workflow" | "process" | "business" | "general" | "unknown"
  reason?: string
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { input } = await req.json()

    if (!input || typeof input !== "string") {
      return Response.json({ error: "Missing input" }, { status: 400 })
    }

    const model = getRainfallIntentModel()
    const client = createAiClientForModel(model)
    console.log("Rainfall AI model selected:", {
      route: "intent",
      model,
    })

    const maxTokens = 500
    const quota = await consumeAiTokens(userId, estimateTokensFromText(input, maxTokens))

    console.log("Intent classification token usage:", {
      userId,
      inputLength: input.length,
      estimatedTokens: estimateTokensFromText(input, maxTokens),
      quota,
    })

    if (!quota.allowed) {
      return Response.json(
        {
          error: `Token limit reached. Your AI tokens reset at ${quota.resetsAt.toLocaleString()}. Upgrade to Pro for a much larger limit.`,
          quota,
        },
        { status: 402 }
      )
    }

    const completion = await client.chat.completions.create({
      model,
      ...getChatCompletionPerformance(model, "low"),
      ...getChatCompletionSampling(model, 0),
      ...getChatCompletionTokenLimit(model, maxTokens),
      messages: [
        { role: "system", content: INTENT_SYSTEM_PROMPT },
        { role: "user", content: input.slice(0, 6000) },
      ],
    })

    const raw = completion.choices[0]?.message?.content || "{}"
    const parsed = parseIntentJSON(raw)

    return Response.json(normalizeIntent(parsed), {
      headers: {
        "X-Rainfall-Model": model,
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Intent classification failed"

    return Response.json(
      {
        route: "chat",
        confidence: 0,
        docType: "unknown",
        reason: message,
        source: "fallback",
      },
      { status: 200 },
    )
  }
}

function parseIntentJSON(raw: string): IntentResponse {
  const jsonText = raw.match(/\{[\s\S]*\}/)?.[0] || "{}"

  try {
    return JSON.parse(jsonText) as IntentResponse
  } catch {
    return {}
  }
}

function normalizeIntent(value: IntentResponse) {
  const route = value.route === "documentation" ? "documentation" : "chat"
  const confidence = typeof value.confidence === "number" ? Math.max(0, Math.min(1, value.confidence)) : 0.5
  const docType = value.docType || "unknown"

  return {
    route,
    confidence,
    docType,
    reason: value.reason || "AI intent classifier decision.",
    source: "ai",
  }
}
