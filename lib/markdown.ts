
import { cleanMarkdown } from "@/lib/clean-markdown"

export function markdownToHtml(markdown: string) {
  const escaped = escapeHtml(cleanMarkdown(markdown))
  const lines = escaped.split("\n")

  const html: string[] = []

  let listOpen = false
  let orderedOpen = false
  let codeOpen = false

  let currentLanguage = "plaintext"

  let tableBuffer: string[] = []

  const flushLists = () => {
    if (listOpen) {
      html.push("</ul>")
      listOpen = false
    }

    if (orderedOpen) {
      html.push("</ol>")
      orderedOpen = false
    }
  }

  const flushTable = () => {
    if (tableBuffer.length === 0) return

    const rows = tableBuffer
      .filter((line) => !isTableDivider(line))
      .map((line, rowIndex) => {
        const cells = getTableCells(line)

        const tag = rowIndex === 0 ? "th" : "td"

        return `
          <tr>
            ${cells.map((cell) => `<${tag}>${formatInline(cell)}</${tag}>`).join("")}
          </tr>
        `
      })

    html.push(`
      <table>
        <tbody>
          ${rows.join("")}
        </tbody>
      </table>
    `)

    tableBuffer = []
  }

  for (const line of lines) {
    /* ---------------- CODE BLOCKS ---------------- */

    if (line.startsWith("```")) {
      flushLists()
      flushTable()

      if (codeOpen) {
        html.push("</code></pre>")
        codeOpen = false
      } else {
        const language = line.replace("```", "").trim()

        currentLanguage = language || "plaintext"

        html.push(`
          <pre>
            <code class="language-${currentLanguage}">
        `)

        codeOpen = true
      }

      continue
    }

    if (codeOpen) {
      html.push(`${line}\n`)
      continue
    }

    /* ---------------- TABLES ---------------- */

    if (isTableRow(line.trim())) {
      flushLists()
      tableBuffer.push(line.trim())
      continue
    }

    flushTable()

    /* ---------------- EMPTY ---------------- */

    if (!line.trim()) {
      flushLists()
      html.push("<p></p>")
      continue
    }

    /* ---------------- HORIZONTAL RULE ---------------- */

    if (isHorizontalRule(line.trim())) {
      flushLists()
      html.push("<hr>")
      continue
    }

    /* ---------------- BLOCKQUOTE ---------------- */

    if (line.startsWith("> ")) {
      flushLists()

      html.push(`
        <blockquote>
          ${formatInline(line.slice(2))}
        </blockquote>
      `)

      continue
    }

    /* ---------------- HEADINGS ---------------- */

    const heading = parseMarkdownHeading(line)
    if (heading) {
      flushLists()
      html.push(`<h${heading.level}>${formatInline(heading.text)}</h${heading.level}>`)
      continue
    }

    /* ---------------- UNORDERED LIST ---------------- */

    if (/^- /.test(line)) {
      if (!listOpen) {
        flushLists()

        html.push("<ul>")

        listOpen = true
      }

      html.push(`
        <li>
          ${formatInline(line.slice(2))}
        </li>
      `)

      continue
    }

    /* ---------------- ORDERED LIST ---------------- */

    if (/^\d+\. /.test(line)) {
      if (!orderedOpen) {
        flushLists()

        html.push("<ol>")

        orderedOpen = true
      }

      html.push(`
        <li>
          ${formatInline(line.replace(/^\d+\. /, ""))}
        </li>
      `)

      continue
    }

    /* ---------------- PARAGRAPH ---------------- */

    flushLists()

    html.push(`
      <p>
        ${formatInline(line)}
      </p>
    `)
  }

  flushLists()
  flushTable()

  if (codeOpen) {
    html.push("</code></pre>")
  }

  return html.join("")
}

