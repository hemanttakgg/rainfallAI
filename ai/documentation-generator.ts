import type { DocumentationSection, SourceKind } from "@/types/documentation"

const sectionCatalog: Record<SourceKind, DocumentationSection[]> = {
  api: [
    { id: "overview", title: "Overview", description: "Route surface and responsibility map.", status: "ready" },
    { id: "endpoints", title: "Endpoint Reference", description: "Methods, paths, payloads, and responses.", status: "ready" },
    { id: "contracts", title: "Contracts", description: "Validation, errors, and auth expectations.", status: "ready" },
    { id: "examples", title: "Examples", description: "Usage snippets for client and server consumers.", status: "ready" },
  ],
  react: [
    { id: "overview", title: "Component Overview", description: "Purpose, composition, and rendering model.", status: "ready" },
    { id: "props", title: "Props & State", description: "Inputs, derived state, and side effects.", status: "ready" },
    { id: "behavior", title: "Interaction Notes", description: "Events, accessibility, and edge cases.", status: "ready" },
    { id: "examples", title: "Examples", description: "Implementation and test scenarios.", status: "ready" },
  ],
  sql: [
    { id: "overview", title: "Schema Overview", description: "Tables, ownership, and domain model.", status: "ready" },
    { id: "entities", title: "Entities", description: "Columns, constraints, indexes, and relationships.", status: "ready" },
    { id: "queries", title: "Query Patterns", description: "Common access paths and performance notes.", status: "ready" },
    { id: "operations", title: "Operational Notes", description: "Migrations, retention, and security.", status: "ready" },
  ],
  folder: [
    { id: "overview", title: "System Map", description: "Repository shape and module boundaries.", status: "ready" },
    { id: "directories", title: "Directory Guide", description: "Folder responsibilities and ownership.", status: "ready" },
    { id: "flows", title: "Execution Flow", description: "How code moves through the app.", status: "ready" },
    { id: "setup", title: "Setup", description: "Local development and deployment notes.", status: "ready" },
  ],
  workflow: [
    { id: "overview", title: "Workflow Overview", description: "Actors, triggers, and outcomes.", status: "ready" },
    { id: "sequence", title: "Sequence", description: "Step-by-step execution path.", status: "ready" },
    { id: "failure", title: "Failure Modes", description: "Retries, fallbacks, and observability.", status: "ready" },
    { id: "handoff", title: "Handoff Notes", description: "Operational ownership and next steps.", status: "ready" },
  ],
  service: [
    { id: "overview", title: "Service Overview", description: "Domain purpose and runtime boundary.", status: "ready" },
    { id: "interfaces", title: "Interfaces", description: "Public methods, events, and dependencies.", status: "ready" },
    { id: "runtime", title: "Runtime Behavior", description: "Data flow, caching, and failure handling.", status: "ready" },
    { id: "testing", title: "Testing", description: "Coverage strategy and fixtures.", status: "ready" },
  ],
  general: [
    { id: "overview", title: "Overview", description: "Structured summary of the supplied notes.", status: "ready" },
    { id: "architecture", title: "Architecture", description: "Components, responsibilities, and tradeoffs.", status: "ready" },
    { id: "implementation", title: "Implementation", description: "Core behaviors and developer guidance.", status: "ready" },
    { id: "next", title: "Next Steps", description: "Risks, gaps, and follow-up work.", status: "ready" },
  ],
}

export function inferSourceKind(input: string): SourceKind {
  const source = input.toLowerCase()

  if (/create table|foreign key|primary key|select .* from|alter table/.test(source)) return "sql"
  if (/app\.(get|post|put|patch|delete)|router\.(get|post|put|patch|delete)|endpoint|req\.|res\./.test(source)) return "api"
  if (/function [A-Z]\w+|const [A-Z]\w+\s*=|useeffect|usestate|tsx|jsx|props/.test(source)) return "react"
  if (/src\/|app\/|components\/|├|└|package\.json|node_modules/.test(source)) return "folder"
  if (/workflow|approval|handoff|step \d|trigger|queue|retry/.test(source)) return "workflow"
  if (/service|repository|controller|worker|consumer|publisher|cache/.test(source)) return "service"

  return "general"
}

export function getSections(kind: SourceKind) {
  return sectionCatalog[kind]
}

export function generateDocumentation(input: string) {
  const kind = inferSourceKind(input)
  const title = buildTitle(kind, input)
  const sections = getSections(kind)
  const sourceExcerpt = input.trim().slice(0, 900)

  return {
    kind,
    title,
    sections,
    markdown: buildMarkdown(kind, title, sourceExcerpt),
  }
}

