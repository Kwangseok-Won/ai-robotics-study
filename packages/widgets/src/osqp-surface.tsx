"use client"

import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { jointCost } from "@workspace/kinematics/osqp"
import { loadTwin } from "./twin-loader.mjs"
import type { View } from "./twin-types"
import type { SurfaceFrame } from "./osqp-surface-model"

const ThreeSurface = lazy(() => import("./osqp-surface-r3f"))
type Engine = "r3f" | "babylon"
type Props = SurfaceFrame & { baseUrl?: string; bellman?: boolean }

class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Renderer({
  frame,
  engine,
  baseUrl,
  fallback,
}: {
  frame: SurfaceFrame
  engine: Engine
  baseUrl: string
  fallback: ReactNode
}) {
  const labels = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<View<SurfaceFrame> | null>(null)
  const reset = useRef<(() => void) | null>(null)
  const latest = useRef(frame)
  const [failed, setFailed] = useState(false)
  const [pending, setPending] = useState(engine === "babylon")
  useEffect(() => {
    latest.current = frame
    view.current?.update(frame)
  }, [frame])
  useEffect(() => {
    const element = host.current
    const overlay = labels.current
    if (!element || !overlay || failed) return
    let active = true
    function fail() {
      if (active) setFailed(true)
    }
    element.addEventListener("webglcontextlost", fail, true)
    if (engine === "babylon") {
      loadTwin(baseUrl + "twin/babylon.js")
        .then(({ createCostView }) => {
          if (!active) return
          if (!createCostView) return fail()
          view.current = createCostView(element, latest.current, overlay)
          reset.current = view.current.reset
          setPending(false)
        })
        .catch(fail)
    }
    return () => {
      active = false
      element.removeEventListener("webglcontextlost", fail, true)
      view.current?.dispose()
      view.current = null
      if (engine === "babylon") element.replaceChildren()
    }
  }, [engine, baseUrl, failed])
  if (failed) return fallback
  return (
    <>
      <div className="plot">
        <div className="host" ref={host}>
          {engine === "r3f" && (
            <Suspense fallback={<span role="status">3D 준비 중…</span>}>
              <ThreeSurface frame={frame} labels={labels} reset={reset} />
            </Suspense>
          )}
        </div>
        {pending && <span role="status">3D 준비 중…</span>}
        <span className="cost">
          후보 비용 J = {jointCost(...frame.current).toFixed(2)}
        </span>
        <div className="overlay" aria-hidden="true" ref={labels}>
          {["−3", "−2", "a = −1", "0", "−2", "b = −1", "0"].map((name, i) => (
            <span key={i}>{name}</span>
          ))}
          <i data-point="current" />
          {frame.projected && <i data-point="projected" />}
          {frame.solution && (
            <i
              data-point="solution"
              className={frame.hard && frame.limit === 2 ? "single" : ""}
            />
          )}
        </div>
      </div>
      <div className="tools">
        <span>드래그하거나 방향키로 돌려 보세요.</span>
        <button type="button" onClick={() => reset.current?.()}>
          시점 복원
        </button>
      </div>
      <style jsx>{`
        .plot {
          height: clamp(280px, 84vw, 400px);
          position: relative;
          background: #f2f7fc;
          border-radius: 0.75rem;
          color: #183450;
          overflow: hidden;
          margin: 0.55rem 0;
        }
        .host,
        .overlay {
          position: absolute;
          inset: 0;
        }
        .host {
          touch-action: none;
          cursor: grab;
        }
        .host:focus-within {
          outline: 3px solid #2067b0;
          outline-offset: -3px;
        }
        .cost {
          position: absolute;
          top: 0.55rem;
          left: 0.65rem;
          padding: 2px 8px;
          background: #ffffffdc;
          border-radius: 4px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          pointer-events: none;
        }
        .overlay span:last-of-type {
          margin-top: -20px;
        }
        .overlay {
          pointer-events: none;
        }
        .overlay > * {
          position: absolute;
          visibility: hidden;
          transform: translate(-50%, -50%);
        }
        .overlay span {
          font-size: 12px;
          white-space: nowrap;
          font-weight: 700;
          background: #f5faffee;
          border-radius: 3px;
          padding: 1px 4px;
        }
        .overlay i {
          width: 11px;
          height: 11px;
          box-sizing: border-box;
          border-radius: 50%;
          background: #ed790d;
          border: 2px solid #fff;
          box-shadow: 0 0 0 1px #953e00;
        }
        .overlay i[data-point="projected"] {
          width: 17px;
          height: 17px;
          border-radius: 0;
          background: transparent;
          border: 2px solid #005963;
          box-shadow: 0 0 0 1px #fff;
        }
        .overlay i[data-point="solution"] {
          width: 28px;
          height: 28px;
          background: transparent;
          border: 3px solid #6f32a6;
          box-shadow: 0 0 0 1.5px #fff;
        }
        .overlay i.single {
          outline: 2px solid #006e5e;
          outline-offset: 2px;
        }
        .tools {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.35rem;
          font-size: 0.85rem;
        }
        .tools button {
          min-height: 44px;
          cursor: pointer;
          font-size: 0.88rem;
        }
      `}</style>
    </>
  )
}