export function markdownToPortableHtml(markdown: string) {
  const content = markdownToHtml(markdown)
    .replace(
      /<table>/g,
      '<table width="100%" style="width:100%;border-collapse:collapse;table-layout:auto;margin:16px 0;">',
    )
    .replace(
      /<th>/g,
      '<th style="border:1px solid #9ca3af;background:#eaf2f8;color:#111827;padding:8px 10px;text-align:left;vertical-align:top;font-weight:700;white-space:normal;word-break:normal;overflow-wrap:break-word;">',
    )
    .replace(
      /<td>/g,
      '<td style="border:1px solid #9ca3af;color:#1f2937;padding:8px 10px;text-align:left;vertical-align:top;white-space:normal;word-break:normal;overflow-wrap:break-word;">',
    )

  return `<div style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.55;color:#1f2937;">${content}</div>`
}

/* ---------------- HELPERS ---------------- */

function isTableRow(line: string) {
  return line.startsWith("|") && getTableCells(line).length >= 2
}

function isTableDivider(line: string) {
  return /^\|\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line)
}

function isHorizontalRule(line: string) {
  return /^(?:-{3,}|\*{3,}|_{3,})$/.test(line)
}

function getTableCells(line: string) {
  const normalized = line.endsWith("|")
    ? line
    : `${line}|`
  const body = normalized.slice(1, -1)
  const cells: string[] = []
  let current = ""
  let inInlineCode = false

  for (let index = 0; index < body.length; index += 1) {
    const char = body[index]

    if (char === "`") {
      inInlineCode = !inInlineCode
      current += char
      continue
    }

    if (char === "|" && !inInlineCode && isLikelyCellBoundary(body, index)) {
      cells.push(current.trim())
      current = ""
      continue
    }

    current += char
  }

  cells.push(current.trim())

  return cells
}

function isLikelyCellBoundary(value: string, index: number) {
  const before = value[index - 1] ?? ""
  const after = value[index + 1] ?? ""

  return /\s/.test(before) || /\s/.test(after)
}

function parseMarkdownHeading(line: string) {
  const match = /^(#{1,6})\s*(.+)$/.exec(line)
  if (!match) return null

  const marker = match[1]
  const text = match[2].trim()
  if (!text) return null

  return {
    level: Math.min(marker.length, 3),
    text,
  }
}

/* ---------------- HTML TO MARKDOWN ---------------- */

export function htmlToMarkdown(html: string) {
  if (typeof window === "undefined") return ""

  const container = document.createElement("div")

  container.innerHTML = html

  const walk = (node: ChildNode): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent ?? ""
    }

    if (!(node instanceof HTMLElement)) {
      return ""
    }

    const content = Array.from(node.childNodes)
      .map(walk)
      .join("")

    switch (node.tagName.toLowerCase()) {
      case "h1":
        return `# ${content}\n\n`

      case "h2":
        return `## ${content}\n\n`

      case "h3":
        return `### ${content}\n\n`

      case "blockquote":
        return `> ${content}\n\n`

      case "li":
        return `- ${content}\n`

      case "ul":
      case "ol":
        return `${content}\n`

      case "pre": {
        const code = node.querySelector("code")

        const language =
          code?.className.replace("language-", "") || ""

        return `\`\`\`${language}\n${node.textContent ?? ""}\n\`\`\`\n\n`
      }

      case "table":
        return `
${Array.from(node.querySelectorAll("tr"))
  .map(
    (row) =>
      `| ${Array.from(row.children)
        .map((cell) => cell.textContent?.trim() ?? "")
        .join(" | ")} |`
  )
  .join("\n")}

`
      case "hr":
        return `---\n\n`

      case "p":
        return `${content}\n\n`

      default:
        return content
    }
  }

  return Array.from(container.childNodes)
    .map(walk)
    .join("")
    .trim()
}

/* ---------------- INLINE FORMAT ---------------- */

function formatInline(value: string) {
  return value
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/~~(.*?)~~/g, "<del>$1</del>")
    .replace(/`(.*?)`/g, "<code>$1</code>")
}

/* ---------------- ESCAPE ---------------- */

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}
