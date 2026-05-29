import {
  Circle, GitMerge, Database, Zap, Lock,
  XCircle, CheckCircle2, Server, Send, Globe2, UserRound, Cpu,
} from "lucide-react"
import type { NodeType } from "@/app/components/workflow/types/workflow"

export interface NodeMeta {
  icon: React.ElementType
  color: string
  bg: string
  border: string
  glow: string
  label: string
}

export const NODE_META: Record<NodeType, NodeMeta> = {
  step:       { icon: Circle,       color: "#a5b4fc", bg: "#1a1a2e", border: "rgba(165,180,252,0.3)",  glow: "rgba(165,180,252,0.18)", label: "Step"       },
  decision:   { icon: GitMerge,     color: "#fbbf24", bg: "#1c1a0e", border: "rgba(251,191,36,0.35)",  glow: "rgba(251,191,36,0.18)",  label: "Decision"   },
  database:   { icon: Database,     color: "#34d399", bg: "#0a1f14", border: "rgba(52,211,153,0.35)",  glow: "rgba(52,211,153,0.18)",  label: "Database"   },
  api:        { icon: Zap,          color: "#38bdf8", bg: "#071b26", border: "rgba(56,189,248,0.35)",  glow: "rgba(56,189,248,0.18)",  label: "API"        },
  auth:       { icon: Lock,         color: "#c084fc", bg: "#170d26", border: "rgba(192,132,252,0.35)", glow: "rgba(192,132,252,0.18)", label: "Auth"       },
  error:      { icon: XCircle,      color: "#f87171", bg: "#1f0a0a", border: "rgba(248,113,113,0.35)", glow: "rgba(248,113,113,0.18)", label: "Error"      },
  success:    { icon: CheckCircle2, color: "#4ade80", bg: "#0a1f0d", border: "rgba(74,222,128,0.35)",  glow: "rgba(74,222,128,0.18)",  label: "Success"    },
  middleware: { icon: Server,       color: "#fb923c", bg: "#1f100a", border: "rgba(251,146,60,0.35)",  glow: "rgba(251,146,60,0.18)",  label: "Middleware" },
  queue:      { icon: Send,         color: "#22d3ee", bg: "#08202a", border: "rgba(34,211,238,0.35)",  glow: "rgba(34,211,238,0.18)",  label: "Queue"      },
  external:   { icon: Globe2,       color: "#60a5fa", bg: "#0a1628", border: "rgba(96,165,250,0.35)",  glow: "rgba(96,165,250,0.18)",  label: "External"   },
  user:       { icon: UserRound,    color: "#f0abfc", bg: "#210d25", border: "rgba(240,171,252,0.35)", glow: "rgba(240,171,252,0.18)", label: "User"       },
  compute:    { icon: Cpu,          color: "#2dd4bf", bg: "#07221f", border: "rgba(45,212,191,0.35)",  glow: "rgba(45,212,191,0.18)",  label: "Compute"    },
}

export const PHASE_COLORS = [
  "rgba(165,180,252,0.07)",
  "rgba(56,189,248,0.07)",
  "rgba(52,211,153,0.07)",
  "rgba(251,191,36,0.07)",
  "rgba(192,132,252,0.07)",
  "rgba(251,146,60,0.07)",
]

export const PHASE_BORDER = [
  "rgba(165,180,252,0.18)",
  "rgba(56,189,248,0.18)",
  "rgba(52,211,153,0.18)",
  "rgba(251,191,36,0.18)",
  "rgba(192,132,252,0.18)",
  "rgba(251,146,60,0.18)",
]

export const DEFAULT_NODE_TYPE: NodeType = "step"
