"use client"

/** The same robot file twice in one MuJoCo model: refused, or told apart by a prefix. */

import type { MainModule } from "@mujoco/mujoco"
import { useEffect, useId, useRef, useState } from "react"

import { FrictionFigure, RadioChoices, Verdict, fmt } from "./friction-shared"
import { STEP, openScene, sceneXml, type Scene } from "./mj-names-model"

const FIRST = "a_"
const LAST = 10.5
const HOME = [0, 5]

export default function NamesLab({ mj }: { mj: MainModule }) {
  const id = useId()
  const [prefix, setPrefix] = useState(FIRST)
  const [scene, setScene] = useState<Scene | null>(null)
  const [error, setError] = useState("")
  const [x, setX] = useState(HOME)
  const [moving, setMoving] = useState(false)
  const [moved, setMoved] = useState<string | null>(null)
  const frame = useRef(0)

  useEffect(() => {
    const opened = openScene(mj, [FIRST, prefix])
    if ("error" in opened) setError(opened.error)
    else setScene(opened)
    return () => {
      cancelAnimationFrame(frame.current)
      if (!("error" in opened)) opened.dispose()
      setScene(null)
      setError("")
      setX(HOME)
      setMoving(false)
      setMoved(null)
    }
  }, [mj, prefix])

  const drive = (actuator: string) => {
    if (!scene) return
    const path = scene.drive(actuator)
    setMoved(actuator)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setX(path.at(-1)!)
      return
    }
    setMoving(true)
    const start = performance.now()
    const show = (now: number) => {
      const step = Math.min(
        path.length - 1,
        Math.max(0, Math.floor((now - start) / 1000 / STEP))
      )
      setX(path[step]!)
      if (step < path.length - 1) frame.current = requestAnimationFrame(show)
      else setMoving(false)
    }
    frame.current = requestAnimationFrame(show)
  }
  const attached = sceneXml([FIRST, prefix])
    .split("\n")
    .filter((line) => line.includes("<attach"))
    .map((line) => line.trim())
  return (
    <FrictionFigure label="같은 로봇 파일을 MuJoCo 모델에 두 번 넣는 실습">
      <RadioChoices
        name={`${id}-prefix`}
        label="두 번째 로봇의 prefix"
        value={prefix}
        options={[
          { value: "a_", label: "첫 번째와 똑같이 a_" },
          { value: "b_", label: "다르게 b_" },
        ]}
        onChange={setPrefix}
      />
      <pre>{attached.join("\n")}</pre>
      <Verdict tone={error ? "slip" : scene ? "stick" : "neutral"}>
        <span role="status">
          {error ? (
            <>
              MuJoCo가 모델을 읽지 않았습니다.
              <small lang="en">{error}</small>
            </>
          ) : moved ? (
            `${moved}에 연결된 로봇만 1 m 움직입니다.`
          ) : scene ? (
            "모델을 읽었습니다. 로봇마다 이름이 다릅니다."
          ) : (
            "모델을 읽고 있습니다."
          )}
        </span>
      </Verdict>
      {scene && (
        <>
          <dl>
            <div>
              <dt>몸체의 이름</dt>
              <dd>{scene.bodies.join(", ")}</dd>
            </div>
            <div>
              <dt>액추에이터의 이름</dt>
              <dd>{scene.actuators.join(", ")}</dd>
            </div>
          </dl>
          <div className="send">
            {scene.actuators.map((actuator) => (
              <button
                key={actuator}
                type="button"
                disabled={moving || x.some((value) => value > LAST - 1)}
                onClick={() => drive(actuator)}
              >
                <code>{actuator}</code>에 1 m/s 주기
              </button>
            ))}
          </div>
          <svg
            viewBox="0 0 360 98"
            role="img"
            aria-label={`위에서 본 로봇 두 대. a_ 로봇은 ${fmt(x[0]!, 1)} m, b_ 로봇은 ${fmt(x[1]!, 1)} m에 있습니다.`}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <line
                key={i}
                className="grid"
                x1={26 + 28 * i}
                x2={26 + 28 * i}
                y1="6"
                y2="76"
              />
            ))}
            {[0, 5, 10].map((metre) => (
              <text key={metre} x={26 + 28 * metre} y="92">
                {metre} m
              </text>
            ))}
            {x.map((value, i) => (
              <g
                key={i}
                className={i ? "second" : "first"}
                transform={`translate(${(26 + 28 * value).toFixed(2)} ${24 + 34 * i})`}
              >
                <rect x="-13" y="-10" width="26" height="20" rx="4" />
                <path d="M15 -5l7 5l-7 5z" />
                <text y="4.5">{i ? "b_" : "a_"}</text>
              </g>
            ))}
          </svg>
          <p>위치: {x.map((value) => `${fmt(value, 2)} m`).join(", ")}</p>
        </>
      )}
      <style jsx>{`
        pre {
          margin: 0.5rem 0;
          padding: 0.6rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: var(--fr-surface);
          color: inherit;
          font-size: 0.8rem;
          line-height: 1.6;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        small {
          display: block;
          margin-top: 0.15rem;
          font-size: 0.8rem;
          font-weight: 400;
          overflow-wrap: anywhere;
        }
        dl {
          display: grid;
          gap: 0.25rem;
          margin: 0.5rem 0;
          font-size: 0.9rem;
        }
        dl div {
          display: flex;
          flex-wrap: wrap;
          gap: 0.1rem 0.75rem;
        }
        dt {
          min-width: 6.5rem;
          margin: 0;
          color: var(--fr-muted);
          font-weight: 500;
        }
        dd {
          margin: 0;
          font-family: ui-monospace, monospace;
          font-size: 0.85rem;
        }
        .send {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin: 0.6rem 0;
        }
        button {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0 0.7rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        code {
          padding: 0;
          border: 0;
          background: none;
          font-size: 0.86rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 34rem;
          margin: 0 auto;
        }
        .grid {
          stroke: var(--fr-border);
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          text-anchor: middle;
        }
        .first {
          fill: var(--fr-normal);
        }
        .second {
          fill: var(--fr-tangent);
        }
        g text {
          fill: var(--fr-gap);
          font-weight: 700;
        }
        p {
          margin: 0.3rem 0 0;
          font-size: 0.9rem;
          font-variant-numeric: tabular-nums;
          text-align: center;
        }
      `}</style>
    </FrictionFigure>
  )
}
