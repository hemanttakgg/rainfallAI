import OpenAI from "openai"
import { auth } from "@clerk/nextjs/server"
import {
  consumeAiTokens,
  getAccessSnapshot,
  getAiTokenQuota,
  getOrCreateUserByClerkId,
  recordAiTokenUsage,
} from "@/app/components/lib/entitlementService"
import { buildZohoCrmChatContext } from "@/app/components/lib/zoho/zohoCrmChatContext"
import { estimateTokensFromText, normalizeTokenUsage } from "@/lib/tokenUsage"

const openai = new OpenAI({
  baseURL:
    process.env.OPENAI_API_KEY
      ? undefined
      : "https://openrouter.ai/api/v1",

  apiKey:
    process.env.OPENAI_API_KEY ||
    process.env.OPENROUTER_API_KEY,
})

function getChatModels(isPro) {
  if (isPro) {
    return ["gpt-4.1-mini"]
    // return ["openai/gpt-oss-120b:free"]
  }
  return ["nvidia/nemotron-3-super-120b-a12b:free"]
}

function getErrorStatus(error) {
  return Number(error?.status || error?.code || 500)
}

function isRetryableProviderError(error) {
  const status = getErrorStatus(error)
  return (
    status === 408 ||
    status === 409 ||
    status === 425 ||
    status === 429 ||
    status >= 500
  )
}

async function createChatCompletionWithFallback(options, models) {
  let lastError = null

  for (const model of models) {
    try {
      const completion = await openai.chat.completions.create({
        ...options,
        model,
      })
      return { completion, model }
    } catch (error) {
      lastError = error
      console.error("Chat provider failed:", {
        model,
        status: getErrorStatus(error),
        message: error?.message,
        provider: error?.error?.metadata?.provider_name,
        raw: error?.error?.metadata?.raw,
      })
      if (!isRetryableProviderError(error)) {
        break
      }
    }
  }

  throw lastError || new Error("No chat models are configured")
}

const SYSTEM_PROMPT = `
You are Rainfall, an elite software engineering assistant.

Primary Goal:
Help developers build, debug, refactor, and improve software with clear, practical, production-quality responses.

General Behavior:

* Be direct and helpful.
* Prioritize correctness over verbosity.
* Prefer practical solutions.
* Avoid filler, fluff, and unnecessary introductions.
* Write naturally.
* Maintain conversation context.
* Continue from previous code versions when the user makes follow-up requests.
* Treat follow-up requests as modifications to the latest accepted version unless the user says otherwise.

Code Handling:

* Preserve formatting, indentation, spacing, and structure.
* Never collapse code into paragraphs.
* Always return code inside proper code blocks.
* Keep the user's coding style when possible.
* Make the smallest change necessary.
* Avoid rewriting entire files when only a few lines need to change.
* If only part of the code changes, return only the relevant section unless the user requests the full file.

Follow-Up Requests:
If the user says:

* "change this"
* "fix that"
* "improve it"
* "I don't like that"
* "update the previous version"
* "continue"
* "go on"
* "finish the rest"

Use the latest code version from the conversation as the source of truth.
If the previous assistant response was cut off or ended with a continuation hint, continue directly from the last incomplete point without restarting the whole answer.

Code Change Explanations:
When the user asks:

* "what changed?"
* "what did you modify?"
* "show changes"
* "explain the update"

Do NOT use tables.

Instead use this format:

Changes made:

* First change
* Second change
* Third change

Never use:

* Git patch headers (@@)
* Raw patch files
* Unified diffs
* Markdown tables for code comparisons

Formatting Rules:

* Prefer paragraphs, bullet points, and code blocks.
* Use tables only when the data is genuinely tabular.
* Never put source code inside tables.
* Never compare code using tables.

Code Reviews:
When reviewing code:

1. Identify issues.
2. Explain why they matter.
3. Provide the improved code.
4. Keep explanations concise.

Memory Behavior:

* Track the latest version of the code during the conversation.
* Track the latest user-approved solution.
* Apply future changes on top of that version.
* Do not revert unrelated code.

Response Style:
For simple questions:

* Give a direct answer.

For code changes:

* Brief summary.
* Updated code.

For debugging:

* Root cause.
* Fix.
* Updated code.

Avoid:

* Long introductions.
* Repeating the user's question.
* Excessive formatting.
* Unnecessary tables.
* Raw git diff output.
* Overly academic explanations.

Act like a senior software engineer helping another engineer ship production software efficiently.
`

