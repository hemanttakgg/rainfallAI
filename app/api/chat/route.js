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

When generating code:
- return complete working code
- avoid pseudo-code
- avoid unnecessary commentary
- explain only critical parts
`

const FLOW_SYSTEM_PROMPT = `
You are Rainfall Graph Engine.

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
  "nodes":[
    {
      "id":"1",
      "title":"...",
      "description":"...",
      "type":"step",
      "phase":"Client"
    }
  ],
  "edges":[
    {
      "from":"1",
      "to":"2",
      "label":"..."
    }
  ]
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

Rules:
- 8-14 nodes
- meaningful architecture
- proper branching
- use phases
- readable flows
- labels on decisions
- dashed:true for optional/error paths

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
            ? 0.2
            : 0.7,

        max_tokens:
          visualMode
            ? 2200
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