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
      data-mentor-menu="true"
      style={{
        position: "absolute",
        bottom: "calc(100% + 10px)",
        left: 0,
        width: 328,
        zIndex: 100,
        background: isLight
          ? "rgba(255,255,255,0.94)"
          : "linear-gradient(180deg, rgba(12,16,24,0.98), rgba(8,11,17,0.98))",
        border: `1px solid ${isLight ? "rgba(15,23,42,0.12)" : "rgba(34,211,238,0.16)"}`,
        borderRadius: 16,
        overflow: "hidden",
        backdropFilter: "blur(20px)",
        boxShadow: isLight
          ? "0 22px 54px rgba(15,23,42,0.14), 0 0 0 1px rgba(255,255,255,0.7)"
          : "0 28px 80px rgba(0,0,0,0.54), 0 0 44px rgba(34,211,238,0.08)",
        animation: "menuPop 260ms cubic-bezier(0.16,1,0.3,1)",
        transformOrigin: "bottom left",
        fontFamily: "var(--font-poppins), system-ui, sans-serif",
      }}
    >
      <style>{`
        @keyframes menuPop {
          from {
            opacity: 0;
            transform: scale(0.975) translateY(10px);
            filter: blur(5px);
          }
          to {
            opacity: 1;
            transform: none;
            filter: blur(0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-mentor-menu='true'] {
            animation: none !important;
          }
          [data-mentor-menu='true'] button {
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px 7px", borderBottom: `1px solid ${isLight ? "rgba(15,23,42,0.07)" : "rgba(255,255,255,0.07)"}` }}>
        <span style={{ fontSize: 11, fontWeight: 750, letterSpacing: "0.12em", textTransform: "uppercase", color: isLight ? "rgba(15,23,42,0.48)" : "rgba(103,232,249,0.5)" }}>
          Tools
        </span>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: isLight ? "rgba(15,23,42,0.45)" : "rgba(255,255,255,0.42)", display: "flex", padding: 3, borderRadius: 6 }}>
          <X size={14} />
        </button>
      </div>

      <div style={{ maxHeight: 360, overflowY: "auto", padding: "8px", scrollbarWidth: "thin", scrollbarColor: `${isLight ? "rgba(15,23,42,0.16)" : "rgba(255,255,255,0.08)"} transparent` }}>
        {TOOLS.map((cat) => (
          <div key={cat.category} style={{ marginBottom: 0 }}>
            {cat.items.map((tool) => {
              const idx = globalIndex++
              const isVisual = isVisualTool(tool.id)
              const isFocused = idx === focused
              const Icon = tool.icon
              return (
                <button
                  data-mentor-menu-row="true"
                  key={tool.id}
                  onClick={() => onSelect(tool)}
                  onMouseEnter={() => setFocused(idx)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    width: "100%", padding: "10px 11px", borderRadius: 11,
                    background: isFocused
                      ? isLight ? "rgba(14,165,233,0.08)" : "rgba(34,211,238,0.08)"
                      : "transparent",
                    border: `1px solid ${isFocused ? (isLight ? "rgba(14,165,233,0.16)" : "rgba(34,211,238,0.16)") : "transparent"}`,
                    cursor: "pointer", textAlign: "left",
                    transform: isFocused ? "translateY(-1px)" : "translateY(0)",
                    transition: "background 240ms cubic-bezier(0.22,1,0.36,1), border-color 240ms cubic-bezier(0.22,1,0.36,1), transform 240ms cubic-bezier(0.22,1,0.36,1)",
                  }}
                >
                  <span style={{
                    width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                    background: isLight ? "rgba(14,165,233,0.08)" : "rgba(34,211,238,0.08)",
                    border: `1px solid ${isLight ? "rgba(14,165,233,0.14)" : "rgba(34,211,238,0.16)"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: isLight ? "#0e7490" : "#67e8f9",
                    transition: "all 0.1s",
                  }}>
                    <Icon size={17} strokeWidth={1.9} />
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 650, color: isLight ? "rgba(15,23,42,0.92)" : "rgba(255,255,255,0.88)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {tool.label}
                    </span>
                    <span style={{ fontSize: 11.5, lineHeight: 1.35, color: isLight ? "rgba(15,23,42,0.48)" : "rgba(255,255,255,0.42)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {tool.desc}
                    </span>
                  </span>
                  {isVisual && (
                    <span style={{ marginLeft: "auto", flexShrink: 0, fontSize: 10, color: isLight ? "#0d9488" : "#5eead4", fontWeight: 700, letterSpacing: "0.08em" }}>
                      GRAPH
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