function buildTitle(kind: SourceKind, input: string) {
  const firstMeaningfulLine = input
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 0)

  const readableKind: Record<SourceKind, string> = {
    api: "API Reference",
    react: "Component Documentation",
    sql: "Database Schema Guide",
    folder: "Repository Architecture",
    workflow: "Workflow Runbook",
    service: "Service Documentation",
    general: "Technical Documentation",
  }

  if (!firstMeaningfulLine) return readableKind[kind]

  const cleaned = firstMeaningfulLine
    .replace(/[{}()[\];]/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 54)

  return `${readableKind[kind]}: ${cleaned}`
}

function buildMarkdown(kind: SourceKind, title: string, sourceExcerpt: string) {
  const patterns = buildPatternSummary(kind)

  return `# ${title}

## Overview
This document turns the supplied engineering input into a structured reference that can be shared with developers, reviewers, and implementation partners. The source appears to describe ${patterns.domain}, so the documentation focuses on intent, interfaces, operational behavior, and safe extension points.

## Technical Explanation
${patterns.explanation}

### Key Responsibilities
- Establish the main runtime boundary and the dependencies it owns.
- Make implicit assumptions visible before implementation work begins.
- Separate public contracts from internal helpers and orchestration details.
- Capture failure behavior, setup requirements, and review checkpoints.

## Architecture Notes
| Area | Documentation Focus |
| --- | --- |
| Boundary | What this unit owns and what it delegates |
| Data flow | Inputs, transformations, outputs, and persistence |
| Reliability | Validation, errors, retries, and observability hooks |
| Evolution | How to extend the implementation without coupling unrelated concerns |

## API & Interface Documentation
${patterns.interfaceNotes}

## Examples
\`\`\`ts
// Example integration sketch generated from the supplied context.
const result = await documentationTarget.execute({
  source: "engineering-input",
  mode: "reviewable-reference",
})

if (!result.ok) {
  throw new Error(result.error.message)
}
\`\`\`

## Setup Instructions
1. Confirm the runtime dependencies and environment variables used by this module.
2. Add focused tests around the public contract before refactoring internals.
3. Document expected inputs and failure responses alongside examples.
4. Review the generated reference with the owning engineering team.

## Source Notes
\`\`\`
${sourceExcerpt || "Paste code, schemas, folder trees, API contracts, or architecture notes to generate a full document."}
\`\`\`

## Review Checklist
- Authentication and authorization expectations are explicit.
- Data ownership and mutation paths are named.
- Edge cases have observable errors or fallback behavior.
- Examples match the real runtime shape.
- The next maintainer can identify where to safely make changes.
`
}

function buildPatternSummary(kind: SourceKind) {
  const copy: Record<SourceKind, { domain: string; explanation: string; interfaceNotes: string }> = {
    api: {
      domain: "an HTTP API or route layer",
      explanation: "The route layer should be documented by method, path, request shape, response shape, authorization behavior, and failure modes. Consumers need stable contracts more than implementation trivia.",
      interfaceNotes: "List each endpoint with its method, path parameters, query parameters, body schema, success response, and known errors. Include idempotency and pagination notes where applicable.",
    },
    react: {
      domain: "a React component or UI module",
      explanation: "The component documentation should explain props, state, derived rendering, event handlers, accessibility expectations, and composition boundaries.",
      interfaceNotes: "Document required props, optional props, emitted callbacks, loading states, empty states, and responsive behavior. Include examples for controlled and uncontrolled usage if both exist.",
    },
    sql: {
      domain: "a relational data model",
      explanation: "Schema documentation should identify entities, relationships, constraints, indexes, and query patterns so developers understand both correctness and performance implications.",
      interfaceNotes: "Describe each table by ownership, columns, constraints, relationships, indexes, and migration concerns. Note high-cardinality filters and foreign-key delete behavior.",
    },
    folder: {
      domain: "a repository or folder architecture",
      explanation: "Architecture docs should turn directory names into responsibility boundaries, showing where routing, state, UI, services, tests, and shared utilities live.",
      interfaceNotes: "Document each top-level folder with its ownership, public exports, private internals, and dependency direction. Call out files that new contributors touch first.",
    },
    workflow: {
      domain: "a business or technical workflow",
      explanation: "Workflow documentation should clarify triggers, actors, state transitions, async boundaries, retries, handoffs, and completion criteria.",
      interfaceNotes: "Capture inputs, outputs, decision points, retry rules, escalation paths, and observability events for every meaningful workflow step.",
    },
    service: {
      domain: "a backend service or domain module",
      explanation: "Service docs should define the service boundary, public methods, dependencies, persistence model, runtime behavior, and operational safeguards.",
      interfaceNotes: "Document commands, queries, events, dependency contracts, configuration, caching, error surfaces, and testing strategy.",
    },
    general: {
      domain: "a technical system",
      explanation: "General technical documentation should organize notes into concepts, contracts, implementation details, examples, risks, and next steps.",
      interfaceNotes: "Name the externally visible interfaces first, then document internal modules, assumptions, constraints, and areas that need human review.",
    },
  }

  return copy[kind]
}
