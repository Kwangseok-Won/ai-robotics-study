"use client"

import {
  Component,
  lazy,
  Suspense,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  prepareSamples,
  type Selection,
  type SampleOptions,
} from "./sample-data"
import styles from "./mujoco-experiment.module.css"

const SampleReport = lazy(() => import("./sample-report"))
const SampleGrid = lazy(() => import("./sample-grid"))

// A failed optional chunk should not unmount the running MuJoCo experiment.
class PanelBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div role="alert">
        표를 열 수 없습니다. 연결을 확인하고 페이지를 새로 고쳐 주세요.
      </div>
    ) : (
      <Suspense fallback={<div role="status">데이터를 준비하고 있습니다.</div>}>
        {this.props.children}
      </Suspense>
    )
  }
}

type Props = SampleOptions &
  Selection & { rows: number[][] | (() => number[][]) }

// Defer the sweep, the plot/table libraries and the optional full grid separately.
function OpenData({ rows, ...options }: Props) {
  const [full, setFull] = useState(false)
  const samples = useMemo(
    () =>
      prepareSamples(
        typeof rows === "function" ? rows() : rows,
        options.labels
      ),
    [rows, options.labels]
  )
  if (!samples.length) return <div role="status">비교할 샘플이 없습니다.</div>
  return (
    <>
      <SampleReport samples={samples} {...options} />
      <div className="mj-row">
        <button
          type="button"
          aria-expanded={full}
          onClick={() => setFull(!full)}
        >
          {full ? "전체 표 접기" : `전체 ${samples.length}행 보기`}
        </button>
      </div>
      {full && (
        <PanelBoundary>
          <SampleGrid samples={samples} {...options} />
        </PanelBoundary>
      )}
    </>
  )
}

export function LessonData(props: Props) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className={`${styles.root} lesson-data not-prose`}
      data-step={props.step}
    >
      <div className="mj-row">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {props.servo
            ? open
              ? "차이 비교 접기"
              : "표와 그래프로 차이 비교"
            : open
              ? "표와 그래프 접기"
              : "표와 그래프로 살펴보기"}
        </button>
      </div>
      {open && (
        <PanelBoundary>
          <OpenData {...props} />
        </PanelBoundary>
      )}
      <style jsx>{`
        .lesson-data {
          margin: 0.8rem 0;
          min-width: 0;
        }
        :global(.mj-experiment) .lesson-data,
        :global(.mujoco) .lesson-data {
          margin: 0.625rem 0 0;
          border: 0;
          padding: 0;
        }
      `}</style>
    </div>
  )
}
