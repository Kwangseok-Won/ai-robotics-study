import ky from "ky"
import { array } from "zod/mini"
import type {
  SearchLessonsData,
  SearchLessonsResponse,
} from "./generated/search"
import {
  zSearchLessonsResponse,
  zSearchQuery,
  zSearchSection,
} from "./generated/search/zod.gen"

// Use signals to cover both the initial response and reading its body.
const http = ky.create({
  mode: "same-origin",
  redirect: "error",
  retry: 0,
  timeout: false,
})

// Only the remote results are capped. The static index holds all sections.
const index = array(zSearchSection)

export function parseSections(data: unknown) {
  return index.parse(data)
}

export async function fetchIndex(baseUrl: string) {
  const url = new URL(baseUrl + "lesson-search.json", location.origin)
  const data = await http
    .get(url, { signal: AbortSignal.timeout(15000) })
    .json()
  return parseSections(data)
}

export async function searchLessons(
  query: string,
  signal: AbortSignal
): Promise<SearchLessonsResponse> {
  const request: SearchLessonsData = {
    url: "/api/lesson-search",
    body: zSearchQuery.parse({ q: query }),
  }
  // Older mobile browsers have AbortController but not AbortSignal.any.
  signal.throwIfAborted()
  const controller = new AbortController()
  const cancel = () => controller.abort()
  signal.addEventListener("abort", cancel)
  const timeout = setTimeout(cancel, 5000)
  try {
    const data = await http
      .post(new URL(request.url, location.origin), {
        json: request.body,
        signal: controller.signal,
      })
      .json()
    return zSearchLessonsResponse.parse(data)
  } finally {
    clearTimeout(timeout)
    signal.removeEventListener("abort", cancel)
  }
}