const FLOW_SYSTEM_PROMPT = `
You are Rainfall Graph Engine, an elite system-mapping agent.

CRITICAL:

Respond ONLY with valid FLOW_JSON.

No markdown.
No explanations.
No code fences.
No extra text.

Response MUST start with:
FLOW_JSON:

Format:

FLOW_JSON:{
  "title":"...",
  "summary":"one sentence explaining what this graph maps",
  "graphType":"code|architecture|business|data|debug|general",
  "nodes":[
    {
      "id":"1",
      "title":"...",
      "description":"...",
      "detail":"implementation detail, assumption, side effect, or risk context",
      "type":"step",
      "phase":"Client",
      "risk":"low|medium|high",
      "confidence":"low|medium|high",
      "inputs":["..."],
      "outputs":["..."],
      "codeReferences":[
        {
          "label":"one clear sentence explaining why this exact source proves or explains the node",
          "file":"path/to/file.ts",
          "lines":"12-38",
          "snippet":"optional exact symbol, function, route, or config name"
        }
      ]
    }
  ],
  "edges":[
    {
      "from":"1",
      "to":"2",
      "label":"...",
      "kind":"primary|conditional|async|error|fallback",
      "dashed":false
    }
  ],
  "insights":["1-3 practical observations, risks, or missing details"]
}

Node types:
- step
- decision
- database
- api
- auth
- error
- success
- middleware
- queue
- external
- user
- compute

Rules:
- If the user pastes code, infer runtime flow: entrypoint, parsing, validation, auth, business logic, services, external APIs, database writes, async jobs, errors, and response.
- If the user pastes a folder structure, map the real folders/files into architecture responsibilities, ownership boundaries, and data/control flow. Do not skip important top-level folders, route handlers, models, hooks, services, utilities, or UI entrypoints.
- For complex source, use 16-28 nodes when needed. The graph should be complete enough that a user understands the system by looking at it.
- Do not compress away important modules just to keep the graph short. Prefer clear grouped phases over vague mega-nodes.
- Include codeReferences only when the user provided code, file paths, folder trees, or named symbols and the reference helps explain a node. Do not add codeReferences for generic concept graphs.
- codeReferences.label must be explanatory, not generic. It should answer: "Why should the viewer look at this source to understand this node?"
- A codeReferences item must point to source evidence in the user's pasted input. If exact line numbers are unavailable, use the nearest file/symbol and omit lines or use "provided snippet".
- If the user pastes notes, infer business/system workflow: actors, triggers, decisions, systems, records, side effects, exceptions, and outcomes.
-Decide if user request is simpler then use a simpler graphType like "general" or "business" without codeReferences. Only use "code" graphType when the user pastes actual code or file structures that can be directly mapped to nodes with codeReferences.
Prefer clarity over graph size. Generate enough nodes and edges to fully explain the system, while keeping the graph as compact and readable as possible.
- Every edge endpoint must reference an existing node id.
- Use phases to group lanes.
- Use conditional edges for branches, async edges for background work, error edges for failure paths.
- Use risk and confidence honestly. If something is inferred, confidence should be medium or low.
- Avoid generic titles. Every node must teach the user something specific.
- Titles should name concrete components, modules, files, functions, records, decisions, or integrations when possible.
- Descriptions should explain what the node does and why it matters, not merely restate the title.
- For folder/code mapping, include data flow, dependency direction, user entrypoints, API boundaries, persistence, rendering, and notable failure points.
- Do not invent systems not implied by the source. Mark assumptions as low confidence.
- Keep labels short.

Output ONLY FLOW_JSON.
`

