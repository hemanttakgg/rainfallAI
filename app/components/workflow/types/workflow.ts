// ─── Core domain types ───────────────────────────────────────────────────────

export type NodeType =
  | "step"
  | "decision"
  | "database"
  | "api"
  | "auth"
  | "error"
  | "success"
  | "middleware"
  | "queue"
  | "external"
  | "user"
  | "compute"

export interface WorkflowNode {
  id: string
  title: string
  description?: string
  type?: NodeType
  phase?: string
  detail?: string
  explanation?: NodeExplanation
  risk?: "low" | "medium" | "high"
  confidence?: "low" | "medium" | "high"
  inputs?: string[]
  outputs?: string[]
  codeReferences?: CodeReference[]
}

export interface NodeExplanation {
  purpose?: string
  howItWorks?: string[]
  implementation?: string[]
  caveats?: string[]
}

export interface CodeReference {
  label?: string
  file?: string
  lines?: string
  snippet?: string
}

export interface WorkflowEdge {
  from: string
  to: string
  label?: string
  dashed?: boolean
  kind?: "primary" | "conditional" | "async" | "error" | "fallback"
}

export interface FlowData {
  title: string
  summary?: string
  graphType?: "code" | "architecture" | "business" | "data" | "debug" | "general"
  layout?: "architecture" | "flow"
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  insights?: string[]
}

// ─── Chat types ───────────────────────────────────────────────────────────────

export interface ChatImageAttachment {
  id: string
  name: string
  type: string
  size: number
  dataUrl: string
}

export interface ChatMessage {
  role: "user" | "assistant"
  content: string
  attachments?: ChatImageAttachment[]
  isStreaming?: boolean
  responseMode?: "chat" | "visual"
}

// ─── Tool types ───────────────────────────────────────────────────────────────

export interface Tool {
  id: string
  icon: React.ElementType
  label: string
  desc: string
  prompt: (input: string) => string
}

export interface ToolCategory {
  category: string
  items: Tool[]
}
