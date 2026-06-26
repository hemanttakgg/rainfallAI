"use client"

import { useCallback, useState } from "react"

export function useCopy(timeout = 1400) {
  const [copied, setCopied] = useState(false)

  const copy = useCallback(
    async (value: string, richHtml?: string) => {
      if (richHtml && navigator.clipboard.write && typeof ClipboardItem !== "undefined") {
        try {
          const item = new ClipboardItem({
            "text/plain": new Blob([value], { type: "text/plain" }),
            "text/html": new Blob([richHtml], { type: "text/html" }),
          })
          await navigator.clipboard.write([item])
        } catch {
          await navigator.clipboard.writeText(value)
        }
      } else {
        await navigator.clipboard.writeText(value)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), timeout)
    },
    [timeout],
  )

  return { copied, copy }
}
