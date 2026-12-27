"use client"

import { useEffect, useRef, useState } from "react"
import type { GeoReply } from "./geolite"

const example = "81.2.69.160"

export function GeoLiteLookup({ baseUrl = "/" }: { baseUrl?: string }) {
  const [source, setSource] = useState("Country")
  const [address, setAddress] = useState(example)
  const fileInput = useRef<HTMLInputElement>(null)
  const task = useRef<(() => void) | null>(null)
  const [pending, setPending] = useState(false)
  const [reply, setReply] = useState<GeoReply>()
  const local = source === "file"

  useEffect(() => () => task.current?.(), [])
  function clear() {
    task.current?.()
    setPending(false)
    setReply(undefined)
  }

  function run() {
    clear()
    const file = fileInput.current?.files?.[0]
    if (local && !file) {
      setReply({ error: "먼저 컴퓨터나 휴대폰에서 파일을 선택하세요." })
      return
    }
    const unavailable = {
      error:
        "조회 모듈을 불러오지 못했습니다. 연결 상태를 확인하고 다시 시도하세요.",
    }
    try {
      const worker = new Worker(baseUrl + "geolite/worker.js")
      const timer = window.setTimeout(
        () =>
          finish({
            error:
              "조회 시간이 초과되었습니다. 파일을 확인하고 다시 시도하세요.",
          }),
        15000
      )
      function stop() {
        window.clearTimeout(timer)
        worker.terminate()
        task.current = null
      }
      function finish(value: GeoReply) {
        if (task.current !== stop) return
        stop()
        setPending(false)
        setReply(value)
      }
      task.current = stop
      setPending(true)
      worker.onerror = worker.onmessageerror = () => finish(unavailable)
      worker.onmessage = ({ data }: MessageEvent<GeoReply>) => finish(data)
      worker.postMessage({ address: address.trim(), source, file })
    } catch {
      clear()
      setReply(unavailable)
    }
  }
  const result = reply && "rows" in reply ? reply : null
  const message = pending
    ? "조회 중입니다."
    : reply && "error" in reply
      ? reply.error
      : result?.rows
        ? "조회했습니다."
        : result
          ? "이 데이터베이스에 일치하는 주소가 없습니다."
          : ""
  return (
    <section
      data-geolite=""
      aria-label="GeoLite 조회 실습"
      className="geo-lookup not-prose"
    >
      <div className="fields">
        <label>
          데이터베이스
          <select
            value={source}
            onChange={(event) => {
              clear()
              setSource(event.target.value)
            }}
          >
            <option value="Country">예시 · Country</option>
            <option value="City">예시 · City</option>
            <option value="ASN">예시 · ASN</option>
            <option value="file">내 파일</option>
          </select>
        </label>
        <label>
          IP 주소
          <input
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={address}
            onChange={(event) => {
              clear()
              setAddress(event.target.value)
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) run()
            }}
          />
        </label>
      </div>
      {local && (
        <label>
          GeoLite2 파일 (.mmdb 또는 .mmdb.gz)
          <input
            ref={fileInput}
            type="file"
            accept=".mmdb,.gz,application/gzip,application/octet-stream"
            onChange={clear}
          />
        </label>
      )}
      <p>
        {local
          ? "신뢰하는 최신 파일을 선택하세요. 압축 해제 전후 각각 96 MiB까지 지원합니다."
          : "MaxMind가 만든 연습용 데이터입니다. 실제 IP 주소의 현재 위치를 나타내지 않습니다."}
      </p>
      <div className="actions">
        <button
          type="button"
          className="primary"
          onClick={pending ? clear : run}
        >
          {pending ? "중지" : "조회"}
        </button>
        <button
          type="button"
          onClick={() => {
            clear()
            setSource("Country")
            setAddress(example)
          }}
        >
          초기화
        </button>
      </div>
      <div role="status">{message}</div>
      {result?.rows && (
        <div data-geo-result="">
          <strong>
            {local ? "내 파일" : "연습용"} · {result.edition}
          </strong>
          <small>제작일 {result.date} (UTC)</small>
          <dl>
            {result.rows.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <style jsx>{`
        .geo-lookup {
          --line: color-mix(in srgb, currentColor 20%, transparent);
          margin: 1.25rem 0;
          padding: 1rem;
          border: 1px solid var(--line);
          border-radius: 12px;
          overflow-wrap: anywhere;
        }
        .fields {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 15rem), 1fr)
          );
          gap: 0.75rem;
        }
        label {
          display: block;
          min-width: 0;
          font-weight: 600;
          font-size: 0.95rem;
        }
        input,
        select,
        button {
          display: block;
          box-sizing: border-box;
          font: inherit;
          color: inherit;
          background: transparent;
          border: 1px solid var(--line);
          border-radius: 7px;
          min-height: 44px;
          padding: 0.5rem 0.75rem;
        }
        input,
        select {
          margin-top: 0.3rem;
          width: 100%;
          font-weight: 400;
          font-size: 1rem;
        }
        option {
          color: var(--study-ink);
          background: var(--study-bg);
        }
        .fields + label {
          margin-top: 1rem;
        }
        p {
          font-size: 0.9rem;
          margin: 0.75rem 0;
        }
        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
        }
        button {
          min-width: 5rem;
          font-weight: 600;
          cursor: pointer;
        }
        .primary {
          color: var(--study-on-accent);
          background: var(--study-blue);
        }
        [role="status"]:not(:empty) {
          margin-top: 0.75rem;
        }
        [data-geo-result] {
          margin-top: 0.75rem;
          padding-top: 0.75rem;
          border-top: 1px solid var(--line);
        }
        small {
          display: block;
        }
        dl {
          margin: 0.5rem 0 0;
        }
        dl div {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
          gap: 0.5rem;
          padding: 0.4rem 0;
        }
        dt,
        dd {
          margin: 0;
        }
        dd {
          font-weight: 600;
        }
      `}</style>
    </section>
  )
}
