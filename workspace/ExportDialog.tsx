"use client"

import { useEffect, useRef } from "react"
import { FileCode2, FileText, Printer, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { markdownToHtml } from "@/lib/markdown"

type ExportDialogProps = {
  open: boolean
  markdown: string
  title: string
  onClose: () => void
  theme?: "dark" | "light"
}

export function ExportDialog({ open, markdown, title, onClose, theme = "dark" }: ExportDialogProps) {
  const firstActionRef = useRef<HTMLButtonElement>(null)
  const isLight = theme === "light"

  useEffect(() => {
    if (!open) return

    firstActionRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose, open])

  if (!open) return null

  const filename = createFilename(title)

  const exportMarkdown = () => {
    downloadFile(markdown, `${filename}.md`, "text/markdown;charset=utf-8")
    onClose()
  }

  const exportPlainText = () => {
    const container = window.document.createElement("div")
    container.innerHTML = markdownToHtml(markdown)
    container.style.cssText = "position:fixed;left:-9999px;white-space:pre-wrap"
    window.document.body.appendChild(container)
    const plainText = container.innerText
    container.remove()
    downloadFile(plainText, `${filename}.txt`, "text/plain;charset=utf-8")
    onClose()
  }

  const exportPdf = () => {
    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    printWindow.opener = null
    printWindow.document.write(createPrintableDocument(title, markdownToHtml(markdown)))
    printWindow.document.close()
    window.setTimeout(() => {
      printWindow.focus()
      printWindow.print()
    }, 250)
    onClose()
  }

  const options = [
    {
      label: "PDF / Print",
      description: "Best for sharing the document exactly as it looks. Choose Save as PDF in the print window.",
      icon: Printer,
      action: exportPdf,
      recommended: true,
    },
    {
      label: "Markdown",
      description: "Keeps headings, tables, code blocks, and formatting editable.",
      icon: FileCode2,
      action: exportMarkdown,
      recommended: false,
    },
    {
      label: "Plain Text",
      description: "A clean text-only copy that opens in any editor.",
      icon: FileText,
      action: exportPlainText,
      recommended: false,
    },
  ]

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-dialog-title"
        className={`w-full max-w-xl overflow-hidden rounded-xl border shadow-2xl ${
          isLight ? "border-slate-200 bg-white text-slate-950" : "border-white/10 bg-[#0b1018] text-white"
        }`}
      >
        <div className={`flex items-start justify-between gap-4 border-b px-5 py-4 ${isLight ? "border-slate-200" : "border-white/10"}`}>
          <div>
            <h2 id="export-dialog-title" className="text-lg font-semibold">Export document</h2>
            <p className={`mt-1 text-sm ${isLight ? "text-slate-500" : "text-white/45"}`}>
              Choose the format that fits how you want to use it.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close export options"
            className={isLight ? "text-slate-500 hover:bg-slate-100 hover:text-slate-950" : undefined}
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="grid gap-3 p-5">
          {options.map(({ label, description, icon: Icon, action, recommended }, index) => (
            <button
              key={label}
              ref={index === 0 ? firstActionRef : undefined}
              type="button"
              onClick={action}
              className={`group flex w-full items-start gap-4 rounded-lg border p-4 text-left transition ${
                isLight
                  ? "border-slate-200 bg-slate-50/70 hover:border-cyan-300 hover:bg-cyan-50/60"
                  : "border-white/10 bg-white/[0.035] hover:border-cyan-300/30 hover:bg-cyan-300/[0.07]"
              }`}
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-lg border ${
                isLight ? "border-cyan-200 bg-white text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
              }`}>
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">{label}</span>
                  {recommended && (
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      isLight ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
                    }`}>
                      Recommended
                    </span>
                  )}
                </span>
                <span className={`mt-1 block text-xs leading-5 ${isLight ? "text-slate-500" : "text-white/42"}`}>
                  {description}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

function createFilename(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "documentation"
}

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = window.document.createElement("a")
  anchor.href = url
  anchor.download = filename
  window.document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

function createPrintableDocument(title: string, content: string) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <style>
      @page { size: A4; margin: 18mm; }
      * { box-sizing: border-box; }
      body { margin: 0; color: #172033; background: #fff; font: 11pt/1.65 Arial, sans-serif; }
      h1, h2, h3 { color: #07111f; line-height: 1.25; break-after: avoid; }
      h1 { margin: 0 0 18px; font-size: 26pt; }
      h2 { margin: 28px 0 10px; font-size: 18pt; border-bottom: 1px solid #d9e2ec; padding-bottom: 6px; }
      h3 { margin: 22px 0 8px; font-size: 14pt; }
      p { margin: 0 0 12px; }
      ul, ol { margin: 8px 0 14px; padding-left: 24px; }
      li { margin: 4px 0; }
      blockquote { margin: 16px 0; border-left: 4px solid #0891b2; background: #ecfeff; padding: 10px 14px; color: #334155; }
      code { border-radius: 4px; background: #eef2f6; padding: 2px 5px; font: 9.5pt Consolas, monospace; }
      pre { white-space: pre-wrap; overflow-wrap: anywhere; break-inside: avoid; border: 1px solid #d9e2ec; border-radius: 8px; background: #07111f; color: #e6edf5; padding: 14px; }
      pre code { background: transparent; color: inherit; padding: 0; }
      table { width: 100%; margin: 16px 0; border-collapse: collapse; font-size: 9.5pt; }
      th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; vertical-align: top; }
      th { background: #eef6f8; color: #07111f; }
      tr { break-inside: avoid; }
      hr { margin: 24px 0; border: 0; border-top: 1px solid #cbd5e1; }
      a { color: #0e7490; text-decoration: underline; }
    </style>
  </head>
  <body>${content}</body>
</html>`
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}
