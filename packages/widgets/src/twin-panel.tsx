"use client"

import {
  lazy,
  Suspense,
  useRef,
  useState,
  useEffect,
  type ReactNode,
} from "react"
import { CameraToolbar } from "./camera-toolbar"
import { loadTwin } from "./twin-loader.mjs"
import { formatValue } from "./sample-data"
import { SceneBoundary } from "./rapier-loader"
import type { TwinFrame, View } from "./twin-types"
import type { Diagram, Point } from "./spatial-types"
import styles from "./robot-digital-twin.module.css"

const modes = {
  plan: "평면도",
  rapier: "Rapier",
  babylon: "Babylon.js",
  cesium: "CesiumJS",
}
type Mode = keyof typeof modes
function workshop(frame: Diagram | TwinFrame) {
  return "focus" in frame && !frame.earth ? frame : null
}
const workshopModes = ["plan", "babylon", "rapier"] as const
const earthModes = ["plan", "babylon", "cesium"] as const
export type ViewStatus = "loading" | "ready" | "error"

// A failed chunk request is cached by React.lazy. A retry mounts a fresh loader.
function LocalView({
  diagram,
  label,
  status,
  onStatus,
}: {
  diagram: Diagram
  label: string
  status: ViewStatus
  onStatus: (status: ViewStatus) => void
}) {
  const [Scene] = useState(() => lazy(() => import("./spatial-rapier")))
  return (
    <SceneBoundary onError={() => onStatus("error")}>
      <Suspense
        fallback={
          <div className={styles.viewport}>
            <div role="status" className={styles.message}>
              Rapier 불러오는 중…
            </div>
          </div>
        }
      >
        <Scene
          diagram={diagram}
          label={label}
          ready={status === "ready"}
          onStatus={onStatus}
        />
      </Suspense>
    </SceneBoundary>
  )
}

type Renderer = Awaited<ReturnType<typeof loadTwin>>
export type Mount<F> = (
  renderer: Renderer,
  host: HTMLDivElement,
  frame: F,
  assets: string
) => View<F>

export function EarthPosition({
  xyz,
  digits = 2,
}: {
  xyz: Point
  digits?: number
}) {
  return (
    <div className={styles.earth} data-ecef="">
      <strong>지구 중심 좌표 (ECEF, m)</strong>
      <div>
        {xyz.map((value, i) => (
          <span key={i}>
            {"XYZ"[i]} <b>{formatValue(value, digits)}</b>
          </span>
        ))}
      </div>
    </div>
  )
}

// A shared viewport keeps the current lesson state while the chosen engine
// downloads. Switching modes always releases the old WebGL context first.
export function TwinPanel<F extends Diagram | TwinFrame>({
  label,
  baseUrl,
  frame,
  mount,
  pause,
  plan,
  kind,
  planNote,
  globeNote = "지구에 표시된 점은 작업장의 기준점입니다. 작업장 보기로 돌아가면 조작한 결과가 보입니다.",
  children,
}: {
  label: string
  baseUrl: string
  frame: F
  mount: Mount<F>
  pause?: () => void
  plan: ReactNode
  kind: "spatial" | "twin"
  planNote: string
  globeNote?: string
  children: ReactNode
}) {
  const [mode, setMode] = useState<Mode>("plan")
  const [status, setStatus] = useState<ViewStatus>("ready")
  const [globe, setGlobe] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<View<F> | null>(null)
  const assets = baseUrl + "twin/"
  const latest = useRef(frame)
  const local = workshop(frame)
  const failed = status === "error"

  useEffect(() => {
    latest.current = frame
    view.current?.update(frame)
  }, [frame])

  useEffect(() => {
    const element = host.current
    if (!element || mode === "plan" || mode === "rapier" || failed) return
    let disposed = false
    function fail() {
      if (disposed) return
      setStatus("error")
      pause?.()
    }
    element.addEventListener("webglcontextlost", fail, true)
    const url = assets + mode + ".js" + (attempt ? "?retry=" + attempt : "")
    loadTwin(url)
      .then((renderer) => {
        if (disposed) return
        view.current = mount(renderer, element!, latest.current, assets)
        view.current.onRenderError?.(fail)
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
  }, [assets, mode, attempt, mount, pause, failed])

  function switchTo(name: Mode) {
    if (mode === name && status !== "error") return
    pause?.()
    setGlobe(false)
    setStatus(name === "plan" ? "ready" : "loading")
    if (mode === name) setAttempt((n) => n + 1)
    setMode(name)
  }

  return (
    <section
      className={styles.root + " not-prose"}
      data-twin={kind === "twin" ? "" : undefined}
      data-spatial={kind === "spatial" ? "" : undefined}
      data-view={mode}
      data-status={status}
      aria-label={label}
    >
      {kind === "spatial" && <strong className={styles.guide}>{label}</strong>}
      <div className={styles.modes} role="group" aria-label="보기 선택">
        {(local ? workshopModes : earthModes).map((name) => (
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
      {mode === "rapier" && local && !failed ? (
        <LocalView
          key={attempt}
          diagram={local}
          label={label}
          status={status}
          onStatus={setStatus}
        />
      ) : (
        <div className={styles.viewport}>
          {mode === "plan" ? plan : <div ref={host} className={styles.host} />}
          {status !== "ready" && (
            <div role="status" className={styles.message}>
              {status === "loading" ? (
                modes[mode] + " 불러오는 중…"
              ) : (
                <>
                  <span>
                    3D 보기를 열 수 없습니다. 네트워크와 WebGL 설정을
                    확인하세요. 평면도에서도 계속 실습할 수 있습니다.
                  </span>
                  <button type="button" onClick={() => switchTo(mode)}>
                    다시 시도
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
      {mode !== "plan" && mode !== "rapier" && status === "ready" && (
        <CameraToolbar
          focusLabel={
            kind === "twin"
              ? globe
                ? "작업장 중심"
                : "로봇 중심"
              : globe
                ? "도착점 중심"
                : "표시점 중심"
          }
          onAction={(action) => {
            if (action === "reset") {
              pause?.()
              setGlobe(false)
            }
            view.current?.command(action)
          }}
        >
          {mode === "cesium" && (
            <button
              type="button"
              data-globe=""
              onClick={() => {
                pause?.()
                view.current?.setGlobe?.(!globe)
                setGlobe(!globe)
              }}
            >
              {globe ? "작업장 보기" : "지구 전체"}
            </button>
          )}
        </CameraToolbar>
      )}
      {children}
      <div className={styles.note}>
        {mode === "plan"
          ? planNote
          : globe
            ? globeNote
            : "드래그로 시점을 바꾸고 두 손가락이나 휠로 확대합니다."}{" "}
        {mode === "rapier" ? (
          <a
            href={baseUrl + "rapier/rapier-notices.txt"}
            target="_blank"
            rel="noreferrer"
          >
            Rapier의 라이선스 및 고지
          </a>
        ) : (
          <a href={assets + "notices.txt"}>3D 라이선스</a>
        )}
      </div>
    </section>
  )
}
