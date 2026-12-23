"use client"

/**
 * A robot measures its distance to two or three landmarks. Each distance puts it on a circle.
 * The reader switches the third landmark on, makes the first distance wrong by 5 cm and moves
 * the robot towards the line through the first two landmarks, where the circles almost touch.
 */

import { useId, useState } from "react"
import {
  LANDMARKS,
  angleBetween,
  rangeFix,
  rangesTo,
  type Point,
} from "@workspace/kinematics/triangulation"
import {
  DEG,
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum } from "./svg-number"

/** Units per metre of the map and of the enlarged view. */
const MAP = 50
const ZOOM = 400
const X = 1

const errors = [
  { value: "-5", label: "−5 cm" },
  { value: "0", label: "없음" },
  { value: "5", label: "+5 cm" },
] as const
const counts = [
  { value: "2", label: "2개" },
  { value: "3", label: "3개" },
] as const

type ErrorChoice = (typeof errors)[number]["value"]
type Count = (typeof counts)[number]["value"]

const minus = (text: string) => text.replace("-", "−")
const place = ([x, y]: Point) => `(${minus(fmt(x))}, ${minus(fmt(y))})`
const tones = ["one", "two", "three"] as const

type Layout = {
  robot: Point
  distances: number[]
  fix: Point | null
  shown: number
  wrong: boolean
}

function Circles({
  scene,
  at,
  scale,
}: {
  scene: Layout
  at: (p: Point) => Point
  scale: number
}) {
  return (
    <>
      {LANDMARKS.slice(0, scene.shown).map((landmark, i) => (
        <circle
          key={i}
          className={tones[i]}
          {...svgCircle(at(landmark), scale * scene.distances[i]!)}
        />
      ))}
      <style jsx>{`
        circle {
          fill: none;
          stroke-width: 2;
        }
        .one {
          stroke: var(--fr-normal);
        }
        .two {
          stroke: var(--fr-tangent);
        }
        .three {
          stroke: var(--fr-cone);
        }
      `}</style>
    </>
  )
}

function RangeMap({ scene, label }: { scene: Layout; label: string }) {
  const at = ([x, y]: Point): Point => [70 + MAP * x, 190 - MAP * y]
  const { robot, fix, shown, wrong } = scene
  const here = at(robot)
  const mirror = fix && shown === 2 ? at([fix[0], -fix[1]]) : null
  const names: [number, number, "middle"][] = [
    [0, 19, "middle"],
    [0, 19, "middle"],
    [-8, -10, "middle"],
  ]
  return (
    <svg viewBox="0 0 340 330" role="img" aria-label={label}>
      <line className="axis" {...svgLine([0, 190], [340, 190])} />
      <Circles scene={scene} at={at} scale={MAP} />
      <rect
        className="window"
        x={svgNum(here[0] - 21.25)}
        y={svgNum(here[1] - 13.75)}
        width="42.5"
        height="27.5"
      />
      {LANDMARKS.slice(0, shown).map((landmark, i) => {
        const [x, y] = at(landmark)
        const [dx, dy, anchor] = names[i]!
        return (
          <g key={i}>
            <rect className="mark" x={x - 5} y={y - 5} width="10" height="10" />
            <text className="halo" x={x + dx} y={y + dy} textAnchor={anchor}>
              랜드마크 {i + 1}
            </text>
          </g>
        )
      })}
      {mirror && (
        <>
          <circle className="other" {...svgCircle(mirror, 6)} />
          <text
            className="halo"
            x={svgNum(mirror[0] + 11)}
            y={svgNum(mirror[1] + 4)}
          >
            또 다른 후보
          </text>
        </>
      )}
      {fix && wrong && <circle className="fix" {...svgCircle(at(fix), 6)} />}
      <circle className="robot" {...svgCircle(here, 4)} />
      <text
        className="halo strong"
        x={svgNum(here[0] + 26)}
        y={svgNum(here[1] - 18)}
      >
        로봇
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
        }
        .halo {
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .strong {
          font-weight: 600;
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-dasharray: 5 5;
        }
        .mark {
          fill: currentColor;
        }
        .window {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1;
        }
        .robot {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5;
        }
        .fix,
        .other {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 2;
        }
        .other {
          stroke-dasharray: 3 3;
        }
      `}</style>
    </svg>
  )
}

/** The neighbourhood of the robot, eight times as large as on the map. */
function Closeup({ scene, label }: { scene: Layout; label: string }) {
  const { robot, fix, shown, wrong } = scene
  const at = ([x, y]: Point): Point => [
    170 + ZOOM * (x - robot[0]),
    118 - ZOOM * (y - robot[1]),
  ]
  const here = at(robot)
  const found = fix ? at(fix) : null
  const mirror = fix && shown === 2 ? at([fix[0], -fix[1]]) : null
  const ground = at([robot[0], 0])[1]
  return (
    <svg viewBox="0 0 340 226" role="img" aria-label={label}>
      <rect className="frame" x="0.5" y="0.5" width="339" height="225" />
      {ground < 226 && (
        <>
          <line className="axis" {...svgLine([0, ground], [340, ground])} />
          <text
            className="note halo"
            x="334"
            y={svgNum(ground - 6)}
            textAnchor="end"
          >
            랜드마크 1과 2를 잇는 선
          </text>
        </>
      )}
      <Circles scene={scene} at={at} scale={ZOOM} />
      {mirror && mirror[1] < 240 && (
        <circle className="other" {...svgCircle(mirror, 7)} />
      )}
      {found && wrong && (
        <>
          <line className="shift" {...svgLine(here, found)} />
          <circle className="fix" {...svgCircle(found, 7)} />
          <text
            className="halo strong"
            x={svgNum(found[0] + 13)}
            y={svgNum(found[1] + 4)}
          >
            구한 위치
          </text>
        </>
      )}
      <circle className="robot" {...svgCircle(here, 4.5)} />
      <text
        className="halo strong"
        x={svgNum(here[0] - 11)}
        y={svgNum(here[1] + 4)}
        textAnchor="end"
      >
        로봇
      </text>
      <rect className="plate" x="1" y="1" width="156" height="47" />
      <text className="title" x="8" y="18">
        로봇 둘레를 8배로 확대
      </text>
      <g className="scale">
        <path d="M8 40V34H48V40" />
        <text className="note" x="54" y="41">
          10 cm
        </text>
      </g>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
        }
        .halo {
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .strong,
        .title {
          font-weight: 600;
        }
        .note {
          fill: var(--fr-muted);
          font-size: 13px;
        }
        .frame {
          fill: none;
          stroke: var(--fr-muted);
        }
        .plate {
          fill: var(--fr-gap);
          opacity: 0.88;
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-dasharray: 5 5;
        }
        .scale path {
          fill: none;
          stroke: currentColor;
        }
        .robot {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5;
        }
        .shift {
          stroke: var(--fr-force);
          stroke-width: 1.5;
          stroke-dasharray: 2 3;
        }
        .fix,
        .other {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 2.5;
        }
        .other {
          stroke-dasharray: 3 3;
        }
      `}</style>
    </svg>
  )
}

