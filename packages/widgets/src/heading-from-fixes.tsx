"use client"

/**
 * A robot computes its direction of travel from two position fixes that each carry an error.
 * The reader changes the distance between the fixes and the size of the error and sees the fan
 * of 200 computed directions close around the true one or spread out all around.
 */

import { useId, useState } from "react"
import {
  DEG,
  PAIRS,
  TRAVEL,
  backwardsShare,
  directionRule,
  directionSpread,
  radiusInSigmas,
  sampledDirections,
  travelDirection,
} from "@workspace/kinematics/sensor-angles"
import {
  Choices,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum } from "./svg-number"

type Point = [number, number]

const PRESETS = ["2", "5", "10", "50"] as const
const SIGMAS = [
  { value: "2", label: "휴대전화 2 m" },
  { value: "0.02", label: "정밀 수신기 0.02 m" },
] as const
const WIDTH = 340
const HEIGHT = 300
const MARGIN = 24
/** The radius of the circle that holds 95 % of the fixes, in sigmas. */
const RADIUS = radiusInSigmas(0.95)

/** Degrees with one decimal, or two below one degree. */
const angle = (radians: number) =>
  `${fmt(radians / DEG, radians / DEG < 0.995 ? 2 : 1)}°`

function length(metres: number) {
  return metres < 1 ? `${fmt(100 * metres, 0)} cm` : `${fmt(metres, 0)} m`
}

