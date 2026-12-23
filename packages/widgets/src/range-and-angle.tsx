"use client"

/**
 * A robot knows its distance to one landmark and the angle under which it sees a second one
 * beside it. The map gives the distance between the landmarks. The reader changes that distance
 * and counts the places where the second landmark can be: none, one or two.
 */

import { useId, useState } from "react"
import {
  rangeAndAngle,
  sightCrossings,
  type Point,
} from "@workspace/kinematics/triangulation"
import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum } from "./svg-number"

const R1 = 5
const RHO = 30 * DEG
const SCALE = 29
const presets = ["2.4", "2.5", "2.6", "3", "5"] as const

const at = ([x, y]: Point): Point => [42 + SCALE * x, 150 - SCALE * y]
const first: Point = [R1 * Math.cos(RHO), R1 * Math.sin(RHO)]

function Sight({
  between,
  found,
  label,
}: {
  between: number
  found: number[]
  label: string
}) {
  const robot = at([0, 0])
  const landmark = at(first)
  const foot = at([first[0], 0])
  // The crossing behind the robot, where the robot does not look.
  const behind = sightCrossings(R1, RHO, between)[0] ?? 1
  const arc = at([1.1 * Math.cos(RHO), 1.1 * Math.sin(RHO)])
  return (
    <svg viewBox="0 0 340 196" role="img" aria-label={label}>
      <line className="back" {...svgLine([0, robot[1]], robot)} />
      <line className="sight" {...svgLine(robot, [340, robot[1]])} />
      <circle className="reach" {...svgCircle(landmark, SCALE * between)} />
      <line className="height" {...svgLine(landmark, foot)} />
      <line className="known" {...svgLine(robot, landmark)} />
      <path
        className="angle"
        d={`M${svgNum(robot[0] + 1.1 * SCALE)} ${robot[1]}A${svgNum(1.1 * SCALE)} ${svgNum(1.1 * SCALE)} 0 0 0 ${svgNum(arc[0])} ${svgNum(arc[1])}`}
      />
      {found.map((range) => (
        <line
          key={range}
          className="spoke"
          {...svgLine(landmark, at([range, 0]))}
        />
      ))}
      {behind < -0.01 && (
        <path
          className="cross"
          d={`M${svgNum(at([behind, 0])[0] - 4)} ${robot[1] - 4}l8 8m0 -8l-8 8`}
        />
      )}
      <rect
        className="mark"
        x={svgNum(landmark[0] - 5)}
        y={svgNum(landmark[1] - 5)}
        width="10"
        height="10"
      />
      <text
        className="halo strong"
        x={svgNum(landmark[0])}
        y={svgNum(landmark[1] - 11)}
        textAnchor="middle"
      >
        랜드마크 1
      </text>
      <text className="halo" x="88" y="100" textAnchor="end">
        5 m
      </text>
      <text className="halo" x="80" y="144">
        30°
      </text>
      <text
        className="halo note"
        x={svgNum(foot[0] + 6)}
        y={svgNum((landmark[1] + foot[1]) / 2 + 12)}
      >
        2.5 m
      </text>
      {found.map((range) => {
        const [x, y] = at([range, 0])
        return (
          <g key={range}>
            <circle className="place" {...svgCircle([x, y], 6.5)} />
            <text
              className="halo strong"
              x={svgNum(Math.min(x, 312))}
              y={y + 22}
              textAnchor="middle"
            >
              {fmt(range)} m
            </text>
          </g>
        )
      })}
      <circle className="robot" {...svgCircle(robot, 4.5)} />
      <text className="halo strong" x="6" y={robot[1] + 40}>
        로봇
      </text>
      <text className="halo note" x="334" y={robot[1] + 40} textAnchor="end">
        랜드마크 2가 보이는 방향 →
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
          font-variant-numeric: tabular-nums;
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
        .note {
          fill: var(--fr-muted);
          font-size: 13px;
        }
        .sight {
          stroke: var(--fr-normal);
          stroke-width: 2;
        }
        .back {
          stroke: var(--fr-faint);
          stroke-dasharray: 3 4;
        }
        .known {
          stroke: currentColor;
          stroke-width: 2;
        }
        .height {
          stroke: var(--fr-muted);
          stroke-dasharray: 4 4;
        }
        .angle {
          fill: none;
          stroke: currentColor;
        }
        .reach {
          fill: none;
          stroke: var(--fr-tangent);
          stroke-width: 2;
        }
        .spoke {
          stroke: var(--fr-tangent);
          stroke-width: 1.5;
          stroke-dasharray: 5 3;
        }
        .cross {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.5;
        }
        .mark {
          fill: currentColor;
        }
        .robot {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5;
        }
        .place {
          fill: var(--fr-gap);
          stroke: var(--fr-force);
          stroke-width: 2.5;
        }
      `}</style>
    </svg>
  )
}

export function RangeAndAngle() {
  const id = useId()
  const [between, setBetween] = useState(3)
  const found = rangeAndAngle(R1, RHO, between)
  const preset = presets.find((value) => Number(value) === between) ?? null
  const touches = found.length === 1 && between < R1
  let tone: "stick" | "slip" | "neutral" = "neutral"
  let summary: string
  if (found.length === 0) {
    tone = "slip"
    summary =
      "원이 시선에 닿지 않습니다. 세 값에 모두 맞는 자리가 없으므로 지도나 측정 가운데 하나가 틀렸습니다."
  } else if (found.length === 2) {
    summary = `랜드마크 2는 ${fmt(found[0]!)} m 앞에 있을 수도, ${fmt(found[1]!)} m 앞에 있을 수도 있습니다. 두 자리 모두 세 값에 맞습니다.`
  } else if (touches) {
    summary = `원이 시선에 한 점에서 닿습니다. 랜드마크 2는 ${fmt(found[0]!)} m 앞에 있습니다.`
  } else {
    tone = "stick"
    summary = `랜드마크 2는 ${fmt(found[0]!)} m 앞에 있습니다. 원이 시선과 만나는 다른 점은 로봇의 앞쪽에 없습니다.`
  }
  return (
    <FrictionFigure label="거리 하나와 각도 하나로 두 번째 랜드마크 찾기">
      <Choices
        label="지도의 거리 고르기"
        value={preset}
        options={presets.map((value) => ({ value, label: `${value} m` }))}
        onChange={(value) => setBetween(Number(value))}
      />
      <Sight
        between={between}
        found={found}
        label={`로봇이 본 그림. 랜드마크 1은 5 m 앞에 있고, 랜드마크 2는 그보다 30° 옆으로 보입니다. 지도에서 두 랜드마크는 ${fmt(between, 1)} m 떨어져 있습니다. ${summary}`}
      />
      <RangeField
        id={`${id}-between`}
        label="두 랜드마크 사이의 거리"
        value={between}
        min={2}
        max={6}
        step={0.1}
        display={`${fmt(between, 1)} m`}
        onChange={setBetween}
      />
      <Legend
        items={[
          {
            tone: "tangent",
            label: "랜드마크 1에서 지도의 거리만큼 떨어진 곳",
            shape: "line",
          },
          { tone: "force", label: "랜드마크 2가 있을 수 있는 자리" },
        ]}
      />
      <Verdict tone={tone}>{summary}</Verdict>
      <Values
        items={[
          ["세 값에 맞는 자리", `${found.length}곳`],
          ["랜드마크 1에서 시선까지", `${fmt(first[1])} m`],
        ]}
      />
    </FrictionFigure>
  )
}
