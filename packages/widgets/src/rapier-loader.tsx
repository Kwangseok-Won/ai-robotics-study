"use client"

import {
  Component,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react"
import {
  startRapier,
  type RapierFailure,
  type RapierLoad,
  type RapierState,
} from "./rapier-session"

const reasons: Record<RapierFailure, string> = {
  download: "실습 파일을 받지 못했습니다. 인터넷 연결을 확인해 주세요.",
  wasm: "Rapier 물리 엔진을 시작하지 못했습니다. WebAssembly를 지원하는 브라우저인지 확인해 주세요.",
  webgl:
    "3D 화면을 만들지 못했습니다. 다른 3D 탭을 닫고 브라우저의 WebGL 2 설정을 확인해 주세요.",
  "context-lost":
    "WebGL 연결이 끊겼습니다. 다른 3D 탭을 닫고 실습을 다시 열어 주세요.",
  scene:
    "3D 모형을 그리지 못했습니다. 계속 문제가 생기면 페이지를 새로 고쳐 주세요.",
  timeout:
    "실습 준비가 20초를 넘었습니다. 다시 시도해도 열리지 않으면 페이지를 새로 고쳐 주세요.",
}

class SceneBoundary extends Component<{
  children: ReactNode
  onError: (error: unknown) => void
}> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

type Status = "loading" | "ready" | "error"

// The loader and status setter are stable. Changes to the lesson's controls
// or palette must not tear down a mounted physics world.
export function RapierView<T>({
  load,
  onStatus,
  message,
  children,
}: {
  load: RapierLoad<T>
  onStatus: (status: Status) => void
  message: (text: string, failed: boolean) => ReactNode
  children: (scene: T, ready: boolean, onReady: () => void) => ReactNode
}) {
  const host = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<RapierState<T>>({
    phase: "waiting",
    retry: false,
  })
  useEffect(
    () =>
      startRapier(load, host.current!, (next) => {
        setState(next)
        if (next.phase === "failed") onStatus("error")
        else if (next.phase === "mounted" && next.ready) onStatus("ready")
      }),
    [load, onStatus]
  )
  return (
    <div
      ref={host}
      data-failure={state.phase === "failed" ? state.reason : undefined}
    >
      {state.phase === "mounted" ? (
        <SceneBoundary onError={state.onError}>
          {children(state.scene, state.ready, state.onReady)}
        </SceneBoundary>
      ) : state.phase === "failed" ? (
        message(reasons[state.reason], true)
      ) : (
        message(
          state.retry
            ? "Rapier를 다시 준비하고 있습니다."
            : "Rapier를 불러오고 있습니다.",
          false
        )
      )}
    </div>
  )
}

export function RapierLoader<Props extends object>({
  load,
  scene,
  children,
  reset,
  baseUrl = "/",
}: {
  load: RapierLoad<ComponentType<Props & { onReady: () => void }>>
  scene: Props
  children: ReactNode
  reset: () => void
  baseUrl?: string
}) {
  const [state, setState] = useState<"idle" | Status>("idle")
  const [attempt, setAttempt] = useState(0)
  function start() {
    if (state === "error") reset()
    setState("loading")
    setAttempt((n) => n + 1)
  }
  return (
    <div className="rapier" aria-busy={state === "loading"}>
      {state === "idle" ? (
        <div className="start">
          <button type="button" onClick={start}>
            Rapier로 실험하기
          </button>
          <span>처음 받을 때 약 1.1 MB입니다. 이 기기에서 계산합니다.</span>
        </div>
      ) : (
        <RapierView
          key={attempt}
          load={load}
          onStatus={setState}
          message={(text, failed) => (
            <div className="start">
              {failed && (
                <button type="button" onClick={start}>
                  다시 불러오기
                </button>
              )}
              <span role="status">{text}</span>
            </div>
          )}
        >
          {(Scene, ready, onReady) => (
            <>
              <Scene {...scene} onReady={onReady} />
              {ready ? (
                children
              ) : (
                <p role="status">물리 엔진과 Scene을 준비하고 있습니다.</p>
              )}
            </>
          )}
        </RapierView>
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
