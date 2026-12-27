"use client"

import { useEffect, useRef, useState } from "react"
import { fitDialog, watchEquations } from "./math-lines"

import {
  readFormula,
  readEquationNote,
  readLessonSymbols,
  type Formula,
} from "./preview-content"

// Reference the original paths and font definitions. Cloning a MathJax SVG
// would duplicate glyph IDs, and an HTML string would require another parser.
export function FormulaSvg({ formula }: { formula: Formula }) {
  return (
    <svg
      role="img"
      aria-label={formula.source}
      viewBox={formula.viewBox}
      width={formula.width}
      height={formula.height}
      style={{
        display: "inline",
        verticalAlign: formula.verticalAlign,
        overflow: "visible",
        maxWidth: "none",
      }}
    >
      <use href={"#" + formula.id} />
    </svg>
  )
}

export function notation(parts: string | (string | Formula)[]) {
  if (typeof parts === "string") return parts
  return parts.map((part) =>
    typeof part === "string" ? (
      part
    ) : (
      <FormulaSvg key={part.id} formula={part} />
    )
  )
}

// Only display equations are interactive. A page can have hundreds of inline
// symbols, which must stay in the reading order without becoming tab stops.
export function LessonEquation() {
  const [formula, setFormula] = useState<Formula>()
  const [reading, setReading] = useState<ReturnType<typeof readEquationNote>>()
  const [symbols, setSymbols] = useState<ReturnType<typeof readLessonSymbols>>(
    []
  )
  const [notice, setNotice] = useState("")
  const [scrollable, setScrollable] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const drawing = useRef<HTMLDivElement>(null)

  useEffect(watchEquations, [])

  useEffect(() => {
    const region = drawing.current
    if (!region || !formula) return
    region.scrollLeft = 0
    const observer = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        if (!region.isConnected || !region.clientWidth) return
        fitDialog(region)
        setScrollable(region.scrollWidth > region.clientWidth)
      })
    })
    observer.observe(region)
    return () => {
      observer.disconnect()
      region.querySelector("svg[data-math-lines]")?.remove()
    }
  }, [formula])

  useEffect(() => {
    function activate(event: MouseEvent | KeyboardEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return
      if (
        event instanceof KeyboardEvent &&
        event.key !== "Enter" &&
        event.key !== " "
      )
        return
      const target = event.target.closest<HTMLElement>(
        'mjx-container[role="button"]'
      )
      if (!target || event.target.closest("a,button,summary")) return
      const equation = readFormula(target)
      if (!equation) return
      event.preventDefault()
      target.focus({ preventScroll: true })
      setScrollable(false)
      setNotice("")
      setFormula(equation)
      setReading(readEquationNote(target))
      setSymbols(readLessonSymbols(target))
      dialog.current?.showModal()
      dialog.current?.scrollTo(0, 0)
    }

    function close() {
      dialog.current?.close()
    }
    const controller = new AbortController()
    const options = { signal: controller.signal }
    // Docusaurus stops bubbling clicks inside expanded answers at <details>.
    document.addEventListener("click", activate, { ...options, capture: true })
    document.addEventListener("keydown", activate, options)
    window.addEventListener("popstate", close, options)
    window.addEventListener("hashchange", close, options)
    return () => controller.abort()
  }, [])

  async function copy() {
    if (!formula) return
    try {
      await navigator.clipboard.writeText(formula.source)
      setNotice("복사했습니다.")
    } catch {
      setNotice("아래 원문을 직접 선택해 복사해 주십시오.")
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-label="수식 확대"
      onClose={() => setFormula(undefined)}
    >
      <div className="toolbar">
        <strong>수식 확대</strong>
        <button type="button" onClick={() => dialog.current?.close()}>
          닫기
        </button>
      </div>
      <div
        className="equation"
        data-equation-viewer=""
        ref={drawing}
        tabIndex={scrollable ? 0 : undefined}
        role="region"
        aria-label="확대한 수식"
      >
        {formula && <FormulaSvg formula={formula} />}
      </div>
      {scrollable && (
        <p>수식을 좌우로 스크롤하면 나머지 부분을 볼 수 있습니다.</p>
      )}
      {formula && reading && <div className="reading">{notation(reading)}</div>}
      {formula && symbols.length > 0 && (
        <details>
          <summary>이 수업의 기호</summary>
          <dl>
            {symbols.map(({ symbol, meaning }, index) => (
              <div key={index}>
                <dt>{notation(symbol)}</dt>
                <dd>{notation(meaning)}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      <div className="toolbar">
        <strong>TeX 원문</strong>
        <button type="button" onClick={copy}>
          복사
        </button>
      </div>
      <div role="status">{notice}</div>
      <pre dir="ltr">{formula?.source}</pre>
      <style jsx>{`
        /* Keep the source and its glyph definitions available to assistive
           technology, copying and enlargement. Only the layout changes. */
        :global(mjx-container:has(> svg[data-math-lines]) > svg:first-child),
        :global(
          [data-equation-viewer]:has(> svg[data-math-lines]) > svg:first-child
        ) {
          position: absolute;
          min-width: 0 !important;
          min-height: 0 !important;
          width: 0 !important;
          height: 0 !important;
          overflow: hidden !important;
        }
        :global(svg[data-math-lines]) {
          display: block !important;
          margin: 0 auto;
          max-width: none !important;
        }
        /* ResizeObserver reports zero width for a non-replaced inline. */
        :global(mjx-container[data-long-math]:not(table *)) {
          display: inline-block;
        }
        :global(mjx-container[data-long-math]:has(> svg[data-math-lines])) {
          width: 100%;
          margin-block: 0.5em;
        }
        :global(mjx-container[data-long-math] > svg[data-math-lines]) {
          max-width: 100% !important;
        }
        /* Keep each symbol readable when the definition wraps on phones. */
        :global(table[data-math-guide] td:first-child) {
          min-width: 7.75rem;
        }
        :global(mjx-container[data-symbol-row]) {
          cursor: help;
          border-bottom: 1px dotted
            color-mix(in srgb, currentColor 52%, transparent);
        }
        :global(mjx-container[data-symbol-row]:hover) {
          background: color-mix(in srgb, currentColor 8%, transparent);
        }
        .reading,
        :global(article p[data-equation-reading]) {
          box-sizing: border-box;
          margin: 0.5rem 0 1.2rem;
          padding: 0.4rem 0.8rem;
          font-size: 0.94em;
          line-height: 1.75;
          word-break: keep-all;
          overflow-wrap: anywhere;
          overflow-x: auto;
          border-inline-start: 3px solid
            var(--ifm-color-primary, var(--study-cyan));
          background: color-mix(in srgb, currentColor 4%, transparent);
        }
        :global(article p[data-equation-reading] > strong:first-child) {
          margin-inline-end: 0.35em;
          white-space: nowrap;
        }
        .reading {
          max-width: 38rem;
        }
        :global(mjx-container[role="button"]) {
          cursor: zoom-in;
          border-radius: 6px;
        }
        :global(mjx-container[role="button"]:hover),
        :global(mjx-container[role="button"]:focus-visible) {
          background: color-mix(in srgb, currentColor 6%, transparent);
        }
        :global(mjx-container[role="button"]:focus-visible) {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
        dialog {
          box-sizing: border-box;
          margin: auto;
          width: max-content;
          min-width: min(36rem, calc(100vw - 24px));
          max-width: min(70rem, calc(100vw - 24px));
          max-height: calc(100dvh - 32px);
          overflow: auto;
          color: var(--popover-foreground, var(--ifm-font-color-base));
          background: var(--popover, var(--ifm-background-surface-color));
          border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
          border-radius: 16px;
          box-shadow: 0 16px 64px #07172d33;
          padding: clamp(14px, 3vw, 24px);
        }
        dialog::backdrop {
          background: rgb(9 19 34 / 55%);
        }
        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        details {
          margin: 0 0 1rem;
          border-block: 1px solid
            color-mix(in srgb, currentColor 18%, transparent);
        }
        summary {
          padding: 0.75rem 0;
          font-weight: 600;
          cursor: pointer;
        }
        dl {
          margin: 0;
          max-width: 38rem;
          font-size: 0.95rem;
          line-height: 1.65;
        }
        dl > div {
          padding: 0.6rem 0;
          border-top: 1px solid
            color-mix(in srgb, currentColor 12%, transparent);
        }
        dt,
        dd {
          margin: 0;
          word-break: keep-all;
          overflow-wrap: anywhere;
        }
        dd {
          margin-top: 0.25rem;
        }
        button {
          font: inherit;
          color: inherit;
          font-size: 0.9rem;
          background: transparent;
          border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
          border-radius: 8px;
          padding: 7px 14px;
          cursor: pointer;
        }
        button:hover,
        button:focus-visible {
          background: color-mix(in srgb, currentColor 10%, transparent);
        }
        .equation {
          overflow: auto;
          text-align: center;
          font-size: clamp(1.25rem, 5.1vw, 1.65rem);
          padding: 1.25rem 0;
          margin-bottom: 0.5rem;
        }
        p {
          margin: 0 0 0.75rem;
          font-size: 0.85rem;
          text-align: center;
          word-break: keep-all;
        }
        pre {
          margin: 0.6rem 0 0;
          padding: 14px;
          color: inherit;
          background: color-mix(in srgb, currentColor 6%, transparent);
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          user-select: all;
          font-size: 0.9rem;
          line-height: 1.6;
          border-radius: 8px;
        }
        [role="status"] {
          font-size: 0.9rem;
        }
      `}</style>
    </dialog>
  )
}