export function TwoRanges() {
  const id = useId()
  const [y, setY] = useState(2)
  const [error, setError] = useState<ErrorChoice>("0")
  const [count, setCount] = useState<Count>("2")
  const robot: Point = [X, y]
  const shown = Number(count) as 2 | 3
  const wrong = error !== "0"
  const { distances, fix, shift } = rangeFix(robot, Number(error) / 100, shown)
  const scene: Layout = { robot, distances, fix, shown, wrong }
  const between = angleBetween(robot, LANDMARKS[0]!, LANDMARKS[1]!)
  const crossing = Math.min(between, Math.PI - between)
  const off = shift === null ? "" : `${fmt(100 * shift, 1)} cm`
  let tone: "stick" | "slip" | "neutral" = "neutral"
  let summary: string
  if (!fix) {
    tone = "slip"
    summary = "두 원이 만나지 않습니다. 이 두 거리로는 위치를 구할 수 없습니다."
  } else if (shown === 2 && !wrong) {
    summary = `두 원은 ${place(fix)}과 ${place([fix[0], -fix[1]])}에서 만납니다. 거리 두 개로는 어느 쪽인지 알 수 없습니다.`
  } else if (shown === 2) {
    summary = `위쪽에서 만나는 점은 ${place(fix)}입니다. 로봇에서 ${off} 떨어져 있습니다.`
  } else if (!wrong) {
    tone = "stick"
    summary = `세 원은 ${place(fix)} 한 곳에서만 만납니다. 다른 후보에서 랜드마크 3까지는 ${fmt(rangesTo([X, -y])[2]!)} m입니다.`
  } else {
    summary = `세 원이 한 점에서 만나지 않습니다. 세 거리로 구한 위치는 ${place(fix)}이고, 로봇에서 ${off} 떨어져 있습니다.`
  }
  return (
    <FrictionFigure label="랜드마크까지의 거리로 로봇의 위치 구하기">
      <RadioChoices
        name={`${id}-count`}
        label="랜드마크"
        value={count}
        options={counts}
        onChange={setCount}
      />
      <RadioChoices
        name={`${id}-error`}
        label="거리 1의 오차"
        value={error}
        options={errors}
        onChange={setError}
      />
      <div className="layout">
        <div>
          <RangeMap
            scene={scene}
            label={`위에서 본 지도. 로봇은 (${fmt(X, 1)}, ${fmt(y, 1)})에 있고 랜드마크 ${shown}개까지의 거리를 반지름으로 원을 그렸습니다. ${summary}`}
          />
          <RangeField
            id={`${id}-y`}
            label="로봇의 y 좌표"
            value={y}
            min={0.1}
            max={3}
            step={0.1}
            display={`${fmt(y, 1)} m`}
            onChange={setY}
          />
        </div>
        <div>
          <Closeup
            scene={scene}
            label={`로봇 둘레를 8배로 확대한 그림. ${fix && wrong ? `구한 위치는 로봇에서 ${off} 떨어져 있습니다.` : fix ? "원들이 로봇의 자리에서 만납니다." : "두 원이 만나지 않습니다."}`}
          />
          <Legend
            items={[
              { tone: "normal", label: "거리 1의 원", shape: "line" },
              { tone: "tangent", label: "거리 2의 원", shape: "line" },
              ...(shown === 3
                ? [
                    {
                      tone: "cone",
                      label: "거리 3의 원",
                      shape: "line",
                    } as const,
                  ]
                : []),
              { tone: "force", label: "구한 위치", shape: "line" },
            ]}
          />
          <Verdict tone={tone}>{summary}</Verdict>
          <Values
            items={[
              [
                "잰 거리",
                `${distances
                  .slice(0, shown)
                  .map((d) => fmt(d))
                  .join(", ")} m`,
              ],
              ["원 1과 원 2가 엇갈리는 각", `${fmt(crossing / DEG, 1)}°`],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: start;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
