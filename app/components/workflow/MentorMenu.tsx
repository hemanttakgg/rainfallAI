"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import { isVisualTool, TOOLS } from "@/app/components/lib/tools"
import type { Tool } from "@/app/components/workflow/types/workflow"

interface Props {
  open: boolean
  onClose: () => void
  onSelect: (tool: Tool) => void
  anchorRef: React.RefObject<HTMLButtonElement>
  theme?: "dark" | "light"
}

export function MentorMenu({ open, onClose, onSelect, anchorRef, theme = "dark" }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [focused, setFocused] = useState(0)
  const allItems = TOOLS.flatMap((c) => c.items)
  const isLight = theme === "light"

  // Click-outside to close
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current?.contains(e.target as Node) || anchorRef.current?.contains(e.target as Node)) return
      onClose()
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open, onClose, anchorRef])

  // Keyboard navigation
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose()
      if (e.key === "ArrowDown") { e.preventDefault(); setFocused((i) => Math.min(i + 1, allItems.length - 1)) }
      if (e.key === "ArrowUp")   { e.preventDefault(); setFocused((i) => Math.max(i - 1, 0)) }
      if (e.key === "Enter") {
        const target = e.target as HTMLElement | null
        if (target?.tagName === "TEXTAREA" || target?.tagName === "INPUT") return
        e.preventDefault()
        onSelect(allItems[focused])
      }
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [open, focused, allItems, onSelect, onClose])

  if (!open) return null

  let globalIndex = 0

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        bottom: "calc(100% + 10px)",
        left: 0,
        width: 302,
        zIndex: 100,
        background: isLight ? "rgba(255,255,255,0.96)" : "rgba(11,11,19,0.98)",
        border: `1px solid ${isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.1)"}`,
        borderRadius: 16,
        overflow: "hidden",
        backdropFilter: "blur(20px)",
        boxShadow: isLight
          ? "0 24px 64px rgba(15,23,42,0.16), 0 0 0 1px rgba(255,255,255,0.7)"
          : "0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)",
        animation: "menuPop 0.18s cubic-bezier(0.34,1.56,0.64,1)",
        transformOrigin: "bottom left",
        fontFamily: "'Geist', system-ui, sans-serif",
      }}
    >
      <style>{`@keyframes menuPop { from{opacity:0;transform:scale(0.93) translateY(6px)} to{opacity:1;transform:none} }`}</style>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px 8px", borderBottom: `1px solid ${isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.07)"}` }}>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: isLight ? "rgba(15,23,42,0.48)" : "rgba(255,255,255,0.28)" }}>
          Mentor Tools
        </span>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: isLight ? "rgba(15,23,42,0.45)" : "rgba(255,255,255,0.28)", display: "flex", padding: 2, borderRadius: 4 }}>
          <X size={12} />
        </button>
      </div>

      <div style={{ maxHeight: 380, overflowY: "auto", padding: "6px 6px 8px", scrollbarWidth: "thin", scrollbarColor: `${isLight ? "rgba(15,23,42,0.16)" : "rgba(255,255,255,0.08)"} transparent` }}>
        {TOOLS.map((cat) => (
          <div key={cat.category} style={{ marginBottom: 2 }}>
            <div style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: isLight ? "rgba(15,23,42,0.42)" : "rgba(255,255,255,0.2)", padding: "6px 10px 4px" }}>
              {cat.category}
            </div>
            {cat.items.map((tool) => {
              const idx = globalIndex++
              const isVisual = isVisualTool(tool.id)
              const isFocused = idx === focused
              const Icon = tool.icon
              return (
                <button
                  key={tool.id}
                  onClick={() => onSelect(tool)}
                  onMouseEnter={() => setFocused(idx)}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    width: "100%", padding: "7px 10px", borderRadius: 9,
                    background: isFocused
                      ? isVisual
                        ? isLight ? "rgba(20,184,166,0.1)" : "rgba(52,211,153,0.07)"
                        : isLight ? "rgba(14,165,233,0.1)" : "rgba(255,255,255,0.07)"
                      : "transparent",
                    border: "none", cursor: "pointer", textAlign: "left",
                    transition: "background 0.1s",
                  }}
                >
                  <span style={{
                    width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                    background: isFocused
                      ? isVisual
                        ? "rgba(20,184,166,0.15)"
                        : "rgba(14,165,233,0.14)"
                      : isLight ? "rgba(15,23,42,0.045)" : "rgba(255,255,255,0.07)",
                    border: `1px solid ${isFocused ? (isVisual ? "rgba(20,184,166,0.32)" : "rgba(14,165,233,0.32)") : (isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.08)")}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: isFocused ? (isVisual ? "#0d9488" : "#0284c7") : (isLight ? "rgba(15,23,42,0.48)" : "rgba(255,255,255,0.38)"),
                    transition: "all 0.1s",
                  }}>
                    <Icon size={13} />
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 500, color: isLight ? "rgba(15,23,42,0.86)" : "rgba(255,255,255,0.85)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {tool.label}
                      {isVisual && <span style={{ marginLeft: 5, fontSize: 9, color: isLight ? "#0d9488" : "#34d399", fontWeight: 700, letterSpacing: "0.04em" }}>GRAPH</span>}
                    </span>
                    <span style={{ fontSize: 11, color: isLight ? "rgba(15,23,42,0.46)" : "rgba(255,255,255,0.26)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {tool.desc}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
