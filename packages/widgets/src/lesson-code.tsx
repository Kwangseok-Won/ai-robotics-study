"use client"

import { useEffect, useRef, useState } from "react"
import type { createLessonEditor } from "./lesson-editor"

interface LessonCodeProps {
  language: "octave" | "scilab"
  path: string
  source: string
}

export function LessonCode(props: LessonCodeProps) {
  // Do not carry an expanded editor or its draft over to the next lesson.
  return <CodeSample key={props.path || props.source} {...props} />
}

function CodeSample({ language: syntax, path, source }: LessonCodeProps) {
  const file = path.split("/").pop()
  const isOctave = syntax === "octave"
  const language = isOctave ? "GNU Octave" : "Scilab"
  const label = file ? language + " · " + file : language
  const disclosure = useRef<HTMLDetailsElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const editor = useRef<ReturnType<typeof createLessonEditor> | null>(null)
  const [activated, setActivated] = useState(false)
  const [ready, setReady] = useState(false)
  const [editing, setEditing] = useState(false)
  const [changed, setChanged] = useState(false)
  const [notice, setNotice] = useState("")

  // A reader may have opened the native disclosure before React hydrated it.
  useEffect(() => {
    if (disclosure.current?.open) setActivated(true)
  }, [])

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
          isOctave,
          (dirty) => {
            setChanged(dirty)
            setNotice("")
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
  }, [activated, source, label, isOctave])

  async function copy() {
    try {
      await navigator.clipboard.writeText(editor.current?.text() ?? source)
      setNotice("복사했습니다.")
    } catch {
      setNotice("복사할 코드를 직접 선택해 주십시오.")
    }
  }

  return (
    <details
      ref={disclosure}
      className="sample not-prose"
      onToggle={(event) => {
        if (event.currentTarget.open) setActivated(true)
      }}
    >
      <summary>
        <span className="language">{language} 코드</span>
        {file && (
          <span className="filename" title={path}>
            {file}
          </span>
        )}
      </summary>
      {activated && (
        <div className="tools">
          <button type="button" onClick={copy}>
            복사
          </button>
          {ready && (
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
      {(editing || changed) && (
        <p>
          수정한 코드는 이 페이지에서만 유지됩니다. 실행 결과는 원본 기준입니다.
        </p>
      )}
      <div ref={host} className="host" />
      {!ready && (
        <pre>
          <code>{source}</code>
        </pre>
      )}
      <style jsx>{`
        details.sample {
          --sample-accent: #075e87;
          --sample-muted: #506274;
          --sample-bg: #f7f9fc;
          --sample-border: color-mix(in srgb, currentColor 19%, transparent);
          --sample-keyword: #7131a3;
          --sample-string: #096443;
          margin: 1rem 0;
          padding: 0;
          border: 1px solid var(--sample-border);
          border-radius: 10px;
          background: transparent;
          font-size: 0.94rem;
          line-height: 1.5;
        }
        :global(.dark) .sample,
        :global([data-theme="dark"]) .sample {
          --sample-accent: #7dd3fc;
          --sample-bg: #151e2c;
          --sample-muted: #afbed1;
          --sample-keyword: #ddaaff;
          --sample-string: #7de6ba;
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
        .tools {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          border-top: 1px solid var(--sample-border);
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
        summary:focus-visible,
        button:focus-visible {
          outline: 2px solid var(--sample-accent);
          outline-offset: 2px;
        }
        button:hover {
          border-color: var(--sample-accent);
        }
        summary:hover .language,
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
        .host,
        pre {
          border-radius: 0 0 10px 10px;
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
        pre code {
          font-family: ui-monospace, monospace;
          font-size: 0.9rem;
        }
      `}</style>
    </details>
  )
}
