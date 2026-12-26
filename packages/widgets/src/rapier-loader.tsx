"use client"

/**
 * The button that brings an experiment of react-three-rapier onto the page. The engine and the
 * scene arrive only after the learner asks for them.
 */

import { Component, useState, type ComponentType, type ReactNode } from "react"
import { webGLAvailable } from "./webgl"

export class SceneBoundary extends Component<{
  children: ReactNode
  onError: () => void
}> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function RapierLoader<Props extends object>({
  load,
  scene,
  children,
  baseUrl = "/",
}: {
  /** Imports the scene. Its file must start with "use client". */
  load: () => Promise<{ default: ComponentType<Props> }>
  /** Props of the scene. */
  scene: Props
  /** Controls and readouts, shown with the scene. */
  children: ReactNode
  /** Folder that the site is served from. */
  baseUrl?: string
}) {
  const [state, setState] = useState<"idle" | "busy" | "failed" | "no-webgl">(
    "idle"
  )
  const [Scene, setScene] = useState<ComponentType<Props> | null>(null)
  function start() {
    // Without a picture the clock of the experiment stands still, so its controls would do nothing.
    if (!webGLAvailable()) {
      setState("no-webgl")
      return
    }
    setState("busy")
    // The scene waits for the engine as well. Ask for both here, so that a lost connection shows
    // the button again instead of an empty picture.
    Promise.all([load(), import("@dimforge/rapier3d-compat")]).then(
      ([module]) => {
        setScene(() => module.default)
        setState("idle")
      },
      () => setState("failed")
    )
  }
  return (
    <div className="rapier" aria-busy={state === "busy"}>
      {Scene ? (
        <SceneBoundary
          onError={() => {
            setScene(null)
            setState("failed")
          }}
        >
          <Scene {...scene} />
          {children}
        </SceneBoundary>
      ) : state === "no-webgl" ? (
        <p role="status">
          이 브라우저에서 WebGL 2를 사용할 수 없어서 실험을 그릴 수 없습니다.
        </p>
      ) : (
        <div className="start">
          <button type="button" disabled={state === "busy"} onClick={start}>
            {state === "failed"
              ? "다시 불러오기"
              : state === "busy"
                ? "불러오는 중…"
                : "Rapier로 실험하기"}
          </button>
          <span role="status">
            {state === "failed"
              ? "실험을 열 수 없습니다. 인터넷 연결을 확인하고 다시 누르세요."
              : state === "busy"
                ? "물리 엔진과 Scene을 준비하고 있습니다."
                : "처음 받을 때 약 1.1 MB입니다. 이 기기에서 계산합니다."}
          </span>
        </div>
      )}
      <p className="licence">
        <a
          href={baseUrl + "rapier/rapier-notices.txt"}
          target="_blank"
          rel="noreferrer"
        >
          Rapier의 라이선스 및 고지
        </a>
      </p>
      <style jsx>{`
        /* Docusaurus gives the class name footer the look of its page footer. */
        .licence {
          margin: 0.5rem 0 0;
          font-size: 0.8125rem;
          color: var(--fr-muted);
        }
        .licence a {
          color: inherit;
          text-decoration: underline;
        }
        .start {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem 0.75rem;
        }
        button {
          min-height: 2.75rem;
          padding: 0 0.9rem;
          border: 1px solid var(--fr-accent);
          border-radius: 0.5rem;
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          color: inherit;
          font: inherit;
          font-weight: 600;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.6;
          cursor: default;
        }
      `}</style>
    </div>
  )
}
