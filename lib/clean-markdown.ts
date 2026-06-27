export function cleanMarkdown(value: string) {
  return normalizeLooseTables(
    normalizeCollapsedTableRows(
      value
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/&nbsp;/gi, " ")
        .replace(/^\s*\\?\*\s+/gm, "- ")
        .replace(/^(#{1,6})\s+`([^`\n]{1,140})`\s*([-:\u2013\u2014])\s*/gm, "$1 $2 $3 "),
    ),
  )
    .replace(/\n{4,}/g, "\n\n\n")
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
  const parsedRows = rows.map(parseCells)
  const header = removeEmptyCells(parsedRows[0] ?? [])
  const width = Math.max(1, header.length)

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

function removeEmptyCells(cells: string[]) {
  return cells.filter((cell) => cell.trim().length > 0)
}

function normalizeTableCells(cells: string[], header: string[]) {
  const cleaned = removeEmptyCells(cells)
    .filter((cell) => !/^:?-{3,}:?$/.test(cell))
    .map((cell) => cleanCellText(cell.replace(/^:?-{3,}:?\s*/, "")))
    .filter(Boolean)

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

  rows.forEach((cells, rowIndex) => {
    const fitted = fitCellsToWidth(normalizeTableCells(cells, header), width, false)
    const title = fitted[0] || `Item ${rowIndex + 1}`
    output.push(`- **${cleanCellText(title)}**`)

    fitted.slice(1).forEach((cell, cellIndex) => {
      if (!cell) return
      output.push(`  - **${cleanCellText(normalizedHeader[cellIndex + 1] || `Detail ${cellIndex + 2}`)}:** ${cleanCellText(cell)}`)
    })
  })

  return output
}

function isComplexTableCell(cell: string) {
  const text = cell.trim()
  if (text.length > 140) return true
  if (/[{}]/.test(text)) return true
  if (/"[^"]*"\s*\|\s*"[^"]*"/.test(text)) return true
  if (/\b(user|assistant|system)\s*\|\s*\b/.test(text)) return true
  return false
}

function isLikelyCellBoundary(value: string, index: number) {
  const before = value[index - 1] ?? ""
  const after = value[index + 1] ?? ""

  return /\s/.test(before) || /\s/.test(after)
}

function isLooseTableRow(line: string) {
  if (!line.startsWith("|")) return false
  if (line.startsWith("||")) return false
  return (line.match(/\|/g) ?? []).length >= 2
}

function isCollapsedTableLine(line: string) {
  const pipeCount = (line.match(/\|/g) ?? []).length

  return pipeCount >= 6 && /\|\s*\|/.test(line)
}
