type CleanMarkdownOptions = {
  closeUnterminatedFence?: boolean
}

export type MarkdownRepairReport = {
  changed: boolean
  repairs: string[]
  rawLength: number
  cleanedLength: number
  rawPreview: string
  cleanedPreview: string
  rawMarkdown?: string
  cleanedMarkdown?: string
}

export function cleanMarkdown(value: string, options: CleanMarkdownOptions = {}) {
  const cleaned = transformOutsideCodeFences(value, (segment) =>
    normalizeRemainingBrokenBoldRows(
      normalizeBrokenBoldListRows(
        normalizeLooseTables(
          normalizeCollapsedTableRows(
            segment
              .replace(/<br\s*\/?>/gi, "\n")
              .replace(/&nbsp;/gi, " ")
              .replace(/^\s*\*{3,}([^*\n].*)$/gm, "- $1")
              .replace(/^\s*\\?\*\s+/gm, "- ")
              .replace(/^(#{1,6})\s+`([^`\n]{1,140})`\s*([-:\u2013\u2014])\s*/gm, "$1 $2 $3 "),
          ),
        ),
      ),
    ),
  )
    .replace(/\n{4,}/g, "\n\n\n")

  return options.closeUnterminatedFence ? closeUnterminatedCodeFence(cleaned) : cleaned
}

export function prepareMarkdownForRender(value: string, options: CleanMarkdownOptions = {}) {
  return normalizeDelugeCodeFences(cleanMarkdown(repairInlineDelugeCodeRuns(value), {
    closeUnterminatedFence: options.closeUnterminatedFence ?? true,
  }))
}

export function normalizeDelugeCode(value: string) {
  return value.split("\n").map(normalizeDelugeCodeLine).join("\n")
}

export function normalizePossibleDelugeInlineCode(value: string) {
  if (!looksLikeDelugeCodeLine(value) && !/[\u2260\u2264\u2265\uff1d\uff1c\uff1e\u201c\u201d\u2018\u2019]/.test(value)) {
    return value
  }

  return normalizeDelugeCodeLine(value)
}

export function analyzeMarkdownRepair(rawMarkdown: string): MarkdownRepairReport {
  const cleanedMarkdown = cleanMarkdown(rawMarkdown)
  const changed = cleanedMarkdown !== rawMarkdown
  const repairs = detectRepairReasons(rawMarkdown, cleanedMarkdown)

  return {
    changed,
    repairs,
    rawLength: rawMarkdown.length,
    cleanedLength: cleanedMarkdown.length,
    rawPreview: previewMarkdown(rawMarkdown),
    cleanedPreview: previewMarkdown(cleanedMarkdown),
    rawMarkdown,
    cleanedMarkdown: changed ? cleanedMarkdown : undefined,
  }
}

function transformOutsideCodeFences(value: string, transform: (segment: string) => string) {
  const lines = value.split("\n")
  const output: string[] = []
  let pending: string[] = []
  let inFence = false
  let fenceMarker: "`" | "~" | null = null

  const flushPending = () => {
    if (pending.length === 0) return

    output.push(inFence ? pending.join("\n") : transform(pending.join("\n")))
    pending = []
  }

  for (const line of lines) {
    const fence = getFenceMarker(line)

    if (fence && (!inFence || fence === fenceMarker)) {
      flushPending()
      output.push(line)
      inFence = !inFence
      fenceMarker = inFence ? fence : null
      continue
    }

    pending.push(line)
  }

  flushPending()

  return output.join("\n")
}

function closeUnterminatedCodeFence(value: string) {
  const lines = value.split("\n")
  let inFence = false
  let fenceMarker: "`" | "~" | null = null
  let fenceText = "```"

  for (const line of lines) {
    const marker = getFenceMarker(line)
    if (!marker || (inFence && marker !== fenceMarker)) continue

    inFence = !inFence
    fenceMarker = inFence ? marker : null
    fenceText = marker === "~" ? "~~~" : "```"
  }

  return inFence ? `${value}\n${fenceText}` : value
}

function normalizeDelugeCodeFences(value: string) {
  const lines = value.split("\n")
  const output: string[] = []
  let inFence = false
  let fenceMarker: "`" | "~" | null = null
  let inDelugeFence = false

  for (const line of lines) {
    const marker = getFenceMarker(line)

    if (marker && (!inFence || marker === fenceMarker)) {
      output.push(line)
      inFence = !inFence
      fenceMarker = inFence ? marker : null
      inDelugeFence = inFence && isDelugeFence(line)
      continue
    }

    output.push(inFence && inDelugeFence ? normalizeDelugeCodeLine(line) : line)
  }

  return output.join("\n")
}

function repairInlineDelugeCodeRuns(value: string) {
  const lines = value.split("\n")
  const output: string[] = []
  const run: Array<{ raw: string; code: string }> = []
  let inFence = false
  let fenceMarker: "`" | "~" | null = null

  const flushRun = () => {
    if (run.length >= 3) {
      output.push("```deluge", ...run.map((item) => item.code), "```")
    } else {
      output.push(...run.map((item) => item.raw))
    }
    run.length = 0
  }

  for (const line of lines) {
    const marker = getFenceMarker(line)

    if (marker && (!inFence || marker === fenceMarker)) {
      flushRun()
      output.push(line)
      inFence = !inFence
      fenceMarker = inFence ? marker : null
      continue
    }

    if (inFence) {
      output.push(line)
      continue
    }

    const inlineCode = readFullLineInlineCode(line)
    if (inlineCode !== null && (run.length > 0 || looksLikeDelugeCodeLine(inlineCode))) {
      run.push({ raw: line, code: inlineCode })
      continue
    }

    flushRun()
    output.push(line)
  }

  flushRun()
  return output.join("\n")
}

function readFullLineInlineCode(line: string) {
  const match = line.match(/^\s*`([^`]+)`\s*$/)
  return match ? match[1] : null
}

function looksLikeDelugeCodeLine(line: string) {
  return /\b(zoho\.crm|input\.|Map\(|List\(|if\(|for each|invokeurl|return|else)\b|[;{}]/.test(line)
}

function isDelugeFence(line: string) {
  const match = line.match(/^\s*(?:`{3,}|~{3,})\s*([^\s`]*)/i)
  const language = match?.[1]?.trim().toLowerCase().replace(/[^a-z]/g, "")
  return language === "deluge" || language === "delugescript" || language === "zoho" || language === "zohodeluge"
}

function normalizeDelugeCodeLine(line: string) {
  return line
    .replace(/\u2260/g, "!=")
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/\uff1d/g, "=")
    .replace(/\uff1c/g, "<")
    .replace(/\uff1e/g, ">")
    .replace(/[\u201c\u201d]/g, "\"")
    .replace(/[\u2018\u2019]/g, "'")
}

function getFenceMarker(line: string): "`" | "~" | null {
  const match = line.match(/^\s*(`{3,}|~{3,})/)
  if (!match) return null

  return match[1][0] as "`" | "~"
}

function detectRepairReasons(rawMarkdown: string, cleanedMarkdown: string) {
  const repairs = new Set<string>()

  if (/<br\s*\/?>/i.test(rawMarkdown)) repairs.add("converted html line breaks")
  if (/&nbsp;/i.test(rawMarkdown)) repairs.add("normalized non-breaking spaces")
  if (/^\s*\\?\*\s+/m.test(rawMarkdown)) repairs.add("converted stray star bullets")
  if (/^\s*\*{3,}([^*\n].*)$/m.test(rawMarkdown)) repairs.add("repaired malformed bold/list rows")
  if (hasCollapsedTableRows(rawMarkdown)) repairs.add("split collapsed table rows")
  if (hasLooseTableRows(rawMarkdown)) repairs.add("repaired loose markdown tables")
  if (cleanedMarkdown !== rawMarkdown && hasMarkdownTable(rawMarkdown)) repairs.add("normalized markdown table formatting")
  if (hasUnterminatedCodeFence(cleanedMarkdown)) repairs.add("render-closed unfinished code fence")
  if (cleanedMarkdown !== rawMarkdown && repairs.size === 0) repairs.add("normalized markdown spacing")

  return [...repairs]
}

function hasUnterminatedCodeFence(value: string) {
  return closeUnterminatedCodeFence(value) !== value
}

function hasLooseTableRows(value: string) {
  return value
    .split("\n")
    .some((line) => {
      const trimmed = line.trim()
      return isLooseTableRow(trimmed) && !trimmed.endsWith("|")
    })
}

function hasCollapsedTableRows(value: string) {
  return value
    .split("\n")
    .some((line) => isCollapsedTableLine(line))
}

function hasMarkdownTable(value: string) {
  const lines = value.split("\n")

  return lines.some((line, index) =>
    isLooseTableRow(line.trim()) && index + 1 < lines.length && isDividerCells(parseCells(lines[index + 1])),
  )
}

function previewMarkdown(value: string) {
  const compact = value.replace(/\s+/g, " ").trim()
  if (compact.length <= 280) return compact

  return `${compact.slice(0, 180)} ... ${compact.slice(-80)}`
}

function normalizeRemainingBrokenBoldRows(value: string) {
  return value
    .split("\n")
    .map((line) => {
      const match = line.match(/^(\s*)(\*{2,})\s*(.+)$/)
      if (!match) return line

      const marker = match[2]
      const body = match[3]

      if (marker.length === 2 && hasClosingStrongMarker(body)) return line

      const split = splitJammedTitleAndDetail(body)
      if (split) return `${match[1]}- **${split[0]}:** ${split[1]}`

      if (marker.length === 2) return line

      return `${match[1]}- ${cleanCellText(body)}`
    })
    .join("\n")
}

function hasClosingStrongMarker(value: string) {
  return /(?:^|[^\\])\*\*\s*$/.test(value)
}

function normalizeBrokenBoldListRows(value: string) {
  return value
    .split("\n")
    .map((line) => {
      const match = line.match(/^(\s*-\s+)(.+)$/)
      if (!match) return line

      const split = splitJammedTitleAndDetail(match[2])
      if (!split) return line

      return `${match[1]}**${split[0]}:** ${split[1]}`
    })
    .join("\n")
}

function normalizeCollapsedTableRows(value: string) {
  const lines = value.split("\n")
  let inFence = false

  return lines
    .map((line) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence
        return line
      }

      if (inFence || !isCollapsedTableLine(line)) return line

      return line.replace(/\s*\|\s*\|\s*/g, " |\n| ")
    })
    .join("\n")
}

function normalizeLooseTables(value: string) {
  const lines = value.split("\n")
  const normalized: string[] = []
  let table: string[] = []

  const flushTable = () => {
    if (table.length === 0) return
    normalized.push(...repairTable(table))
    table = []
  }

  for (const line of lines) {
    // console.log("Processing line:", line)
    const trimmed = line.trim()

    if (isLooseTableRow(trimmed)) {
      const repaired = trimmed.endsWith("|") ? trimmed : `${trimmed} |`
      table.push(repaired)
      continue
    }

    if (!trimmed && table.length > 0) {
      if (table.length <= 2 && isDividerCells(parseCells(table[table.length - 1]))) {
        continue
      }

      flushTable()
      normalized.push(line)
      continue
    }

    flushTable()
    normalized.push(line)
  }

  flushTable()

  return normalized.join("\n")
}

function repairTable(rows: string[]) {
  const parsedRows = rows
    .map(parseCells)
    .filter((cells) => removeEmptyCells(cells).length > 0)
  const header = removeEmptyCells(parsedRows[0] ?? [])
  const width = Math.max(1, header.length)
  const contentRows = parsedRows.filter((cells, index) => index > 0 && !isDividerCells(cells))

  if (parsedRows.length === 1 && header.length > 1) {
    return []
  }

  if (contentRows.length === 0 && header.length > 1) {
    return []
  }

  if (shouldDemoteTable(parsedRows, header)) {
    return demoteTableToBullets(parsedRows, header, width)
  }

  return parsedRows.map((cells, index) => {
    if (isDividerCells(cells)) return buildDivider(width)

    const fitted = fitCellsToWidth(normalizeTableCells(cells, header), width, index === 0)
    return `| ${fitted.join(" | ")} |`
  })
}

function parseCells(line: string) {
  const normalized = line.trim().endsWith("|") ? line.trim() : `${line.trim()} |`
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

    if (char === "|" && !inInlineCode && body[index - 1] !== "\\") {
      cells.push(current.trim())
      current = ""
      continue
    }

    current += char
  }

  cells.push(current.trim())

  return cells
}

function removeEmptyCells(cells: string[]) {
  return cells.filter((cell) => cell.trim().length > 0)
}

function normalizeTableCells(cells: string[], header: string[]) {
  const cleaned = removeEmptyCells(cells)
    .filter((cell) => !/^:?-{3,}:?$/.test(cell))
    .map((cell) => cleanCellText(cell.replace(/^:?-{3,}:?\s*/, "")))
    .filter(Boolean)

  if (cleaned.length === 1) {
    const split = splitJammedTitleAndDetail(cleaned[0])
    if (split) return split
  }

  if (cleaned.length === 1 && isFieldTable(header)) {
    const split = splitKnownTypeFromText(cleaned[0])
    if (split) return split
  }

  return cleaned
}

function fitCellsToWidth(cells: string[], width: number, isHeader: boolean) {
  if (cells.length === width) return cells
  if (cells.length < width) return [...cells, ...Array.from({ length: width - cells.length }, () => "")]

  if (width === 2) {
    return [cells[0], joinCellText(cells.slice(1))]
  }

  if (width === 3) {
    const mergedType = mergeKnownType(cells[1], cells[2])
    if (!isHeader && mergedType) {
      return [cells[0], mergedType, joinCellText(cells.slice(3))]
    }

    return [cells[0], cells[1], joinCellText(cells.slice(2))]
  }

  if (width === 4) {
    return [cells[0], cells[1], joinCellText(cells.slice(2, -1)), cells[cells.length - 1]]
  }

  return [...cells.slice(0, width - 1), joinCellText(cells.slice(width - 1))]
}

function mergeKnownType(left = "", right = "") {
  const combined = cleanCellText(joinCellText([left, right])).toLowerCase()
  const knownTypes = new Set([
    "web tab",
    "single line",
    "multi line",
    "pick list",
    "multi select",
    "date time",
  ])

  return knownTypes.has(combined) ? joinCellText([left, right]) : null
}

function joinCellText(cells: string[]) {
  return cleanCellText(
    cells
    .map((cell) => cell.trim())
    .filter(Boolean)
    .join(" "),
  )
}

function cleanCellText(value: string) {
  return value
    .replace(/\s+([,.;:)])/g, "$1")
    .replace(/([([])\s+/g, "$1")
    .replace(/\s*\/\s*/g, "/")
    .replace(/\*\s+/g, "*")
    .replace(/\s+\*/g, "*")
    .replace(/\s+([*-])\s+/g, "$1")
    .replace(/\s{2,}/g, " ")
    .replace(/\bStr\s+atus\b/g, "Stratus")
    .replace(/\bZo\s+ho\b/g, "Zoho")
    .replace(/\bRing\s+Central\b/g, "RingCentral")
    .replace(/\bEdit\s+Slug\b/g, "EditSlug")
    .trim()
}

function isFieldTable(header: string[]) {
  const labels = header.map((cell) => cell.toLowerCase())
  return labels.includes("field") && labels.includes("type")
}

function splitKnownTypeFromText(value: string) {
  const types = [
    "Multi Select",
    "Single Line",
    "Multi Line",
    "Date Time",
    "Picklist",
    "URL",
    "Number",
    "Currency",
    "Boolean",
    "Lookup",
  ]

  for (const type of types) {
    const compactIndex = value.toLowerCase().indexOf(type.replace(/\s+/g, "").toLowerCase())
    if (compactIndex > 0) {
      const field = value.slice(0, compactIndex).trim()
      const rest = value.slice(compactIndex + type.replace(/\s+/g, "").length).trim()
      return [field, type, rest]
    }

    const spacedIndex = value.toLowerCase().indexOf(type.toLowerCase())
    if (spacedIndex > 0) {
      const field = value.slice(0, spacedIndex).trim()
      const rest = value.slice(spacedIndex + type.length).trim()
      return [field, type, rest]
    }
  }

  return null
}

function isDividerCells(cells: string[]) {
  const meaningfulCells = removeEmptyCells(cells)
  return meaningfulCells.length > 0 && meaningfulCells.every((cell) => /^:?-{3,}:?$/.test(cell))
}

function buildDivider(width: number) {
  return `| ${Array.from({ length: width }, () => "---").join(" | ")} |`
}

function shouldDemoteTable(parsedRows: string[][], header: string[]) {
  const width = header.length
  if (width === 0) return false
  if (width > 4) return true

  const headerText = header.join(" ").toLowerCase()
  if (/\b(json|response body|payload|example response|error response)\b/.test(headerText)) {
    return true
  }

  return parsedRows.some((cells) => {
    if (isDividerCells(cells)) return false

    const cleanedCells = removeEmptyCells(cells)
    return cleanedCells.length > width + 1 || cleanedCells.some(isComplexTableCell)
  })
}

function demoteTableToBullets(parsedRows: string[][], header: string[], width: number) {
  const rows = parsedRows
    .filter((cells) => !isDividerCells(cells))
    .slice(1)

  if (rows.length === 0) {
    return [joinCellText(header)]
  }

  const normalizedHeader = header.map((cell, index) => cell || `Detail ${index + 1}`)
  const output: string[] = []

  rows.forEach((cells) => {
    const normalizedCells = normalizeTableCells(cells, header)
    if (normalizedCells.length === 0) return

    const fitted = fitCellsToWidth(normalizedCells, width, false)
    const title = cleanCellText(fitted[0] || "")
    if (!title) return

    output.push(`- **${cleanCellText(title)}**`)

    fitted.slice(1).forEach((cell, cellIndex) => {
      if (!cell) return
      output.push(`  - **${cleanCellText(normalizedHeader[cellIndex + 1] || `Detail ${cellIndex + 2}`)}:** ${cleanCellText(cell)}`)
    })
  })

  return output
}

function splitJammedTitleAndDetail(value: string) {
  const cleaned = cleanCellText(value.replace(/^\*+/, ""))
  const match = cleaned.match(/^(.{3,56}[a-z)])([A-Z][a-z].*)$/)

  if (!match) return null

  const title = cleanCellText(match[1])
  const detail = cleanCellText(match[2])
  if (!title || !detail || title.split(/\s+/).length > 5 || detail.length < 12) return null

  return [title, detail]
}

function isComplexTableCell(cell: string) {
  const text = cell.trim()
  if (text.length > 140) return true
  if (/[{}]/.test(text)) return true
  if (/"[^"]*"\s*\|\s*"[^"]*"/.test(text)) return true
  if (/\b(user|assistant|system)\s*\|\s*\b/.test(text)) return true
  return false
}

function isLooseTableRow(line: string) {
  if (!line.startsWith("|")) return false
  if (line.startsWith("||")) return false
  return (line.match(/\|/g) ?? []).length >= 2
}

function isCollapsedTableLine(line: string) {
  const pipeCount = (line.match(/\|/g) ?? []).length

  return pipeCount >= 6 && /\|\s+\|(?=\s*[^|\s])/.test(line)
}
