import type { SearchSection } from "./generated/search"
import limits from "./search-limits.json"

export type { SearchSection }

// Keep browser search, status text and the optional OpenSearch service in sync.
export const SEARCH_LIMIT = limits.maxResults
export const MAX_QUERY_LENGTH = limits.maxQueryLength

// Load Ky and the generated validators only on the first search. A new query
// can cancel its POST but should reuse any in-flight static index download.
export function createLessonSearch(baseUrl: string, remote: boolean) {
  let local: Promise<ReturnType<typeof localSearch>> | undefined
  return async (query: string, signal: AbortSignal) => {
    const { fetchIndex, searchLessons } = await import("./search-client")
    signal.throwIfAborted()
    if (remote) {
      try {
        return { items: await searchLessons(query, signal), fallback: false }
      } catch {
        signal.throwIfAborted()
      }
    }
    local ??= fetchIndex(baseUrl)
      .then(localSearch)
      .catch((error) => {
        local = undefined
        throw error
      })
    const search = await local
    signal.throwIfAborted()
    return { items: search(query), fallback: remote }
  }
}

// Build the link here so a search response cannot send a reader off site.
export function lessonUrl(base: string, { slug, anchor }: SearchSection) {
  return (
    base +
    "lessons/" +
    (slug ? slug + "/" : "") +
    (anchor ? "#" + encodeURIComponent(anchor) : "")
  )
}

const fold = (s: string) => s.normalize("NFC").toLowerCase().replace(/\s+/g, "")

export function terms(query: string) {
  return [
    ...new Set(
      query.trim().normalize("NFC").toLowerCase().split(/\s+/).filter(Boolean)
    ),
  ]
}

// Prefer sections that introduce or revisit a phrase over incidental references
// in a long bibliography. Cap repetition so it cannot outrank heading matches.
function phraseScore(text: string, phrase: string) {
  const at = text.indexOf(phrase)
  if (at === -1) return 0
  const repeated = text.includes(phrase, at + phrase.length)
  return 10 + 4 / (1 + at / 100) + (repeated ? 3 : 0)
}

// Prepare once per loaded index. Korean compounds are often typed without
// spaces. Short queries such as A* and 3R must also keep their punctuation.
export function localSearch(sections: SearchSection[]) {
  const records = sections.map((section) => ({
    section,
    title: fold(section.title),
    heading: fold(section.heading),
    text: fold(section.text),
  }))
  return (query: string) => {
    const words = terms(query)
    if (!words.length) return []
    const phrase = fold(query)
    const hits: { section: SearchSection; score: number }[] = []
    for (const { section, title, heading, text } of records) {
      // The title may supply context, but a title match alone should not
      // repeat the entire table of contents.
      if (
        section.anchor &&
        !words.some((w) => heading.includes(w) || text.includes(w))
      )
        continue
      if (
        !words.every(
          (w) => title.includes(w) || heading.includes(w) || text.includes(w)
        )
      )
        continue
      const label = heading || title
      const score =
        (label === phrase
          ? 100
          : label.startsWith(phrase)
            ? 70
            : label.includes(phrase)
              ? 55
              : 0) +
        (!heading && title.includes(phrase) ? 8 : 0) +
        phraseScore(text, phrase) +
        words.reduce(
          (sum, w) => sum + (label.includes(w) ? 8 : title.includes(w) ? 2 : 0),
          0
        )
      hits.push({ section, score })
    }
    return hits
      .sort((a, b) => b.score - a.score)
      .slice(0, SEARCH_LIMIT)
      .map((h) => h.section)
  }
}

// Map a match in space-free text back to its original spelling. No query is
// interpreted as a regular expression or as HTML. Only process visible hits.
export function highlighted(text: string, words: string[], excerpt = false) {
  const source = text.normalize("NFC")
  const compact = fold(source)
  const positions: number[] = []
  for (let i = 0; i < source.length; i++)
    if (!/\s/.test(source[i]!)) positions.push(i)
  let start = 0
  if (excerpt) {
    const offsets = words.map((w) => compact.indexOf(w)).filter((at) => at >= 0)
    const first = compact.indexOf(words.join(""))
    const at = first < 0 ? Math.min(...offsets) : first
    const firstMatch = positions[at] ?? 0
    if (firstMatch > 50) {
      // Keep a short lead-in without cutting the previous word in half.
      const next = source.indexOf(" ", firstMatch - 34)
      start = next >= 0 && next < firstMatch ? next + 1 : firstMatch - 34
    }
  }
  const end = excerpt ? Math.min(source.length, start + 126) : source.length
  const chunks: { text: string; match: boolean }[] = []
  let cursor = start
  if (start) chunks.push({ text: "…", match: false })
  for (let i = 0; i < positions.length && positions[i]! < end; i++) {
    const left = positions[i]!
    if (left < cursor) continue
    const w = words.find((word) => compact.startsWith(word, i))
    if (!w) continue
    const right = positions[i + w.length - 1]! + 1
    if (right > end) break
    if (left > cursor)
      chunks.push({ text: source.slice(cursor, left), match: false })
    chunks.push({ text: source.slice(left, right), match: true })
    cursor = right
  }
  if (cursor < end)
    chunks.push({ text: source.slice(cursor, end), match: false })
  if (end < source.length) chunks.push({ text: "…", match: false })
  return chunks
}
