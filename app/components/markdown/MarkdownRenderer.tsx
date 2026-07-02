"use client"

import { memo, useMemo } from "react"
import type { ComponentProps } from "react"
import ReactMarkdown from "react-markdown"
import type { Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { ShikiCodeBlock } from "@/app/components/markdown/ShikiCodeBlock"
import { normalizePossibleDelugeInlineCode, prepareMarkdownForRender } from "@/lib/clean-markdown"

interface MarkdownRendererProps {
  content: string
  className?: string
}

type CodeProps = ComponentProps<"code"> & {
  inline?: boolean
  node?: unknown
}

const remarkPlugins = [remarkGfm]

const markdownComponents: Components = {
  a({ href, children, ...props }) {
    return (
      <a
        {...props}
        href={href}
        target={isExternalHref(href) ? "_blank" : undefined}
        rel={isExternalHref(href) ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    )
  },
  blockquote({ children }) {
    return <blockquote className="rfi-blockquote">{children}</blockquote>
  },
  code({ inline, className, children, ...props }: CodeProps) {
    const code = String(children).replace(/\n$/, "")
    const language = getFenceLanguage(className)

    if (inline || !language) {
      return (
        <code className="rfi-icode" {...props}>
          {normalizePossibleDelugeInlineCode(code)}
        </code>
      )
    }

    return <ShikiCodeBlock code={code} language={language} />
  },
  table({ children }) {
    return (
      <div className="rfi-tablewrap">
        <table>{children}</table>
      </div>
    )
  },
  pre({ children }) {
    return <>{children}</>
  },
}

function MarkdownRendererComponent({ content, className }: MarkdownRendererProps) {
  const displayContent = useMemo(
    () => prepareMarkdownForRender(content, { closeUnterminatedFence: true }),
    [content],
  )

  return (
    <div className={className ? `rfi-prose ${className}` : "rfi-prose"}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        skipHtml
        components={markdownComponents}
      >
        {displayContent}
      </ReactMarkdown>
    </div>
  )
}

function getFenceLanguage(className?: string) {
  return className?.match(/language-([^\s]+)/)?.[1]
}

function isExternalHref(href?: string) {
  return Boolean(href && /^(https?:)?\/\//i.test(href))
}

export const MarkdownRenderer = memo(MarkdownRendererComponent)
export type { MarkdownRendererProps }
