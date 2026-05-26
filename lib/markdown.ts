import { cleanMarkdown } from "@/lib/clean-markdown"

export function markdownToHtml(markdown: string) {
  const escaped = escapeHtml(cleanMarkdown(markdown))
  const lines = escaped.split("\n")
  const html: string[] = []
  let listOpen = false
  let orderedOpen = false
  let codeOpen = false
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
      .filter((line) => !/^\|\s*-/.test(line))
      .map((line, rowIndex) => {
        const cells = line
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim())

        const tag = rowIndex === 0 ? "th" : "td"
        return `<tr>${cells.map((cell) => `<${tag}>${formatInline(cell)}</${tag}>`).join("")}</tr>`
      })

    html.push(`<table><tbody>${rows.join("")}</tbody></table>`)
    tableBuffer = []
  }

  for (const line of lines) {
    if (line.startsWith("```")) {
      flushLists()
      flushTable()
      if (codeOpen) {
        html.push("</code></pre>")
        codeOpen = false
      } else {
        html.push('<pre><code class="language-ts">')
        codeOpen = true
      }
      continue
    }

    if (codeOpen) {
      html.push(`${line}\n`)
      continue
    }

    if (/^\|.*\|$/.test(line.trim())) {
      flushLists()
      tableBuffer.push(line.trim())
      continue
    }

    flushTable()

    if (!line.trim()) {
      flushLists()
      html.push("<p></p>")
      continue
    }

    if (line.startsWith("# ")) {
      flushLists()
      html.push(`<h1>${formatInline(line.slice(2))}</h1>`)
      continue
    }

    if (line.startsWith("## ")) {
      flushLists()
      html.push(`<h2>${formatInline(line.slice(3))}</h2>`)
      continue
    }

    if (line.startsWith("### ")) {
      flushLists()
      html.push(`<h3>${formatInline(line.slice(4))}</h3>`)
      continue
    }

    if (/^- /.test(line)) {
      if (!listOpen) {
        flushLists()
        html.push("<ul>")
        listOpen = true
      }
      html.push(`<li>${formatInline(line.slice(2))}</li>`)
      continue
    }

    if (/^\d+\. /.test(line)) {
      if (!orderedOpen) {
        flushLists()
        html.push("<ol>")
        orderedOpen = true
      }
      html.push(`<li>${formatInline(line.replace(/^\d+\. /, ""))}</li>`)
      continue
    }

    flushLists()
    html.push(`<p>${formatInline(line)}</p>`)
  }

  flushLists()
  flushTable()

  if (codeOpen) html.push("</code></pre>")

  return html.join("")
}

export function htmlToMarkdown(html: string) {
  if (typeof window === "undefined") return ""

  const container = document.createElement("div")
  container.innerHTML = html

  const walk = (node: ChildNode): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ""
    if (!(node instanceof HTMLElement)) return ""

    const content = Array.from(node.childNodes).map(walk).join("")

    switch (node.tagName.toLowerCase()) {
      case "h1":
        return `# ${content}\n\n`
      case "h2":
        return `## ${content}\n\n`
      case "h3":
        return `### ${content}\n\n`
      case "li":
        return `- ${content}\n`
      case "ul":
      case "ol":
        return `${content}\n`
      case "pre":
        return `\`\`\`\n${node.textContent ?? ""}\n\`\`\`\n\n`
      case "table":
        return `${Array.from(node.querySelectorAll("tr"))
          .map((row) => `| ${Array.from(row.children).map((cell) => cell.textContent?.trim() ?? "").join(" | ")} |`)
          .join("\n")}\n\n`
      case "p":
        return `${content}\n\n`
      default:
        return content
    }
  }

  return Array.from(container.childNodes).map(walk).join("").trim()
}

function formatInline(value: string) {
  return value
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code>$1</code>")
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}
