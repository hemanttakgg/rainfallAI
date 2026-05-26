"use client"

import { Copy, Download } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useCopy } from "@/hooks/use-copy"

type FloatingActionsProps = {
  markdown: string
  onExport: () => void
}

export function FloatingActions({ markdown, onExport }: FloatingActionsProps) {
  const { copied, copy } = useCopy()

  return (
    <div className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-white/10 bg-[#0b1018]/88 p-1.5 shadow-2xl shadow-black/35 backdrop-blur-xl">
      <Button type="button" variant="ghost" size="sm" onClick={() => copy(markdown)}>
        <Copy className="size-4" />
        {copied ? "Copied" : "Copy"}
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={onExport}>
        <Download className="size-4" />
        Markdown
      </Button>
    </div>
  )
}
