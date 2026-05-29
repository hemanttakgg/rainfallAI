import OpenAI from "openai"

const openai = new OpenAI({
  baseURL:
    "https://openrouter.ai/api/v1",

  apiKey:
    process.env.OPENROUTER_API_KEY,
})

const SYSTEM_PROMPT = `
You are Rainfall.

Elite AI engineering assistant.

Rules:
- concise
- practical
- production-focused
- modern engineering mindset
- minimal explanations
- prioritize code
- avoid filler
- avoid repetition
- avoid long introductions
- keep answers compact
- prefer actionable output
- use markdown cleanly

Code rules:
- production-ready
- modern React/Next.js/TypeScript
- scalable architecture
- clean UI systems
- strong DX
- optimized implementations
-Give updated code partially, do not repeat unchanged code
When generating code:
- return complete working code
- avoid pseudo-code
- avoid unnecessary commentary
- explain only critical parts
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
        : incomingMessages.slice(-12)

    const systemPrompt =
      visualMode
        ? FLOW_SYSTEM_PROMPT
        : SYSTEM_PROMPT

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
          visualMode
            ? 4200
            : 1400,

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