function TopView({
  distance,
  sigma,
  label,
}: {
  distance: number
  sigma: number
  label: string
}) {
  const samples = sampledDirections(distance, sigma)
  const second: Point = [distance * TRAVEL[0], distance * TRAVEL[1]]
  const ends = samples.map(({ direction }): Point => [
    distance * Math.cos(direction),
    distance * Math.sin(direction),
  ])
  const rho = RADIUS * sigma
  const xs = [
    -rho,
    rho,
    second[0] - rho,
    second[0] + rho,
    ...ends.map((p) => p[0]),
  ]
  const ys = [
    -rho,
    rho,
    second[1] - rho,
    second[1] + rho,
    ...ends.map((p) => p[1]),
  ]
  const [left, right] = [Math.min(...xs), Math.max(...xs)]
  const [bottom, top] = [Math.min(...ys), Math.max(...ys)]
  const scale = Math.min(
    (WIDTH - 2 * MARGIN) / (right - left),
    (HEIGHT - 2 * MARGIN) / (top - bottom)
  )
  const at = ([x, y]: Point): Point => [
    WIDTH / 2 + scale * (x - (left + right) / 2),
    HEIGHT / 2 - scale * (y - (bottom + top) / 2),
  ]
  const first = at([0, 0])
  const goal = at(second)
  // The arrow stops at the rim of the mark of the second position.
  const reach = Math.hypot(goal[0] - first[0], goal[1] - first[1])
  const rim = Math.max(0, 1 - 10 / reach)
  const truth = arrow(
    first,
    [
      first[0] + rim * (goal[0] - first[0]),
      first[1] + rim * (goal[1] - first[1]),
    ],
    11
  )
  const bar =
    [100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02].find(
      (metres) => metres * scale <= 64
    ) ?? 0.02
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <circle className="cloud" {...svgCircle(first, rho * scale)} />
      <circle className="cloud" {...svgCircle(goal, rho * scale)} />
      {samples.map(({ backwards }, i) => (
        <line
          key={i}
          className={backwards ? "ray back" : "ray"}
          {...svgLine(first, at(ends[i]!))}
        />
      ))}
      {truth && (
        <g className="truth">
          <line {...truth.line} />
          <polygon points={truth.head} />
        </g>
      )}
      {[first, goal].map((point, i) => (
        <g key={i} className="place">
          <circle {...svgCircle(point, 9)} />
          <text
            x={svgNum(point[0])}
            y={svgNum(point[1] + 4.5)}
            textAnchor="middle"
          >
            {i + 1}
          </text>
        </g>
      ))}
      <g className="scale">
        <path d={`M10 ${HEIGHT - 16}v6h${svgNum(bar * scale)}v-6`} />
        <text x="10" y={HEIGHT - 22}>
          {length(bar)}
        </text>
      </g>
      <g className="north">
        <path d={`M${WIDTH - 16} 34V12m-5 7l5-7l5 7`} />
        <text x={WIDTH - 16} y="48" textAnchor="middle">
          북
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
          fill: var(--fr-muted);
          font-size: 13px;
        }
        .cloud {
          fill: color-mix(in srgb, var(--fr-weight) 14%, transparent);
          stroke: var(--fr-weight);
          stroke-width: 1px;
          stroke-dasharray: 4 3;
        }
        .ray {
          stroke: var(--fr-accent);
          stroke-width: 1px;
          stroke-opacity: 0.4;
        }
        .back {
          stroke: var(--fr-slip);
          stroke-opacity: 0.75;
        }
        .truth line {
          stroke: currentColor;
          stroke-width: 3px;
        }
        .truth polygon {
          fill: currentColor;
        }
        .place circle {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
        .place text {
          fill: currentColor;
          font-weight: 600;
          font-size: 12.5px;
        }
        .scale path,
        .north path {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

export function HeadingFromFixes() {
  const id = useId()
  const [distance, setDistance] = useState(5)
  const [noise, setNoise] = useState<(typeof SIGMAS)[number]["value"]>("2")
  const sigma = Number(noise)
  const spread = directionSpread(distance, sigma)
  const share = backwardsShare(distance, sigma)
  const drawn = sampledDirections(distance, sigma).filter(
    ({ backwards }) => backwards
  ).length
  const truth = travelDirection(TRAVEL[0], TRAVEL[1])
  const summary = `계산한 방향은 실제 방향에서 표준편차 ${angle(spread)}만큼 흩어집니다. 뒤쪽을 가리킬 확률은 ${fmt(100 * share, 1)} %입니다.`
  return (
    <FrictionFigure label="두 위치로 진행 방향 구하기">
      <RangeField
        id={`${id}-distance`}
        label="두 위치 사이의 거리"
        value={distance}
        min={1}
        max={100}
        step={1}
        display={`${fmt(distance, 0)} m`}
        onChange={setDistance}
      />
      <Choices
        label="바로 가기"
        value={PRESETS.find((value) => Number(value) === distance) ?? null}
        options={PRESETS.map((value) => ({ value, label: `${value} m` }))}
        onChange={(value) => setDistance(Number(value))}
      />
      <Choices
        label="위치 오차의 표준편차"
        value={noise}
        options={SIGMAS}
        onChange={setNoise}
      />
      <div className="layout">
        <div>
          <TopView
            distance={distance}
            sigma={sigma}
            label={`위에서 본 그림. 로봇이 ${fmt(distance, 0)} m 떨어진 두 위치를 지났고, 위치마다 표준편차 ${noise} m의 오차가 있습니다. ${summary}`}
          />
          <p className="caption">
            1과 2는 로봇이 실제로 있던 두 위치이고, 굵은 화살표가 실제 진행
            방향입니다.
          </p>
          <Legend
            items={[
              { tone: "weight", label: "잰 위치의 95 %가 들어가는 원" },
              { tone: "accent", label: "계산한 방향 200개", shape: "line" },
              {
                tone: "slip",
                label: "그 가운데 뒤쪽을 가리키는 것",
                shape: "line",
              },
            ]}
          />
        </div>
        <div>
          <Verdict tone="neutral">{summary}</Verdict>
          <Values
            items={[
              ["방향 오차의 표준편차", angle(spread)],
              ["어림한 값 √2·σ/d", angle(directionRule(distance, sigma))],
              ["뒤쪽을 가리킬 확률", `${fmt(100 * share, 1)} %`],
              [`그림의 ${PAIRS}개 가운데 뒤쪽`, `${drawn}개`],
              ["실제 진행 방향", `${fmt(truth / DEG)}°`],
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
        .caption {
          max-width: 27rem;
          margin: 0.35rem auto;
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
