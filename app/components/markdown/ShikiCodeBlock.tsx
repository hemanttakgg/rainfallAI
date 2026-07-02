"use client"

import { memo, useEffect, useMemo, useState } from "react"
import { Check, Copy } from "lucide-react"
import { getLanguageLabel, highlightCode, normalizeCodeLanguage } from "@/lib/shiki-highlighter"
import { normalizeDelugeCode } from "@/lib/clean-markdown"

interface ShikiCodeBlockProps {
  code: string
  language?: string
}

type HighlightState = {
  key: string
  html: string | null
}

function ShikiCodeBlockComponent({ code, language }: ShikiCodeBlockProps) {
  const normalizedLanguage = useMemo(() => normalizeCodeLanguage(language), [language])
  const languageLabel = useMemo(() => getLanguageLabel(normalizedLanguage), [normalizedLanguage])
  const displayCode = useMemo(
    () => normalizedLanguage === "deluge" ? normalizeDelugeCode(code) : code,
    [code, normalizedLanguage],
  )
  const highlightKey = `${normalizedLanguage}:${displayCode}`
  const [highlighted, setHighlighted] = useState<HighlightState | null>(null)
  const [copied, setCopied] = useState(false)
  const highlightedHtml = highlighted?.key === highlightKey ? highlighted.html : null

  useEffect(() => {
    let active = true

    if (normalizedLanguage === "plaintext" || displayCode.length === 0) return

    highlightCode(displayCode, normalizedLanguage)
      .then((html) => {
        if (active) setHighlighted({ key: highlightKey, html })
      })
      .catch(() => {
        if (active) setHighlighted({ key: highlightKey, html: null })
      })

    return () => {
      active = false
    }
  }, [displayCode, highlightKey, normalizedLanguage])

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(displayCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <figure className="rfi-codeblock">
      <figcaption className="rfi-codehdr">
        <span className="rfi-codelang">{languageLabel}</span>
        <button
          type="button"
          className="rfi-copybtn"
          onClick={copyCode}
          aria-label={copied ? `Copied ${languageLabel} code` : `Copy ${languageLabel} code`}
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </figcaption>

      {highlightedHtml ? (
        <div
          className="rfi-shiki"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      ) : (
        <pre className="rfi-codepre" tabIndex={0}>
          <code className="rfi-codetext">{displayCode}</code>
        </pre>
      )}
    </figure>
  )
}

export const ShikiCodeBlock = memo(ShikiCodeBlockComponent)
