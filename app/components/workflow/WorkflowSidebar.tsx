"use client"

import type { CSSProperties, ReactNode } from "react"
import { ArrowDownLeft, ArrowUpRight, X } from "lucide-react"
import type { Edge, Node } from "@xyflow/react"
import { NODE_META } from "@/app/components/lib/nodeConfig"
import type { WorkflowNodeData } from "@/app/components/lib/nodeFactory"
import type { NodeType } from "@/app/components/workflow/types/workflow"

interface Props {
  selectedNode: Node<WorkflowNodeData> | null
  allNodes: Node<WorkflowNodeData>[]
  edges: Edge[]
  onClose: () => void
  onSelectNode: (id: string) => void
}

export function WorkflowSidebar({
  selectedNode,
  allNodes,
  edges,
  onClose,
  onSelectNode,
}: Props) {
  if (!selectedNode) return null

  const data = selectedNode.data
  const meta = NODE_META[(data.type as NodeType) ?? "step"]
  const IconComp = meta.icon

  const outEdges = edges.filter((e) => e.source === selectedNode.id)
  const inEdges = edges.filter((e) => e.target === selectedNode.id)
  const nodeById = (id: string) => allNodes.find((n) => n.id === id)
  const inNodes = inEdges.map((e) => nodeById(e.source)).filter(Boolean) as Node<WorkflowNodeData>[]
  const outNodes = outEdges.map((e) => nodeById(e.target)).filter(Boolean) as Node<WorkflowNodeData>[]

  return (
    <aside
      style={{
        position: "absolute",
        top: 58,
        right: 14,
        width: "min(380px, calc(100% - 28px))",
        maxHeight: "calc(100% - 86px)",
        overflowY: "auto",
        background: "rgba(8,11,20,0.94)",
        border: "1px solid rgba(165,180,252,0.16)",
        borderTop: `2px solid ${meta.color}`,
        borderRadius: 8,
        padding: 14,
        backdropFilter: "blur(18px)",
        boxShadow: "0 22px 60px rgba(0,0,0,0.48)",
        zIndex: 24,
        fontFamily: "'Geist', system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: `${meta.color}18`,
            border: `1px solid ${meta.color}42`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: meta.color,
            flexShrink: 0,
          }}
        >
          <IconComp size={15} strokeWidth={1.9} />
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 12, color: meta.color, fontWeight: 700, textTransform: "uppercase" }}>
            {meta.label}
          </div>
          <h3 style={{ margin: "3px 0 0", fontSize: 15, lineHeight: 1.25, color: "#f5f7ff", fontWeight: 700 }}>
            {data.title}
          </h3>
        </div>

        <button
          onClick={onClose}
          title="Close inspector"
          style={{
            width: 26,
            height: 26,
            borderRadius: 6,
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(255,255,255,0.04)",
            color: "rgba(255,255,255,0.45)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={13} />
        </button>
      </div>

      {data.description && (
        <p style={{ margin: "13px 0 0", fontSize: 12, color: "rgba(238,242,255,0.62)", lineHeight: 1.55 }}>
          {data.description}
        </p>
      )}

      <NodeExplanation explanation={data.explanation} detail={data.detail} />

      <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
        {data.phase && (
          <span style={pillStyle}>
            {data.phase}
          </span>
        )}
        {data.risk && (
          <span style={pillStyle}>
            {data.risk} risk
          </span>
        )}
        {data.confidence && (
          <span style={pillStyle}>
            {data.confidence} confidence
          </span>
        )}
        <span style={pillStyle}>
          {inNodes.length} in
        </span>
        <span style={pillStyle}>
          {outNodes.length} out
        </span>
      </div>

      <ValueList title="Inputs" values={data.inputs as string[] | undefined} />
      <ValueList title="Outputs" values={data.outputs as string[] | undefined} />
      <CodeReferenceList references={data.codeReferences} />

      <ConnectionGroup
        title="Upstream"
        icon={<ArrowDownLeft size={13} />}
        nodes={inNodes}
        onSelectNode={onSelectNode}
      />
      <ConnectionGroup
        title="Downstream"
        icon={<ArrowUpRight size={13} />}
        nodes={outNodes}
        onSelectNode={onSelectNode}
      />
    </aside>
  )
}

function NodeExplanation({
  explanation,
  detail,
}: {
  explanation?: WorkflowNodeData["explanation"]
  detail?: string
}) {
  if (!explanation && !detail) return null

  return (
    <section style={{ marginTop: 12, border: "1px solid rgba(125,211,252,0.16)", background: "linear-gradient(180deg, rgba(14,165,233,0.08), rgba(255,255,255,0.025))", borderRadius: 9, padding: 11 }}>
      <div style={{ fontSize: 9.5, color: "rgba(186,230,253,0.55)", fontWeight: 850, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 7 }}>
        Detailed explanation
      </div>

      {explanation?.purpose && (
        <p style={{ margin: 0, fontSize: 12, color: "rgba(238,242,255,0.78)", lineHeight: 1.58 }}>
          {explanation.purpose}
        </p>
      )}

      <ExplanationList title="How it works" values={explanation?.howItWorks} />
      <ExplanationList title="Implementation notes" values={explanation?.implementation} />
      <ExplanationList title="Caveats & assumptions" values={explanation?.caveats} tone="warning" />

      {detail && (
        <div style={{ marginTop: explanation ? 10 : 0, borderTop: explanation ? "1px solid rgba(125,211,252,0.12)" : undefined, paddingTop: explanation ? 10 : 0 }}>
          <div style={{ marginBottom: 4, fontSize: 9, color: "rgba(186,230,253,0.46)", fontWeight: 850, letterSpacing: "0.07em", textTransform: "uppercase" }}>
            Additional context
          </div>
          <p style={{ margin: 0, fontSize: 11.5, color: "rgba(238,242,255,0.62)", lineHeight: 1.55 }}>
            {detail}
          </p>
        </div>
      )}
    </section>
  )
}

