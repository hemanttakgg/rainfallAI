import {
  Wand2,
  FileText,
} from "lucide-react"

import type { ToolCategory } from "@/app/components/workflow/types/workflow"

export const FLOW_SYS = `You are Rainfall Graph Engine, an elite system-mapping agent.

You MUST respond with ONLY structured JSON.
No markdown, no explanations, no code fences.
Response MUST start with FLOW_JSON:

Schema:
FLOW_JSON:{
  "title":"short specific graph title",
  "summary":"one sentence explaining what the graph maps",
  "graphType":"code|architecture|business|data|debug|general",
  "nodes":[
    {
      "id":"stable-id",
      "title":"clear node title",
      "description":"what happens here in one sentence",
      "detail":"important implementation detail, assumption, or side effect",
      "type":"step|decision|database|api|auth|error|success|middleware|queue|external|user|compute",
      "phase":"Client|API|Service|Database|External|Async|Ops",
      "risk":"low|medium|high",
      "confidence":"low|medium|high",
      "inputs":["..."],
      "outputs":["..."],
      "codeReferences":[
        {
          "label":"why this source proves or explains the node",
          "file":"path/to/file.ts",
          "lines":"12-38 or provided snippet",
          "snippet":"function, symbol, route, or key source phrase"
        }
      ]
    }
  ],
  "edges":[
    {
      "from":"source id",
      "to":"target id",
      "label":"short transition label",
      "kind":"primary|conditional|async|error|fallback",
      "dashed":false
    }
  ],
  "insights":["1-3 practical observations, risks, or missing details"]
}

Analysis rules:
- If the user pastes code, infer the runtime flow: entrypoints, validation, auth, services, external APIs, database writes, async jobs, errors, and final response.
- If the user pastes notes, infer the business workflow: actors, triggers, decisions, systems, records, side effects, exceptions, and outcomes.
- If the source is vague, still create the best graph and mark uncertain nodes with confidence:"low".
- Prefer 10-18 nodes for real systems; use fewer only for very small input.
- Every edge endpoint must reference an existing node id.
- Use conditional edges for branches, async edges for queues/background jobs, error edges for failures.
- Avoid generic nodes like "Process Data" unless the input is truly unclear.
- Titles must be short; descriptions must be useful.
- Do not invent services not implied by the input; mark assumptions as low confidence.
- If the user provides code, file names, folder trees, route names, or pasted snippets, add codeReferences to the relevant nodes.
- If exact line numbers are not available, use "provided snippet" for lines and include the nearest function, route, component, class, schema, or symbol in snippet.
- If the user gives only a conceptual request with no source evidence, omit codeReferences.

Output ONLY the FLOW_JSON block. Nothing else.`

export const TOOLS: ToolCategory[] = [
  {
    category: "Tools",
    items: [
      {
        id: "visualize",
        icon: Wand2,
        label: "Map System",
        desc: "Turn code, notes, APIs, or workflows into an interactive system graph",
        prompt: (i) => `
${FLOW_SYS}

Analyze the user's input and generate the most appropriate interactive graph visualization.

Possible graph types:
- Backend data flow
- Request lifecycle
- System architecture
- Authentication flow
- Middleware pipeline
- Database schema

Choose automatically based on context.

User input:
${i}
`,
      },

      {
  id: "docs",
  icon: FileText,
  label: "Generate Docs",
  desc: "Turn pasted code, APIs, schemas, or workflows into docs",
  prompt: (i) => `
Analyze the input and generate the most appropriate technical documentation.

Adapt automatically based on the content type.

Possible outputs:
- API documentation
- Architecture documentation
- Component documentation
- Database documentation
- Project structure explanation
- Technical specification
- Workflow explanation

Keep the documentation:
- structured
- concise
- developer-friendly
- production-quality

Input:
${i}
`
},
    ],
  },
]

export function isVisualTool(toolId: string): boolean {
  return toolId === "visualize"
}

export function isDocsTool(toolId: string): boolean {
  return toolId === "docs"
}
