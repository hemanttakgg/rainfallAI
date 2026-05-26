export type StreamOptions = {
  minDelay?: number
  maxDelay?: number
  signal?: AbortSignal
  onToken: (token: string, index: number, total: number) => void
  onDone?: () => void
}

export async function streamMarkdown(markdown: string, options: StreamOptions) {
  const tokens = tokenize(markdown)
  const minDelay = options.minDelay ?? 12
  const maxDelay = options.maxDelay ?? 42

  for (let index = 0; index < tokens.length; index += 1) {
    if (options.signal?.aborted) return

    options.onToken(tokens[index], index, tokens.length)
    await wait(randomBetween(minDelay, maxDelay))
  }

  options.onDone?.()
}

function tokenize(markdown: string) {
  return markdown.match(/\S+\s*/g) ?? []
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
