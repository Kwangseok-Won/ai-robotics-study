"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import {
  SEARCH_LIMIT,
  MAX_QUERY_LENGTH,
  highlighted,
  lessonUrl,
  localSearch,
  parseSections,
  terms,
  type SearchSection,
} from "./search"

type Result = {
  query: string
  items: SearchSection[]
  fallback?: boolean
  failed?: boolean
}

async function read(url: string, options: RequestInit) {
  const response = await fetch(url, {
    mode: "same-origin",
    redirect: "error",
    ...options,
  })
  if (!response.ok) throw new Error("Search unavailable")
  return parseSections(await response.json())
}

// Static builds never send a search term to the host. Keep a single in-flight
// index request even when the reader continues typing on a slow connection.
function useResults(baseUrl: string, remote: boolean, query: string) {
  const local = useRef<Promise<ReturnType<typeof localSearch>> | null>(null)
  const [result, setResult] = useState<Result>()
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    if (!query) return
    const controller = new AbortController()
    const { signal } = controller
    async function lookup() {
      if (remote) {
        const timeout = AbortSignal.timeout(5000)
        try {
          const items = await read("/api/lesson-search", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ q: query }),
            signal: AbortSignal.any([signal, timeout]),
          })
          if (!signal.aborted)
            setResult({ query, items: items.slice(0, SEARCH_LIMIT) })
          return
        } catch {
          if (signal.aborted) return
        }
      }
      try {
        local.current ??= read(baseUrl + "lesson-search.json", {
          signal: AbortSignal.timeout(15000),
        }).then(localSearch)
        const search = await local.current
        if (!signal.aborted)
          setResult({ query, items: search(query), fallback: remote })
      } catch {
        local.current = null
        if (!signal.aborted) setResult({ query, items: [], failed: true })
      }
    }
    const timer = window.setTimeout(lookup, remote ? 220 : 40)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [baseUrl, remote, query, retry])
  return {
    result: result?.query === query ? result : undefined,
    retry: () => {
      setResult(undefined)
      setRetry((n) => n + 1)
    },
  }
}

function Magnifier() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="M16 16l5 5" />
    </svg>
  )
}