export function OsqpSurface({
  baseUrl = "/",
  bellman = false,
  ...frame
}: Props) {
  const [engine, setEngine] = useState<Engine>("r3f")
  const fallback = (
    <p role="status">
      3D 보기를 열 수 없습니다.{" "}
      {bellman
        ? "위의 막대그래프에서 비용을 비교하세요."
        : "평면도에서 계속 실습하세요."}
    </p>
  )
  return (
    <div data-osqp-surface="" className="surface">
      <div role="group" aria-label="3D 렌더러 선택" className="options">
        {(["r3f", "babylon"] as const).map((id) => (
          <button
            type="button"
            key={id}
            data-engine={id}
            aria-pressed={engine === id}
            onClick={() => setEngine(id)}
          >
            {id === "r3f" ? "React Three Fiber" : "Babylon.js"}
          </button>
        ))}
      </div>
      <Boundary key={engine} fallback={fallback}>
        <Renderer
          frame={frame}
          engine={engine}
          baseUrl={baseUrl}
          fallback={fallback}
        />
      </Boundary>
      <div className="legend">
        <span>
          <i className="current" />
          {bellman ? "선택한 계획" : "반복 후보 x"}
        </span>
        {frame.projected && (
          <span>
            <i className="projected" />
            사영한 두 값
          </span>
        )}
        {frame.solution && (
          <span>
            <i className="solution" />
            최적점
          </span>
        )}
        {frame.solution && !bellman && (
          <span>
            <i className="allowed" />
            {frame.hard
              ? frame.limit === 2
                ? "허용점"
                : "허용 선분"
              : "허용 영역"}
          </span>
        )}
      </div>
      <div>
        두 입력 a, b를 각각 −3°부터 0°까지 표시합니다. 곡면의 높이는 비용
        J입니다.
        {bellman &&
          " 축의 범위는 그림에 보이는 구간입니다. 입력에 한도는 없습니다."}
        {frame.hard &&
          frame.projected &&
          " 네모는 z의 첫 두 성분만 표시합니다. 두 값의 합이 −4°인지 따로 확인하세요."}
        {!frame.solution && " 두 제약을 함께 만족하는 점은 없습니다."}
        {engine === "babylon" && (
          <>
            {" "}
            <a href={baseUrl + "twin/notices.txt"}>3D 라이선스</a>
          </>
        )}
      </div>
      <style jsx>{`
        .surface {
          margin-top: 0.4rem;
          min-width: 0;
          line-height: 1.5;
          font-size: 0.9rem;
        }
        .options,
        .legend {
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
        }
        .options button {
          flex: 1 1 auto;
          cursor: pointer;
          min-height: 44px;
          font-size: 0.87rem;
        }
        .options button[aria-pressed="true"] {
          background: #c8f1e4;
          color: #004d42;
          box-shadow: inset 0 0 0 1px currentColor;
        }
        .legend {
          margin: 0.65rem 0;
          gap: 0.3rem 0.9rem;
          font-weight: 650;
        }
        .legend span {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }
        i {
          display: inline-block;
          width: 12px;
          height: 12px;
          box-sizing: border-box;
        }
        .current {
          background: #ed790d;
          border-radius: 50%;
        }
        .projected {
          border: 2px solid #148890;
        }
        .solution {
          border: 3px solid #8c52c5;
          border-radius: 50%;
        }
        .allowed {
          background: #4bc3a6;
          border: 1px solid #005d57;
        }
      `}</style>
    </div>
  )
}
