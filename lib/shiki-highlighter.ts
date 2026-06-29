import { createBundledHighlighter } from "shiki/core"
import { createOnigurumaEngine } from "shiki/engine/oniguruma"
import type { HighlighterGeneric } from "shiki/types"

type SupportedLanguage =
  | "javascript"
  | "typescript"
  | "tsx"
  | "jsx"
  | "python"
  | "java"
  | "csharp"
  | "php"
  | "go"
  | "rust"
  | "groovy"
  | "bash"
  | "sql"
  | "json"
  | "yaml"
  | "html"
  | "css"
  | "scss"
  | "markdown"

type DisplayLanguage = SupportedLanguage | "deluge" | "plaintext"
type SupportedTheme = "dark-plus" | "light-plus"
type ChatHighlighter = HighlighterGeneric<SupportedLanguage, SupportedTheme>

const LANGUAGE_ALIASES: Record<string, DisplayLanguage> = {
  "c#": "csharp",
  cs: "csharp",
  csharp: "csharp",
  deluge: "deluge",
  delugescript: "deluge",
  zoho: "deluge",
  zohodeluge: "deluge",
  groovy: "groovy",
  js: "javascript",
  javascript: "javascript",
  jsx: "jsx",
  ts: "typescript",
  typescript: "typescript",
  tsx: "tsx",
  py: "python",
  python: "python",
  java: "java",
  php: "php",
  go: "go",
  golang: "go",
  rs: "rust",
  rust: "rust",
  bash: "bash",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  sql: "sql",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  html: "html",
  css: "css",
  scss: "scss",
  md: "markdown",
  markdown: "markdown",
}

const createChatHighlighter = createBundledHighlighter<SupportedLanguage, SupportedTheme>({
  engine: () => createOnigurumaEngine(import("shiki/wasm")),
  langs: {
    javascript: () => import("@shikijs/langs/javascript"),
    typescript: () => import("@shikijs/langs/typescript"),
    tsx: () => import("@shikijs/langs/tsx"),
    jsx: () => import("@shikijs/langs/jsx"),
    python: () => import("@shikijs/langs/python"),
    java: () => import("@shikijs/langs/java"),
    csharp: () => import("@shikijs/langs/csharp"),
    php: () => import("@shikijs/langs/php"),
    go: () => import("@shikijs/langs/go"),
    rust: () => import("@shikijs/langs/rust"),
    groovy: () => import("@shikijs/langs/groovy"),
    bash: () => import("@shikijs/langs/bash"),
    sql: () => import("@shikijs/langs/sql"),
    json: () => import("@shikijs/langs/json"),
    yaml: () => import("@shikijs/langs/yaml"),
    html: () => import("@shikijs/langs/html"),
    css: () => import("@shikijs/langs/css"),
    scss: () => import("@shikijs/langs/scss"),
    markdown: () => import("@shikijs/langs/markdown"),
  },
  themes: {
    "dark-plus": () => import("@shikijs/themes/dark-plus"),
    "light-plus": () => import("@shikijs/themes/light-plus"),
  },
})

let highlighterPromise: Promise<ChatHighlighter> | null = null
const htmlCache = new Map<string, string>()
const MAX_CACHE_ENTRIES = 160

export function normalizeCodeLanguage(rawLanguage?: string | null) {
  const language = rawLanguage?.trim().toLowerCase().replace(/^language-/, "")
  if (!language) return "plaintext"
  return LANGUAGE_ALIASES[language] ?? "plaintext"
}

export function getLanguageLabel(language: string) {
  if (language === "plaintext") return "Text"
  if (language === "deluge") return "Deluge"
  if (language === "csharp") return "C#"
  if (language === "tsx") return "TSX"
  if (language === "jsx") return "JSX"
  if (language === "sql") return "SQL"
  if (language === "json") return "JSON"
  if (language === "yaml") return "YAML"
  if (language === "html") return "HTML"
  if (language === "css") return "CSS"
  if (language === "scss") return "SCSS"
  return language.charAt(0).toUpperCase() + language.slice(1)
}

export async function highlightCode(code: string, language: string) {
  const normalizedLanguage = normalizeCodeLanguage(language)
  const highlightLanguage = getHighlightLanguage(normalizedLanguage)
  if (!highlightLanguage) return null

  const cacheKey = `${normalizedLanguage}:${code}`
  const cached = htmlCache.get(cacheKey)
  if (cached) return cached

  const highlighter = await getHighlighter()
  const html = highlighter.codeToHtml(code, {
    lang: highlightLanguage,
    themes: {
      light: "light-plus",
      dark: "dark-plus",
    },
    defaultColor: false,
    tabindex: false,
    rootStyle: false,
    mergeSameStyleTokens: true,
    tokenizeMaxLineLength: 320,
    tokenizeTimeLimit: 300,
  })

  remember(cacheKey, html)
  return html
}

function getHighlighter() {
  highlighterPromise ??= createChatHighlighter({
    langs: Object.keys(LANGUAGE_ALIASES)
      .map((key) => LANGUAGE_ALIASES[key])
      .map(getHighlightLanguage)
      .filter(isSupportedLanguage)
      .filter((value, index, values) => values.indexOf(value) === index),
    themes: ["dark-plus", "light-plus"],
  })

  return highlighterPromise
}

function getHighlightLanguage(language: DisplayLanguage): SupportedLanguage | null {
  if (language === "plaintext") return null
  if (language === "deluge") return "groovy"
  return language
}

function isSupportedLanguage(value: SupportedLanguage | null): value is SupportedLanguage {
  return Boolean(value)
}

function remember(key: string, html: string) {
  if (htmlCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = htmlCache.keys().next().value
    if (firstKey) htmlCache.delete(firstKey)
  }

  htmlCache.set(key, html)
}
