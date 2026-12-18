"use client"

import { Component, lazy, Suspense, useState, type ReactNode } from "react"
import type { ServoViewProps } from "./servo-data"

const ServoReport = lazy(() => import("./servo-report"))
const ServoGrid = lazy(() => import("./servo-grid"))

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

export function ServoComparison(props: ServoViewProps) {
  const [open, setOpen] = useState(false)
  const [full, setFull] = useState(false)
  return (
    <>
      <div className="mj-row">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "차이 비교 접기" : "표와 그래프로 차이 비교"}
        </button>
      </div>
      {open && (
        <>
          <PanelBoundary>
            <ServoReport {...props} />
          </PanelBoundary>
          <div className="mj-row">
            <button
              type="button"
              aria-expanded={full}
              onClick={() => setFull(!full)}
            >
              {full ? "전체 표 접기" : `전체 ${props.rows.length}행 보기`}
            </button>
          </div>
          {full && (
            <PanelBoundary>
              <ServoGrid {...props} />
            </PanelBoundary>
          )}
        </>
      )}
    </>
  )
}
