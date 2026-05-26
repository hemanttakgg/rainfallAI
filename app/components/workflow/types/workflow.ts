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

export interface WorkflowNode {
  id: string
  title: string
  description?: string
  type?: NodeType
  phase?: string
}

export interface WorkflowEdge {
  from: string
  to: string
  label?: string
  dashed?: boolean
}

export interface FlowData {
  title: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

// ─── Chat types ───────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: "user" | "assistant"
  content: string
  isStreaming?: boolean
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
