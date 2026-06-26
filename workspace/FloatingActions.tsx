"use client"

import { Copy, Download } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useCopy } from "@/hooks/use-copy"
import { markdownToPortableHtml } from "@/lib/markdown"

type FloatingActionsProps = {
  markdown: string
  onExport: () => void
  theme?: "dark" | "light"
}

export function FloatingActions({ markdown, onExport, theme = "dark" }: FloatingActionsProps) {
  const { copied, copy } = useCopy()
  const isLight = theme === "light"

  return (
    <div className={`absolute bottom-5 right-5 z-30 hidden items-center gap-2 rounded-lg border p-1.5 backdrop-blur-xl sm:flex ${
      isLight ? "border-slate-200 bg-white/80 shadow-xl shadow-slate-200/70" : "border-white/10 bg-[#0b1018]/88 shadow-2xl shadow-black/35"
    }`}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => copy(markdown, markdownToPortableHtml(markdown))}
        className={isLight ? "text-slate-600 hover:bg-slate-100 hover:text-slate-950" : undefined}
      >
        <Copy className="size-4" />
        {copied ? "Copied" : "Copy"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onExport}
        className={isLight ? "text-slate-600 hover:bg-slate-100 hover:text-slate-950" : undefined}
      >
        <Download className="size-4" />
        Export
      </Button>
    </div>
  )
}