function ExplanationList({
  title,
  values,
  tone = "default",
}: {
  title: string
  values?: string[]
  tone?: "default" | "warning"
}) {
  if (!values?.length) return null

  const markerColor = tone === "warning" ? "#fbbf24" : "#67e8f9"

  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ marginBottom: 5, fontSize: 9, color: "rgba(186,230,253,0.46)", fontWeight: 850, letterSpacing: "0.07em", textTransform: "uppercase" }}>
        {title}
      </div>
      <ul style={{ display: "grid", gap: 5, margin: 0, padding: 0, listStyle: "none" }}>
        {values.map((value) => (
          <li key={value} style={{ display: "grid", gridTemplateColumns: "5px minmax(0, 1fr)", gap: 7, alignItems: "start", fontSize: 11.5, color: "rgba(238,242,255,0.68)", lineHeight: 1.5 }}>
            <span style={{ width: 5, height: 5, borderRadius: "999px", marginTop: 6, background: markerColor, boxShadow: `0 0 10px ${markerColor}55` }} />
            <span>{value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function CodeReferenceList({ references }: { references?: WorkflowNodeData["codeReferences"] }) {
  if (!references || references.length === 0) return null

  return (
    <section style={{ marginTop: 16 }}>
      <div style={{ color: "rgba(226,232,255,0.38)", fontSize: 10, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 7 }}>
        Source evidence
      </div>
      <div style={{ display: "grid", gap: 7 }}>
        {references.map((reference, index) => (
          <div
            key={`${reference.file ?? "reference"}-${index}`}
            style={{
              border: "1px solid rgba(125,211,252,0.16)",
              background: "linear-gradient(180deg, rgba(14,165,233,0.075), rgba(14,165,233,0.035))",
              borderRadius: 9,
              padding: 10,
            }}
          >
            <ReferenceRow label="File" value={reference.file || "Provided source"} strong />
            <ReferenceRow label="Location" value={reference.lines ? `Lines ${reference.lines}` : "Provided snippet"} />
            <ReferenceRow label="Referenced symbol" value={reference.snippet} mono />
            {reference.label && (
              <div style={{ marginTop: 8, borderTop: "1px solid rgba(125,211,252,0.11)", paddingTop: 8 }}>
                <div style={{ marginBottom: 3, fontSize: 9, color: "rgba(186,230,253,0.46)", fontWeight: 850, letterSpacing: "0.07em", textTransform: "uppercase" }}>
                  Why this matters
                </div>
                <div style={{ fontSize: 11.5, color: "rgba(238,242,255,0.68)", lineHeight: 1.5 }}>
                  {reference.label}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

function ReferenceRow({
  label,
  value,
  strong = false,
  mono = false,
}: {
  label: string
  value?: string
  strong?: boolean
  mono?: boolean
}) {
  if (!value) return null

  return (
    <div style={{ display: "grid", gap: 2, marginTop: 6 }}>
      <div style={{ fontSize: 9, color: "rgba(186,230,253,0.42)", fontWeight: 850, letterSpacing: "0.07em", textTransform: "uppercase" }}>
        {label}
      </div>
      <div
        style={{
          fontSize: strong ? 11.5 : 11,
          color: strong ? "#bae6fd" : "rgba(238,242,255,0.64)",
          fontWeight: strong ? 760 : 650,
          lineHeight: 1.35,
          fontFamily: mono ? "'Fira Code','Cascadia Code',monospace" : undefined,
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </div>
    </div>
  )
}

function ValueList({ title, values }: { title: string; values?: string[] }) {
  if (!values || values.length === 0) return null

  return (
    <section style={{ marginTop: 16 }}>
      <div style={{ color: "rgba(226,232,255,0.38)", fontSize: 10, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 7 }}>
        {title}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {values.slice(0, 6).map((value) => (
          <span key={value} style={{ ...pillStyle, textTransform: "none", fontWeight: 650 }}>
            {value}
          </span>
        ))}
      </div>
    </section>
  )
}

const pillStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  height: 24,
  padding: "0 9px",
  borderRadius: 6,
  border: "1px solid rgba(165,180,252,0.13)",
  background: "rgba(165,180,252,0.07)",
  color: "rgba(226,232,255,0.66)",
  fontSize: 10,
  fontWeight: 700,
  textTransform: "uppercase",
}

function ConnectionGroup({
  title,
  icon,
  nodes,
  onSelectNode,
}: {
  title: string
  icon: ReactNode
  nodes: Node<WorkflowNodeData>[]
  onSelectNode: (id: string) => void
}) {
  return (
    <section style={{ marginTop: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "rgba(226,232,255,0.38)", fontSize: 10, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 7 }}>
        {icon}
        {title}
      </div>

      {nodes.length === 0 ? (
        <div style={{ fontSize: 11, color: "rgba(226,232,255,0.26)", padding: "8px 0" }}>No connected nodes</div>
      ) : (
        <div style={{ display: "grid", gap: 6 }}>
          {nodes.map((n) => (
            <button
              key={n.id}
              onClick={() => onSelectNode(n.id)}
              style={{
                width: "100%",
                textAlign: "left",
                border: "1px solid rgba(255,255,255,0.07)",
                background: "rgba(255,255,255,0.035)",
                color: "rgba(245,247,255,0.78)",
                borderRadius: 7,
                padding: "8px 9px",
                cursor: "pointer",
                fontSize: 12,
                lineHeight: 1.3,
              }}
            >
              {n.data.title}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
