import {
  Wand2,
  FileText,
} from "lucide-react"

import type { ToolCategory } from "@/app/components/workflow/types/workflow"

export const FLOW_SYS = `You MUST respond with ONLY structured JSON in this EXACT format. No markdown, no explanations, no code fences.

FLOW_JSON:{"title":"...","nodes":[{"id":"1","title":"...","description":"...","type":"step|decision|database|api|auth|error|success|middleware","phase":"optional"}],"edges":[{"from":"1","to":"2","label":"optional"}]}

Node types: step, decision, database, api, auth, error, success, middleware

Include 6-14 nodes for a useful visualization.
Use phases to group related nodes (e.g. "Client", "Middleware", "Service", "Database").

Output ONLY the FLOW_JSON block. Nothing else.`

export const TOOLS: ToolCategory[] = [
  {
    category: "Tools",
    items: [
      {
        id: "visualize",
        icon: Wand2,
        label: "Visualize",
        desc: "Generate interactive flows & architecture diagrams",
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