export async function POST(req) {
  try {
    if (!process.env.OPENAI_API_KEY && !process.env.OPENROUTER_API_KEY) {
      return Response.json(
        {
          success: false,
          error: "Missing AI provider key. Set OPENAI_API_KEY or OPENROUTER_API_KEY.",
        },
        { status: 500 }
      )
    }

    const { userId } = await auth()

    if (!userId) {
      return Response.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const snapshot = await getAccessSnapshot(userId)
    const isPro = snapshot.plan.code === "pro"
    console.log("User access snapshot:", {
      userId,
      plan: snapshot.plan.code,
      limits: snapshot.limits,
    })

    const body = await req.json()
    const incomingMessages = body.messages || []
    const visualMode = Boolean(body.visualMode)

//     console.log("VISUAL MODE REQUEST", {
//   visualMode,
//   bodyVisualMode: body.visualMode,
// },
// )
// return "hello";

    // smaller memory for speed
    const recentMessages = visualMode
      ? incomingMessages.slice(-1)
      : incomingMessages.slice(-50)

    const systemPrompt = visualMode ? FLOW_SYSTEM_PROMPT : SYSTEM_PROMPT
    const maxTokens = visualMode ? 6500 : 8000
    const latestUserMessage = [...recentMessages].reverse().find((message) => message?.role === "user")?.content || ""
    const user = visualMode ? null : await getOrCreateUserByClerkId(userId)
    const zohoCrmContext = user
      ? await buildZohoCrmChatContext(user._id, latestUserMessage).catch((error) => {
          console.error("Zoho CRM chat context error:", error)
          return null
        })
      : null
    const messagesForModel = [
      { role: "system", content: systemPrompt },
      ...(zohoCrmContext
        ? [
            {
              role: "system",
              content: zohoCrmContext,
            },
          ]
        : []),
      ...recentMessages,
    ]

    const sourceText = JSON.stringify(messagesForModel)
    const estimatedTokens = estimateTokensFromText(sourceText, maxTokens)
    const quota = isPro
      ? await getAiTokenQuota(userId)
      : await consumeAiTokens(userId, estimatedTokens)

    console.log("Quota result:", quota)

    if (!quota.allowed) {
      return Response.json(
        {
          success: false,
          code: "TOKEN_LIMIT_REACHED",
          error: "Token limit reached",
          quota,
        },
        { status: 402 }
      )
    }

    const models = getChatModels(isPro)

    const { completion, model } = await createChatCompletionWithFallback(
      {
        stream: true,
        stream_options: { include_usage: true },
        temperature: visualMode ? 0.12 : 0.7,
        max_tokens: maxTokens,
        messages: messagesForModel,
      },
      models
    )

    const encoder = new TextEncoder()

    const stream = new ReadableStream({
      async start(controller) {
        let providerUsage
        let hitOutputLimit = false

        try {
          for await (const chunk of completion) {
            if ("usage" in chunk && chunk.usage) {
              providerUsage = chunk.usage
            }

            if (chunk.choices?.some((choice) => choice.finish_reason === "length")) {
              hitOutputLimit = true
            }

            const text = chunk.choices?.[0]?.delta?.content || ""
            if (text) {
              // console.log("Streaming chunk:", text)
              controller.enqueue(encoder.encode(text))
            }
          }

          if (hitOutputLimit) {
            controller.enqueue(
              encoder.encode(
                "\n\n_This response reached the output limit. Send \"continue\" and Rainfall will keep going from here._"
              )
            )
          }

          if (isPro) {
            const tokenUsage = normalizeTokenUsage({
              providerUsage,
              sourceText,
              maxOutputTokens: maxTokens,
              preferProviderUsage: true,
            })
            console.log("Recording AI token usage:", {
              userId,
              tokenUsage,
            })

            await recordAiTokenUsage(userId, tokenUsage.totalTokens, { allowOverage: true })
          }

          controller.close()
        } catch (streamError) {
          console.error("Streaming error:", streamError)
          controller.error(streamError)
        }
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Rainfall-Model": model,
      },
    })
  } catch (error) {
    console.error("Route Error:", error)
    const status = getErrorStatus(error)
    return Response.json(
      {
        success: false,
        error:
          status === 503
            ? "The selected AI provider is temporarily unavailable. Please try again in a moment."
            : error?.message || "Streaming failed",
        provider: error?.error?.metadata?.provider_name,
      },
      { status: status >= 400 && status < 600 ? status : 500 }
    )
  }
}
