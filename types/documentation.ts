export type SourceKind =
  | "api"
  | "react"
  | "sql"
  | "folder"
  | "workflow"
  | "service"
  | "general"

export type DocumentationSection = {
  id: string
  title: string
  description?: string
  status: "ready" | "streaming" | "empty"
}

export type RecentDocument = {
  id: string
  title: string
  kind: SourceKind
  updatedAt: string
}

export type GenerationState = {
  isStreaming: boolean
  progress: number
  activeSection: string
  lastGeneratedAt?: string
}

export type WorkspaceDocument = {
  id: string
  title: string
  source: string
  kind: SourceKind
  markdown: string
  sections: DocumentationSection[]
}
