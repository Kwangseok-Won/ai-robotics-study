import { afterEach, beforeEach, expect, it, vi } from "vitest"
import {
  createLessonSearch,
  MAX_QUERY_LENGTH,
  SEARCH_LIMIT,
} from "../src/search"
import {
  zSearchLessonsResponse,
  zSearchQuery,
} from "../src/generated/search/zod.gen"

const origin = "https://lessons.example"
const base = "/study/docusaurus/"
const section = {
  slug: "slam",
  title: "SLAM",
  text: "칼만 필터",
  heading: "",
  anchor: "",
}
const request = vi.fn<(input: Request) => Promise<Response>>()

beforeEach(() => {
  vi.stubGlobal("location", { origin })
  vi.stubGlobal("fetch", request.mockReset())
})
afterEach(() => {
  vi.unstubAllGlobals()
})

it("keeps the UI limits in sync with FastAPI", () => {
  const q = "a".repeat(MAX_QUERY_LENGTH)
  expect(zSearchQuery.safeParse({ q }).success).toBe(true)
  expect(zSearchQuery.safeParse({ q: q + "a" }).success).toBe(false)
  const results = Array(SEARCH_LIMIT).fill(section)
  expect(zSearchLessonsResponse.safeParse(results).success).toBe(true)
  expect(zSearchLessonsResponse.safeParse([...results, section]).success).toBe(
    false
  )
})

it("never sends the query in static mode and shares the in-flight index", async () => {
  request.mockResolvedValueOnce(Response.json([section]))
  const lookup = createLessonSearch(base, false)
  const { signal } = new AbortController()
  const results = await Promise.all([
    lookup("SLAM", signal),
    lookup("칼만", signal),
  ])
  for (const result of results)
    expect(result).toEqual({ items: [section], fallback: false })
  expect(request).toHaveBeenCalledTimes(1)
  expect(request.mock.calls[0]![0]).toMatchObject({
    url: origin + base + "lesson-search.json",
    method: "GET",
    body: null,
    redirect: "error",
    mode: "same-origin",
  })
})

it("sends only the query to the same-origin API without following redirects", async () => {
  request.mockImplementationOnce(async (input) => {
    expect(input).toMatchObject({
      url: origin + "/api/lesson-search",
      method: "POST",
      mode: "same-origin",
      redirect: "error",
    })
    expect(input.headers.get("content-type")).toBe("application/json")
    expect(await input.json()).toEqual({ q: "칼만" })
    return Response.json([section])
  })
  const lookup = createLessonSearch(base, true)
  expect(await lookup("칼만", new AbortController().signal)).toEqual({
    items: [section],
    fallback: false,
  })
  expect(request).toHaveBeenCalledTimes(1)
})

it("falls back on an RFC 9457 error or malformed response without retrying the POST", async () => {
  request
    .mockResolvedValueOnce(
      Response.json(
        { type: "about:blank", title: "Service Unavailable", status: 503 },
        { status: 503, headers: { "Content-Type": "application/problem+json" } }
      )
    )
    .mockResolvedValueOnce(Response.json([section]))
    .mockResolvedValueOnce(Response.json([{ ...section, slug: "../" }]))
  const lookup = createLessonSearch(base, true)
  for (const q of ["SLAM", "칼만"]) {
    expect(await lookup(q, new AbortController().signal)).toEqual({
      items: [section],
      fallback: true,
    })
  }
  expect(request.mock.calls.map(([r]) => r.method)).toEqual([
    "POST",
    "GET",
    "POST",
  ])
})

it("does not download the index after a superseded query is aborted", async () => {
  const controller = new AbortController()
  request.mockImplementationOnce(async (input) => {
    controller.abort()
    input.signal.throwIfAborted()
    return Response.json([])
  })
  const lookup = createLessonSearch(base, true)
  await expect(lookup("SLAM", controller.signal)).rejects.toMatchObject({
    name: "AbortError",
  })
  expect(request).toHaveBeenCalledTimes(1)
})

it("forgets a failed index download so the reader can retry", async () => {
  request
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json([section]))
  const lookup = createLessonSearch(base, false)
  const { signal } = new AbortController()
  await expect(lookup("SLAM", signal)).rejects.toThrow()
  expect(await lookup("SLAM", signal)).toEqual({
    items: [section],
    fallback: false,
  })
  expect(request).toHaveBeenCalledTimes(2)
})
