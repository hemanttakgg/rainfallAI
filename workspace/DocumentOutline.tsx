"use client"

import { CheckCircle2, Loader2 } from "lucide-react"

import type { DocumentationSection } from "@/types/documentation"

type DocumentOutlineProps = {
  sections: DocumentationSection[]
  theme?: "dark" | "light"
}

export function DocumentOutline({ sections, theme = "dark" }: DocumentOutlineProps) {
  if (sections.length === 0) return null
  const isLight = theme === "light"

  return (
    <aside 
  className={`hidden w-64 shrink-0 border-l lg:flex lg:flex-col overflow-y-auto ${
    isLight ? "border-slate-200 bg-white/62 backdrop-blur-xl" : "border-white/10 bg-[#090d14]/70"
  }`}
  style={{ scrollbarWidth: "none" }}
>
      <div className="p-4">
        <p className={`mb-3 text-xs font-medium uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/30"}`}>Sections</p>
        <div className="space-y-2">
          {sections.map((section) => (
            <div key={section.id} className={`rounded-lg border p-3 ${
              isLight ? "border-slate-200 bg-white/70" : "border-white/8 bg-white/[0.03]"
            }`}>
              <div className="flex items-center gap-2">
                {section.status === "ready" && <CheckCircle2 className="size-4 text-emerald-300/80" />}
                {section.status === "streaming" && <Loader2 className="size-4 animate-spin text-cyan-200" />}
                <p className={`truncate text-sm font-medium ${isLight ? "text-slate-800" : "text-white/82"}`}>{section.title}</p>
              </div>
              {section.description && <p className={`mt-2 text-xs leading-5 ${isLight ? "text-slate-500" : "text-white/36"}`}>{section.description}</p>}
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
