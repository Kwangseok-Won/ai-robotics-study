"use client"

import { Component, Suspense, useState, type ReactNode } from "react"

class ModelFallback extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p role="status">
        3D 모형을 불러오지 못했습니다. 위 그림으로 확인하세요.
      </p>
    ) : (
      this.props.children
    )
  }
}

export function ModelToggle({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="model">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "3D 닫기" : "3D로 살펴보기"}
      </button>
      {open && (
        <ModelFallback>
          <Suspense
            fallback={<p role="status">3D 모형을 불러오고 있습니다.</p>}
          >
            {children}
          </Suspense>
        </ModelFallback>
      )}
      <style jsx>{`
        .model {
          max-width: 38rem;
          margin-top: 0.5rem;
        }
        button {
          border: 1px solid currentColor;
          border-radius: 0.5rem;
          padding: 0.5rem 0.875rem;
          font: inherit;
          font-size: 0.95rem;
          font-weight: 600;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }
        button:hover,
        button[aria-expanded="true"] {
          color: var(--study-on-accent);
          background: var(--study-blue);
          border-color: var(--study-blue);
        }
      `}</style>
    </div>
  )
}
