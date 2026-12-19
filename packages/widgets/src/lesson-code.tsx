"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import type { createLessonEditor } from "./lesson-editor"
import { useCodeSize } from "./use-code-size"
import { usePython } from "./use-python"

const languages = {
  octave: "GNU Octave",
  scilab: "Scilab",
  both: "GNU Octave · Scilab",
  python: "Python",
}

type LessonCodeProps = { source: string; baseUrl?: string } & (
  | { language: "octave" | "scilab" | "python"; path: string; output?: never }
  | { output: keyof typeof languages; language?: never; path?: never }
)

export function LessonCode(props: LessonCodeProps) {
  // Do not carry a draft or custom size over to the next lesson.
  if (props.language === "python") {
    return <PythonSample key={props.path || props.source} {...props} />
  }
  return <CodeSample key={props.path || props.source} {...props} />
}

function PythonSample(props: LessonCodeProps) {
  const runner = usePython(props.baseUrl ?? "/")
  return (
    <>
      <CodeSample {...props} runner={runner} />
      {runner.result.output !== undefined && (
        <CodeSample output="python" source={runner.result.output} />
      )}
    </>
  )
}

type Runner = ReturnType<typeof usePython>

function CodeSample(props: LessonCodeProps & { runner?: Runner }) {
  const panel = useRef<HTMLDivElement>(null)
  const disclosure = useRef<HTMLDetailsElement>(null)
  const [activated, setActivated] = useState(false)

  useEffect(() => {
    if (!props.output) {
      // Native disclosures may be opened before hydration.
      if (disclosure.current?.open) setActivated(true)
      return
    }
    if (!panel.current || typeof IntersectionObserver === "undefined") {
      setActivated(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActivated(true)
          observer.disconnect()
        }
      },
      { rootMargin: "400px 0px" }
    )
    observer.observe(panel.current)
    return () => observer.disconnect()
  }, [props.output])

  const file = props.path?.split("/").pop()
  const language = languages[props.output ?? props.language]
  const label = props.output
    ? language + " 실행 결과"
    : file
      ? language + " · " + file
      : language
  const body = (
    <EditorPanel
      panel={panel}
      activated={activated}
      syntax={props.language ?? "output"}
      label={label}
      source={props.source}
      runner={props.runner}
      baseUrl={props.baseUrl ?? "/"}
    />
  )

  return (
    <div className="code-bounds not-prose">
      <div className="code-panel" ref={panel}>
        {props.output ? (
          <section data-lesson-output={props.output} aria-label={label}>
            {body}
          </section>
        ) : (
          <details
            ref={disclosure}
            className="sample"
            data-language={props.language}
            onToggle={(event) => {
              if (event.currentTarget.open) setActivated(true)
              else if (props.runner?.running) props.runner.stop()
            }}
          >
            <summary>
              <span className="language">{language} 코드</span>
              {file && (
                <span className="filename" title={props.path}>
                  {file}
                </span>
              )}
            </summary>
            {body}
          </details>
        )}
      </div>
      <style jsx>{`
        .code-bounds {
          margin: 1rem 0;
          min-width: 0;
        }
        .code-panel {
          box-sizing: border-box;
          max-width: 100%;
          --sample-accent: #075e87;
          --sample-muted: #506274;
          --sample-bg: #f7f9fc;
          --sample-border: color-mix(in srgb, currentColor 19%, transparent);
          --sample-keyword: #7131a3;
          --sample-string: #096443;
          padding: 0;
          border: 1px solid var(--sample-border);
          border-radius: 10px;
          background: transparent;
          font-size: 0.94rem;
          line-height: 1.5;
        }
        :global(.dark) .code-panel,
        :global([data-theme="dark"]) .code-panel {
          --sample-accent: #7dd3fc;
          --sample-bg: #151e2c;
          --sample-muted: #afbed1;
          --sample-keyword: #ddaaff;
          --sample-string: #7de6ba;
        }
        details.sample {
          margin: 0;
          padding: 0;
          border: none;
          background: transparent;
        }
        summary:focus-visible {
          outline: 2px solid var(--sample-accent);
        }
        summary:hover .language {
          color: var(--sample-accent);
        }
        summary {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 4px 12px;
          min-height: 48px;
          padding: 11px 14px;
          color: inherit;
          font-weight: 600;
          cursor: pointer;
          list-style: none;
        }
        summary::-webkit-details-marker {
          display: none;
        }
        summary::before {
          content: "";
          width: 8px;
          height: 8px;
          border-right: 2px solid var(--sample-accent);
          border-bottom: 2px solid var(--sample-accent);
          transform: rotate(-45deg);
        }
        .sample[open] summary::before {
          transform: rotate(45deg);
        }
        .filename {
          font-family: ui-monospace, monospace;
          font-weight: 400;
          font-size: 0.84rem;
          color: var(--sample-muted);
          overflow-wrap: anywhere;
          margin-left: auto;
        }
      `}</style>
    </div>
  )
}

