"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { twinFrame } from "@workspace/kinematics/robot-digital-twin"
import { formatValue } from "./sample-data"
import { svgNum } from "./svg-number"
import { loadTwin } from "./twin-loader.mjs"
import type { TwinFrame, TwinView } from "./twin-types"
import styles from "./robot-digital-twin.module.css"

const modes = { plan: "평면도", babylon: "Babylon.js", cesium: "CesiumJS" }
type Mode = keyof typeof modes
const times = [0, 10, 20, 30, 40]
const fmt = (value: number) => formatValue(value, 2)
const degrees = (frame: TwinFrame) => (frame.yaw * 180) / Math.PI

function YardPlan({ frame }: { frame: TwinFrame }) {
  const x = svgNum(160 + frame.east * 5)
  const y = svgNum(244 - frame.north * 5)
  return (
    <svg
      viewBox="0 0 320 290"
      role="img"
      aria-label={`점검 경로를 위에서 본 모습. 동쪽 ${fmt(frame.east)} m, 북쪽 ${fmt(frame.north)} m. 진행 방향 ${fmt(degrees(frame))}도.`}
    >
      <rect width="320" height="290" fill="#edf4f5" />
      <g stroke="#d7e5e9" strokeWidth="0.85">
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M${10 + 25 * i} 0v290 M0 ${19 + i * 25}h320`} />
        ))}
      </g>
      <path d="M160 27V244H300" stroke="#668590" fill="none" />
      <circle
        cx="160"
        cy="144"
        r="100"
        fill="none"
        stroke="#c1d3dc"
        strokeWidth="17"
      />
      <circle
        cx="160"
        cy="144"
        r="100"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <circle
        cx="160"
        cy="144"
        r="100"
        fill="none"
        stroke="#007366"
        strokeWidth="5"
        transform="rotate(90 160 144) scale(1 -1) translate(0 -288)"
        pathLength="40"
        strokeDasharray={`${svgNum(frame.time)} 40`}
      />
      <path
        d={`M160 244 H${x} V${y}`}
        stroke="#315d83"
        strokeWidth="2"
        strokeDasharray="4 3"
        fill="none"
      />
      <path d={`M160 144 L${x} ${y}`} stroke="#668590" strokeWidth="1.5" />
      <g fill="#173951" fontSize="13" fontWeight="600" textAnchor="middle">
        <circle cx="160" cy="144" r="3" />
        <circle
          cx="160"
          cy="244"
          r="4.5"
          fill="#fff"
          stroke="#173951"
          strokeWidth="2"
        />
        <text x="160" y="278">
          출발 · 0 / 40초
        </text>
        <text x="291" y="149">
          10초
        </text>
        <text x="160" y="20">
          20초
        </text>
        <text x="29" y="149">
          30초
        </text>
        <text x="285" y="262">
          동 E
        </text>
        <path d="M300 244l-8 -4v8z M28 15l-6 17 6 -4 6 4z" />
        <text x="28" y="49">
          북 N
        </text>
        <path
          d="M15 247v6h50v-6"
          stroke="#173951"
          strokeWidth="2"
          fill="none"
        />
        <text x="40" y="271">
          10 m
        </text>
      </g>
      <g transform={`translate(${x} ${y}) rotate(${svgNum(-degrees(frame))})`}>
        <path
          d="M14 -7 L26 0 L14 7 Z"
          fill="#b24408"
          stroke="white"
          strokeWidth="1.7"
        />
        <rect x="-11" y="-11" width="21" height="22" rx="3" fill="#102d42" />
        <rect
          x="-13"
          y="-8"
          width="26"
          height="16"
          rx="4"
          fill="#ffb733"
          stroke="#632f00"
          strokeWidth="1.5"
        />
        <circle
          cx="-3"
          cy="0"
          r="4.5"
          fill="#fff"
          stroke="#173951"
          strokeWidth="1.7"
        />
        <path d="M8 -4V4" stroke="#173951" strokeWidth="3" />
      </g>
    </svg>
  )
}

export function RobotDigitalTwin({ baseUrl = "/" }: { baseUrl?: string }) {
  const [time, setTime] = useState(10)
  const [playing, setPlaying] = useState(false)
  const [mode, setMode] = useState<Mode>("plan")
  const [status, setStatus] = useState<"loading" | "ready" | "error">("ready")
  const [globe, setGlobe] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<TwinView | null>(null)
  const assets = baseUrl + "twin/"
  const frame = useMemo(() => twinFrame(time), [time])
  const latest = useRef(frame)

  useEffect(() => {
    latest.current = frame
    view.current?.update(frame)
  }, [frame])

  useEffect(() => {
    const element = host.current
    if (!element || mode === "plan") return
    let disposed = false
    function fail() {
      if (disposed) return
      setStatus("error")
      setPlaying(false)
    }
    element.addEventListener("webglcontextlost", fail, true)
    const url = assets + mode + ".js" + (attempt ? "?retry=" + attempt : "")
    loadTwin(url)
      .then(({ createView }) => {
        if (disposed) return
        view.current = createView(element!, latest.current, assets)
        setStatus("ready")
      })
      .catch(fail)
    return () => {
      disposed = true
      element.removeEventListener("webglcontextlost", fail, true)
      view.current?.dispose()
      view.current = null
      element.replaceChildren()
    }
  }, [assets, mode, attempt])

  useEffect(() => {
    if (!playing) return
    let id = 0
    const start = performance.now()
    const from = latest.current.time
    function tick(now: number) {
      const next = Math.min(40, from + Math.max(0, now - start) / 1000)
      setTime(next)
      if (next < 40) id = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    function pause() {
      if (document.hidden) setPlaying(false)
    }
    document.addEventListener("visibilitychange", pause)
    id = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener("visibilitychange", pause)
    }
  }, [playing])

  function switchTo(name: Mode) {
    if (mode === name && status !== "error") return
    setPlaying(false)
    setGlobe(false)
    setStatus(name === "plan" ? "ready" : "loading")
    if (mode === name) setAttempt((n) => n + 1)
    setMode(name)
  }

  function seek(t: number) {
    setPlaying(false)
    setTime(t)
  }

  return (
    <section
      className={styles.root + " not-prose"}
      data-twin=""
      data-view={mode}
      data-status={status}
      aria-label="점검 로봇의 모의 주행"
    >
      <div className={styles.modes} role="group" aria-label="주행 보기">
        {(Object.keys(modes) as Mode[]).map((name) => (
          <button
            key={name}
            type="button"
            data-mode={name}
            aria-pressed={mode === name}
            onClick={() => switchTo(name)}
          >
            {modes[name]}
          </button>
        ))}
      </div>
      {mode === "cesium" && (
        <link rel="stylesheet" href={assets + "cesium/Widgets/widgets.css"} />
      )}
      <div className={styles.viewport}>
        {mode === "plan" ? (
          <YardPlan frame={frame} />
        ) : (
          <div ref={host} className={styles.host} />
        )}
        {status !== "ready" && (
          <div role="status" className={styles.message}>
            {status === "loading" ? (
              modes[mode] + " 불러오는 중…"
            ) : (
              <>
                <span>
                  3D 보기를 열 수 없습니다. 네트워크와 WebGL 설정을 확인하세요.
                  평면도에서도 계속 실습할 수 있습니다.
                </span>
                <button type="button" onClick={() => switchTo(mode)}>
                  다시 시도
                </button>
              </>
            )}
          </div>
        )}
      </div>
      {mode !== "plan" && status === "ready" && (
        <div className={styles.tools}>
          {mode === "cesium" && (
            <button
              type="button"
              data-globe=""
              onClick={() => {
                setPlaying(false)
                view.current?.setGlobe?.(!globe)
                setGlobe(!globe)
              }}
            >
              {globe ? "작업장 보기" : "지구 전체"}
            </button>
          )}
          <button
            type="button"
            data-camera=""
            onClick={() => {
              setPlaying(false)
              view.current?.reset()
              setGlobe(false)
            }}
          >
            시점 복원
          </button>
        </div>
      )}
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.play}
          data-play=""
          onClick={() => {
            if (time === 40) setTime(0)
            setPlaying(!playing)
          }}
        >
          {playing ? "일시 정지" : "재생"}
        </button>
        <input
          type="range"
          aria-label="주행 시간(초)"
          min="0"
          max="40"
          step="0.1"
          value={time}
          onChange={(e) => seek(e.target.valueAsNumber)}
        />
        <b>{time.toFixed(1)}초</b>
      </div>
      <div className={styles.times} role="group" aria-label="시각 선택">
        {times.map((t) => (
          <button
            key={t}
            data-time={t}
            aria-pressed={t === time}
            type="button"
            onClick={() => seek(t)}
          >
            {t}초
          </button>
        ))}
      </div>
      <div className={styles.values} data-enu="">
        <span>
          동쪽 E<b>{fmt(frame.east)} m</b>
        </span>
        <span>
          북쪽 N<b>{fmt(frame.north)} m</b>
        </span>
        <span>
          진행 방향<b>{fmt(degrees(frame))}°</b>
        </span>
      </div>
      <div className={styles.earth} data-ecef="">
        <strong>지구 중심 좌표 (ECEF, m)</strong>
        <div>
          {[frame.x, frame.y, frame.z].map((value, i) => (
            <span key={i}>
              {"XYZ"[i]} <b>{fmt(value)}</b>
            </span>
          ))}
        </div>
      </div>
      <div className={styles.note}>
        {mode === "plan"
          ? "화살표는 진행 방향, 청록색 선은 지나온 경로입니다."
          : "드래그로 시점을 바꾸고 두 손가락이나 휠로 확대합니다."}{" "}
        <a href={assets + "notices.txt"}>3D 라이선스</a>
      </div>
    </section>
  )
}
