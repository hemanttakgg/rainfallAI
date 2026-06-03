import OpenAI from "openai"
import { auth } from "@clerk/nextjs/server"
import { consumeAiTokens, estimateTokensFromText } from "@/app/components/lib/entitlementService"

const openai = new OpenAI({
  baseURL:
    "https://openrouter.ai/api/v1",

  apiKey:
    process.env.OPENROUTER_API_KEY,
})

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

Use the latest code version from the conversation as the source of truth.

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
      "outputs":["..."]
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
- If the user pastes notes, infer business/system workflow: actors, triggers, decisions, systems, records, side effects, exceptions, and outcomes.
- Use 10-18 nodes for real systems; fewer only for small inputs.
- Every edge endpoint must reference an existing node id.
- Use phases to group lanes.
- Use conditional edges for branches, async edges for background work, error edges for failure paths.
- Use risk and confidence honestly. If something is inferred, confidence should be medium or low.
- Avoid generic titles. Every node must teach the user something specific.
- Do not invent systems not implied by the source. Mark assumptions as low confidence.
- Keep labels short.

Output ONLY FLOW_JSON.
`

export async function POST(req) {

  try {
    const { userId } =
      await auth()

    if (!userId) {
      return Response.json(
        {
          success: false,
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      )
    }

    const body =
      await req.json()

    const incomingMessages =
      body.messages || []

    const visualMode =
      Boolean(
        body.visualMode
      )

    // smaller memory for speed
    const recentMessages =
      visualMode
        ? incomingMessages.slice(-1)
        : incomingMessages.slice(-50)

    const systemPrompt =
      visualMode
        ? FLOW_SYSTEM_PROMPT
        : SYSTEM_PROMPT

    const maxTokens =
      visualMode
        ? 4200
        : 1400

    const quota =
      await consumeAiTokens(
        userId,
        estimateTokensFromText(
          JSON.stringify(recentMessages),
          maxTokens
        )
      )

    if (!quota.allowed) {
      return Response.json(
        {
          success: false,
          error:
            `Token limit reached. Your AI tokens reset at ${new Date(quota.resetsAt).toLocaleString()}. Upgrade to Pro for a much larger limit.`,
          quota,
        },
        {
          status: 402,
        }
      )
    }

    const completion =
      await openai.chat.completions.create({

        model:
          "openai/gpt-oss-120b:free",

        stream: true,

        temperature:
          visualMode
            ? 0.12
            : 0.7,

        max_tokens:
          maxTokens,

        messages: [

          {
            role: "system",

            content:
              systemPrompt,
          },

          ...recentMessages,
        ],
      })

    const encoder =
      new TextEncoder()

    const stream =
      new ReadableStream({

        async start(
          controller
        ) {

          try {

            for await (
              const chunk of completion
            ) {

              const text =
                chunk.choices?.[0]
                  ?.delta?.content || ""

              if (text) {
                console.log(
                  "Streaming chunk:",
                  text
                )
                controller.enqueue(
                  encoder.encode(text)
                )
              }
            }

            controller.close()

          } catch (
            streamError
          ) {

            console.error(
              "Streaming error:",
              streamError
            )

            controller.error(
              streamError
            )
          }
        },
      })

    return new Response(
      stream,
      {
        headers: {

          "Content-Type":
            "text/plain; charset=utf-8",

          "Cache-Control":
            "no-cache, no-transform",

          Connection:
            "keep-alive",
        },
      }
    )

  } catch (error) {

    console.error(
      "Route Error:",
      error
    )

    return Response.json(
      {
        success: false,

        error:
          error?.message ||
          "Streaming failed",
      },
      {
        status: 500,
      }
    )
  }
}