function EditorPanel({
  panel,
  activated,
  syntax,
  label,
  source,
  runner,
  baseUrl,
}: {
  panel: RefObject<HTMLDivElement | null>
  activated: boolean
  syntax: "octave" | "scilab" | "python" | "output"
  label: string
  source: string
  runner: Runner | undefined
  baseUrl: string
}) {
  const output = syntax === "output"
  const host = useRef<HTMLDivElement>(null)
  const { handle, resized, reset } = useCodeSize(panel, host)
  const editor = useRef<ReturnType<typeof createLessonEditor> | null>(null)
  const [ready, setReady] = useState(false)
  const [editing, setEditing] = useState(false)
  const [changed, setChanged] = useState(false)
  const [notice, setNotice] = useState("")
  const resetRun = runner?.reset

  // Keep an opened editor mounted on collapse so a draft survives reopening.
  useEffect(() => {
    if (!activated) return
    let cancelled = false
    import("./lesson-editor")
      .then(({ createLessonEditor }) => {
        if (cancelled || !host.current) return
        editor.current = createLessonEditor(
          host.current,
          source,
          label,
          syntax,
          (dirty) => {
            setChanged(dirty)
            setNotice("")
            resetRun?.()
          }
        )
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) setNotice("편집기를 불러오지 못해 원본을 표시합니다.")
      })
    return () => {
      cancelled = true
      editor.current?.destroy()
      editor.current = null
    }
  }, [activated, source, label, syntax, resetRun])

  async function copy() {
    try {
      await navigator.clipboard.writeText(editor.current?.text() ?? source)
      setNotice("복사했습니다.")
    } catch {
      setNotice("복사할 내용을 직접 선택해 주십시오.")
    }
  }

  return (
    <>
      {(output || activated) && (
        <div className={output ? "tools result" : "tools"}>
          {output && <strong>{label}</strong>}
          {activated && (
            <button type="button" onClick={copy}>
              복사
            </button>
          )}
          {ready && !output && (
            <button
              type="button"
              onClick={() => {
                editor.current?.edit(!editing)
                setEditing(!editing)
                setNotice("")
              }}
            >
              {editing ? "읽기 전용" : "편집"}
            </button>
          )}
          {changed && (
            <button type="button" onClick={() => editor.current?.restore()}>
              원본 복원
            </button>
          )}
          <span role="status">{notice}</span>
        </div>
      )}
      {(editing || changed) && !runner && (
        <p>
          수정한 코드는 이 페이지에서만 유지됩니다. 실행 결과는 원본 기준입니다.
        </p>
      )}
      <div ref={host} className="host" />
      {!ready && (
        <pre className={output ? "output" : undefined}>
          <code>{source}</code>
        </pre>
      )}
      {ready && (
        <div className="resize-bar">
          {resized && (
            <button type="button" onClick={reset}>
              기본 크기
            </button>
          )}
          <button
            type="button"
            className="grip"
            aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home"
            {...handle}
            title="모서리를 끌거나 방향키로 조절합니다. 누르면 높이가 늘어납니다. Home 키로 기본 크기로 돌아갑니다."
          >
            크기 조절
          </button>
        </div>
      )}
      {runner && activated && (
        <>
          <div className="tools">
            <button
              type="button"
              className="run"
              onClick={() => {
                if (runner.running) runner.stop()
                else runner.run(editor.current?.text() ?? source)
              }}
            >
              {runner.running ? "중지" : "실행"}
            </button>
            <span role="status">{runner.result.status}</span>
          </div>
          <p>
            첫 실행 때 Pyodide(약 13.5 MB)를 받고, NumPy를 쓰면 약 3 MB를 더
            받습니다(압축 전). 매번 새로 시작하며 수정한 코드는 새로고침하면
            사라집니다. 신뢰하는 코드만 실행하세요.{" "}
            <a
              href={baseUrl + "pyodide/pyodide-notices.txt"}
              target="_blank"
              rel="noopener noreferrer"
            >
              라이선스와 소스
            </a>
          </p>
        </>
      )}
      <style jsx>{`
        .tools {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          border-top: 1px solid var(--sample-border);
        }
        .tools.result {
          border-top: 0;
        }
        .result strong {
          margin-right: auto;
        }
        .resize-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid var(--sample-border);
        }
        .resize-bar button {
          border: 0;
          padding: 5px 12px;
          font-size: 0.8rem;
          color: var(--sample-muted);
        }
        .resize-bar button:hover {
          color: var(--sample-accent);
          background: var(--sample-bg);
        }
        .grip {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-left: auto;
          cursor: nwse-resize;
          touch-action: none;
          user-select: none;
        }
        .grip::after {
          content: "";
          width: 14px;
          height: 14px;
          background: repeating-linear-gradient(
            135deg,
            transparent 0 3px,
            currentColor 3px 5px
          );
          clip-path: polygon(100% 0, 100% 100%, 0 100%);
        }
        button {
          font: inherit;
          font-size: 0.9rem;
          color: inherit;
          padding: 6px 12px;
          min-height: 38px;
          border-radius: 7px;
          cursor: pointer;
          border: 1px solid var(--sample-border);
          background: transparent;
        }
        button:focus-visible {
          outline: 2px solid var(--sample-accent);
          outline-offset: 2px;
        }
        button:hover {
          border-color: var(--sample-accent);
        }
        button.run {
          min-width: 6rem;
          min-height: 44px;
          background: var(--sample-accent);
          color: var(--sample-bg);
          font-weight: 600;
        }
        .tools span {
          color: var(--sample-accent);
        }
        p,
        .tools span {
          font-size: 0.85rem;
        }
        p {
          padding: 0 12px 10px;
          margin: 0;
        }
        .host {
          overflow: hidden;
        }
        pre {
          overflow: auto;
          padding: 12px;
          margin: 0;
          max-height: min(55vh, 32rem);
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          color: inherit;
          background: var(--sample-bg);
        }
        pre.output {
          white-space: pre;
          overflow-wrap: normal;
        }
        pre code {
          font-family: ui-monospace, monospace;
          font-size: 0.9rem;
        }
      `}</style>
    </>
  )
}