export function LessonSearch({
  baseUrl,
  remote = false,
}: {
  baseUrl: string
  remote?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  const [value, setValue] = useState("")
  const [composing, setComposing] = useState(false)
  const [active, setActive] = useState(0)
  const query = composing ? "" : value.trim()
  const { result, retry } = useResults(baseUrl, remote, query)
  const words = terms(query)
  const items = result?.items ?? []

  function open() {
    dialog.current?.showModal()
    input.current?.focus()
  }
  useEffect(() => {
    function shortcut(e: globalThis.KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        !e.isComposing &&
        e.key.toLowerCase() === "k" &&
        !e.defaultPrevented
      ) {
        e.preventDefault()
        open()
      }
    }
    document.addEventListener("keydown", shortcut)
    return () => document.removeEventListener("keydown", shortcut)
  }, [])

  function change(next: string) {
    setValue(next)
    setActive(0)
    if (list.current) list.current.scrollTop = 0
  }

  function navigate(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return
    // Search inputs otherwise consume Escape to clear the text.
    if (e.key === "Escape") {
      e.preventDefault()
      dialog.current?.close()
      return
    }
    if (!items.length) return
    if (e.key === "Enter") {
      e.preventDefault()
      list.current?.querySelectorAll("a")[active]?.click()
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const next =
        (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
        items.length
      setActive(next)
      list.current
        ?.querySelectorAll("a")
        [next]?.scrollIntoView({ block: "nearest" })
    }
  }

  function show(text: string, excerpt = false) {
    return highlighted(text, words, excerpt).map((part, i) =>
      part.match ? <mark key={i}>{part.text}</mark> : part.text
    )
  }

  return (
    <>
      <button
        type="button"
        aria-label="수업 검색"
        title="수업 검색 (Ctrl+K 또는 ⌘K)"
        className="trigger"
        aria-haspopup="dialog"
        onClick={open}
      >
        <Magnifier />
        <span>수업 검색</span>
        <kbd>Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="수업 검색"
        data-lesson-search=""
        onClose={() => {
          change("")
          setComposing(false)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div className="panel">
          <div className="bar">
            <Magnifier />
            <input
              ref={input}
              type="search"
              role="combobox"
              aria-label="검색어"
              aria-autocomplete="list"
              aria-controls={id}
              aria-expanded={items.length > 0}
              aria-activedescendant={
                items[active] ? id + "-" + active : undefined
              }
              placeholder="수업 제목과 본문 검색"
              autoComplete="off"
              maxLength={MAX_QUERY_LENGTH}
              spellCheck={false}
              value={value}
              onChange={(e) => change(e.currentTarget.value)}
              onKeyDown={navigate}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={(e) => {
                setComposing(false)
                change(e.currentTarget.value)
              }}
            />
            <button
              type="button"
              className="close"
              onClick={() => dialog.current?.close()}
            >
              닫기
            </button>
          </div>
          <div className="meta" role="status">
            {!query
              ? "추천 검색어"
              : !result
                ? "검색 중입니다…"
                : result.failed
                  ? "검색 자료를 불러오지 못했습니다."
                  : (result.fallback
                      ? "서버 연결이 어려워 이 기기에서 검색했습니다. "
                      : "") +
                    (!items.length
                      ? "일치하는 내용이 없습니다. 다른 검색어를 입력하세요."
                      : items.length === SEARCH_LIMIT
                        ? "관련도순 상위 " + items.length + "개"
                        : "검색 결과 " + items.length + "개")}
          </div>
          {!query && (
            <div className="suggestions">
              {["칼만 필터", "RRRP", "SLAM", "비유클리드"].map((word) => (
                <button
                  type="button"
                  key={word}
                  onClick={() => {
                    change(word)
                    input.current?.focus()
                  }}
                >
                  {word}
                </button>
              ))}
            </div>
          )}
          {result?.failed && (
            <div className="suggestions">
              <button
                type="button"
                onClick={() => {
                  retry()
                  input.current?.focus()
                }}
              >
                다시 시도
              </button>
            </div>
          )}
          <div
            id={id}
            role="listbox"
            aria-label="검색 결과"
            ref={list}
            hidden={!items.length}
            className="results"
          >
            {items.map((entry, i) => (
              <a
                key={entry.slug + "#" + entry.anchor}
                href={lessonUrl(baseUrl, entry)}
                role="option"
                aria-selected={i === active}
                id={id + "-" + i}
                tabIndex={-1}
                onClick={() => dialog.current?.close()}
              >
                {entry.heading && <small>{show(entry.title)}</small>}
                <strong>{show(entry.heading || entry.title)}</strong>
                <span>{show(entry.text, true)}</span>
              </a>
            ))}
          </div>
          <div className="tips">
            <span>↑ ↓ 이동</span>
            <span>Enter 열기</span>
            <span>Esc 닫기</span>
          </div>
        </div>
      </dialog>
      <style jsx>{`
        button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid transparent;
          border-radius: 0.55rem;
          cursor: pointer;
          background: transparent;
          font: inherit;
          font-size: 0.9rem;
          font-weight: 500;
          padding: 0.45rem 0.7rem;
          color: inherit;
          white-space: nowrap;
        }
        button:hover,
        button:focus-visible {
          background: color-mix(in srgb, currentColor 8%, transparent);
        }
        .trigger {
          display: flex;
          height: 2.4rem;
          min-width: 2.4rem;
          gap: 0.55rem;
          border-color: color-mix(in srgb, currentColor 22%, transparent);
        }
        kbd {
          padding: 0.05rem 0.28rem;
          border: 1px solid color-mix(in srgb, currentColor 23%, transparent);
          border-radius: 0.3rem;
          background: transparent;
          color: inherit;
          box-shadow: none;
          font: inherit;
          font-size: 0.75rem;
          margin-left: 1.5rem;
        }
        :global(html:has(dialog[data-lesson-search][open])) {
          overflow: hidden;
        }
        dialog {
          --search-accent: var(--ifm-color-primary, #1d4ed8);
          --line: color-mix(in srgb, currentColor 16%, transparent);
          --hint: var(--ifm-color-content-secondary, var(--muted-foreground));
          width: min(39rem, calc(100vw - 1.5rem));
          max-width: none;
          color: var(--ifm-font-color-base, var(--foreground));
          background: var(--ifm-background-color, var(--background));
          padding: 0;
          margin: min(10dvh, 6rem) auto auto;
          border: 1px solid var(--line);
          border-radius: 1rem;
          box-shadow: 0 16px 60px #02061742;
          text-align: left;
          white-space: normal;
          overflow: hidden;
          line-height: 1.5;
          font-size: 1rem;
        }
        :global(.dark) dialog {
          --search-accent: #93c5fd;
        }
        dialog::backdrop {
          background: rgba(10, 20, 38, 0.48);
        }
        .panel {
          display: flex;
          flex-direction: column;
          max-height: min(42rem, 82dvh);
        }
        .bar {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.7rem 0.8rem 0.7rem 1.15rem;
          border-bottom: 1px solid var(--line);
        }
        .bar:focus-within {
          border-color: var(--search-accent);
        }
        input {
          min-width: 0;
          flex: 1;
          height: 2.5rem;
          background: none;
          font: inherit;
          font-size: 1.05rem;
          color: inherit;
          border: 0;
          padding: 0;
          outline: none;
          box-shadow: none;
        }
        input::placeholder {
          color: var(--hint);
          opacity: 1;
        }
        .close {
          font-size: 0.875rem;
        }
        .meta {
          font-size: 0.84rem;
          color: var(--hint);
          padding: 0.9rem 1.1rem 0.8rem;
        }
        .suggestions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          padding: 0 1rem 1.25rem;
        }
        .suggestions button {
          border-color: var(--line);
        }
        .results {
          overflow-y: auto;
          overscroll-behavior: contain;
          padding: 0 0.5rem 0.5rem;
        }
        .results a {
          display: block;
          color: inherit;
          padding: 0.72rem 0.875rem;
          border-radius: 0.55rem;
          text-decoration: none;
          overflow-wrap: anywhere;
        }
        .results a:hover,
        .results a[aria-selected="true"] {
          background: color-mix(in srgb, var(--search-accent) 9%, transparent);
        }
        .results a[aria-selected="true"] {
          box-shadow: inset 3px 0 var(--search-accent);
        }
        .results small,
        .results span {
          display: block;
          font-size: 0.9rem;
        }
        .results small {
          color: var(--hint);
          font-size: 0.8rem;
          margin-bottom: 0.18rem;
        }
        .results strong {
          display: block;
          font-size: 1.02rem;
          margin-bottom: 0.22rem;
          font-weight: 650;
        }
        .results :global(mark) {
          background: color-mix(in srgb, var(--search-accent) 20%, transparent);
          color: inherit;
          font-weight: 650;
          padding: 0;
        }
        .tips {
          display: flex;
          gap: 1rem;
          padding: 0.7rem 1.2rem;
          color: var(--hint);
          font-size: 0.8rem;
          border-top: 1px solid var(--line);
        }
        @media (max-width: 996px) {
          .trigger {
            padding: 0;
            border: none;
          }
          .trigger span,
          kbd,
          .tips {
            display: none;
          }
          dialog {
            margin-top: 1rem;
          }
          .panel {
            max-height: calc(100dvh - 2rem);
          }
        }
      `}</style>
    </>
  )
}
