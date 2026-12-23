"use client"

/**
 * Lesson 12, the EKF section. Slides 7 to 10 of the UC Berkeley CS 287 deck on the EKF
 * and the UKF (EKF_UKF.pdf, fall 2013) pass a normal distribution through a curve and
 * through its tangent. The slides give neither the function nor its numbers, so this
 * figure does the same with the range h(x) = sqrt((x - 5)^2 + 1) of the lesson.
 *
 * The position runs along the bottom and the range up the side, so a position goes up
 * to the curve or the tangent and then right to its range. The math is
 * range-distribution.ts, tested against quadgk in Octave; this file draws and formats.
 */

import { useId, useState } from "react"

import { markerRange, normalDensity } from "@workspace/kinematics"
import {
  LEAST_RANGE,
  curveDensity,
  curveMoments,
  markerSlope,
  markerTangent,
  normalBelow,
  tangentMoments,
  type Moments,
} from "@workspace/kinematics/range-distribution"

import { RangeField, Verdict, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const SOURCE = {
  name: "UC Berkeley CS 287 2013년 가을 EKF, UKF 강의 7~10쪽",
  href: "https://people.eecs.berkeley.edu/~pabbeel/cs287-fa13/slides/EKF_UKF.pdf#page=7",
}

/** The predicted position of the lesson: 4 m with a variance of 1 m². */
const START = { mean: 4, sd: 1 }

const percent = (p: number) => (p === 0 ? "0%" : `${fmt(100 * p, 1)}%`)

/* --------------------------------- Drawing -------------------------------- */

const WIDTH = 346
const HEIGHT = 284
/** Positions 0 to 10 m along the bottom, ranges -1 to 5.2 m up the side. */
const PLOT = { left: 26, right: 186, top: 26, bottom: 206 }
const LOW = -1
const HIGH = 5.2
/** The densities of the range stand to the right of this line. */
const SIDE = { left: 196, right: 286 }
/** Mean and standard deviation of the curve's and of the tangent's distribution. */
const BARS = { curve: 302, tangent: 332 }
/** The density of the position stands on this line. */
const BASE = 260
const BELL = 42

const px = (x: number) => PLOT.left + ((PLOT.right - PLOT.left) * x) / 10
const py = (y: number) =>
  PLOT.bottom - ((PLOT.bottom - PLOT.top) * (y - LOW)) / (HIGH - LOW)

const POSITIONS = Array.from({ length: 201 }, (_, i) => i / 20)
const RANGES = Array.from({ length: 311 }, (_, i) => LOW + i / 50)
/** How many of them, from the lowest up to 1 m, are too short to be read. */
const SHORT = 101
/** Distances from the marker along the corridor; a range of 5.2 m is at 5.1 m. */
const OFFSETS = Array.from({ length: 255 }, (_, i) => (i + 1) / 50)

function Drawing({
  mean,
  sd,
  curve,
  tangent,
  label,
}: {
  mean: number
  sd: number
  curve: Moments
  tangent: Moments
  label: string
}) {
  const at = markerRange(mean)
  const slope = markerSlope(mean)
  // The tangent from one side of the plot to the other, or to its lower edge.
  const ends = [0, 10].map((x): [number, number] => {
    const y = markerTangent(x, mean)
    return y >= LOW ? [x, y] : [mean + (LOW - at) / slope, LOW]
  })
  // The right edge is a density of 0.7 / sd: a normal distribution fills 57 % of it.
  const most = 0.7 / Math.sqrt(curve.variance)
  const dx = (density: number) =>
    SIDE.left + (SIDE.right - SIDE.left) * Math.min(1, density / most)
  const outline = OFFSETS.map((s) => ({
    y: markerRange(5 + s),
    density: curveDensity(s, mean, sd),
  }))
  // Next to a range of 1 m the density has no upper limit and leaves the drawing.
  const inside = outline.filter(({ density }) => density < most)
  const cut = inside.length < outline.length
  const level = tangent.variance === 0
  const short = normalBelow(LEAST_RANGE, tangent)
  const bellOfTangent = RANGES.map((y): [number, number] => [
    dx(normalDensity(y, tangent.mean, tangent.variance)),
    py(y),
  ])
  const bell = (x: number) =>
    BASE - BELL * Math.exp(-(((x - mean) / sd) ** 2) / 2)
  // The name of the tangent stands on its outer side, just above a range of 0.
  const rising = slope > 0
  const nameAt: [number, number] = level
    ? [8.6, 0.55]
    : [mean + (0.25 - at) / slope, 0.25]
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={label}
      fontSize={13}
    >
      {[0, 2, 4, 6, 8, 10].map((x) => (
        <g key={x}>
          <line
            className="grid"
            {...svgLine([px(x), PLOT.top], [px(x), BASE])}
          />
          <text x={svgNum(px(x))} y={BASE + 16} textAnchor="middle">
            {x}
          </text>
        </g>
      ))}
      {[-1, 0, 1, 2, 3, 4, 5].map((y) => (
        <g key={y}>
          <line
            className={y === 0 ? "zero" : "grid"}
            {...svgLine([PLOT.left, py(y)], [SIDE.right, py(y)])}
          />
          <text x={PLOT.left - 5} y={svgNum(py(y) + 4.5)} textAnchor="end">
            {y < 0 ? `−${-y}` : y}
          </text>
        </g>
      ))}

      <polygon
        className="input"
        points={svgPoints([
          [px(0), BASE],
          ...POSITIONS.map((x): [number, number] => [px(x), bell(x)]),
          [px(10), BASE],
        ])}
      />
      <polyline
        className="guide"
        points={svgPoints([
          [px(mean), BASE],
          [px(mean), py(at)],
          [BARS.tangent, py(at)],
        ])}
      />

      <polygon
        className="curve-area"
        points={svgPoints([
          [SIDE.left, py(LEAST_RANGE)],
          ...outline.map(({ y, density }): [number, number] => [
            dx(density),
            py(y),
          ]),
          [SIDE.left, py(HIGH)],
        ])}
      />
      <polyline
        className="curve-edge"
        points={svgPoints([
          ...(cut
            ? ([[SIDE.right, py(inside[0]!.y)]] as [number, number][])
            : []),
          ...inside.map(({ y, density }): [number, number] => [
            dx(density),
            py(y),
          ]),
        ])}
      />
      <line
        className="curve-edge"
        {...svgLine(
          [SIDE.left, py(LEAST_RANGE)],
          [dx(outline[0]!.density), py(LEAST_RANGE)]
        )}
      />
      {cut && (
        <polygon
          className="onward"
          points={svgPoints([
            [SIDE.right + 7, py(LEAST_RANGE) - 1],
            [SIDE.right + 1, py(LEAST_RANGE) - 5],
            [SIDE.right + 1, py(LEAST_RANGE) + 3],
          ])}
        />
      )}
      {level ? (
        <line
          className="tangent"
          {...svgLine([SIDE.left, py(at)], [SIDE.right, py(at)])}
        />
      ) : (
        <>
          <polygon
            className="tangent-short"
            points={svgPoints([
              [SIDE.left, py(LOW)],
              ...bellOfTangent.slice(0, SHORT),
              [SIDE.left, py(LEAST_RANGE)],
            ])}
          />
          <polyline className="tangent" points={svgPoints(bellOfTangent)} />
        </>
      )}
      {short >= 0.0005 && (
        <text x={SIDE.right} y={svgNum(py(0.35) + 4.5)} textAnchor="end">
          {percent(short)}
        </text>
      )}
      <line
        className="zero"
        {...svgLine([SIDE.left, PLOT.top], [SIDE.left, PLOT.bottom])}
      />

      <polyline
        className="curve"
        points={svgPoints(
          POSITIONS.map((x): [number, number] => [px(x), py(markerRange(x))])
        )}
      />
      <line
        className="tangent"
        {...svgLine(
          [px(ends[0]![0]), py(ends[0]![1])],
          [px(ends[1]![0]), py(ends[1]![1])]
        )}
      />
      <circle className="touch" {...svgCircle([px(mean), py(at)], 3.5)} />

      {(["curve", "tangent"] as const).map((name) => {
        const { mean: middle, variance } = name === "curve" ? curve : tangent
        const spread = Math.sqrt(variance)
        const x = BARS[name]
        const y = py(middle)
        return (
          <g key={name} className={`bar ${name}-bar`}>
            <line
              {...svgLine([x, py(middle - spread)], [x, py(middle + spread)])}
            />
            {name === "curve" ? (
              <circle {...svgCircle([x, y], 5)} />
            ) : (
              <polygon
                points={svgPoints([
                  [x, y - 6.5],
                  [x + 6.5, y],
                  [x, y + 6.5],
                  [x - 6.5, y],
                ])}
              />
            )}
            <text x={x} y={16} textAnchor="middle">
              {name === "curve" ? "곡선" : "접선"}
            </text>
          </g>
        )
      })}

      <text className="name" x={2} y={16}>
        거리 (m)
      </text>
      <text className="name" x={SIDE.left} y={16}>
        거리의 분포
      </text>
      <text className="name" x={SIDE.left} y={BASE - 14}>
        위치의 분포
      </text>
      <text className="name" x={SIDE.left + 8} y={BASE + 16}>
        위치 x (m)
      </text>
      <text
        className="halo"
        x={svgNum(px(5))}
        y={svgNum(py(4.1))}
        textAnchor="middle"
      >
        곡선 h(x)
      </text>
      <text
        className="halo"
        x={svgNum(px(nameAt[0]) + (level ? 0 : rising ? -6 : 6))}
        y={svgNum(py(nameAt[1]) + 4.5)}
        textAnchor={level ? "middle" : rising ? "end" : "start"}
      >
        접선
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          height: auto;
          max-width: 28rem;
          margin: 0 auto;
          font-variant-numeric: tabular-nums;
        }
        text {
          fill: currentColor;
        }
        .name {
          font-weight: 600;
        }
        .halo {
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 12%, transparent);
        }
        .zero {
          stroke: var(--fr-muted);
        }
        .guide {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.25px;
          stroke-dasharray: 2 3;
        }
        .input {
          fill: color-mix(in srgb, currentColor 22%, transparent);
          stroke: currentColor;
          stroke-width: 1.5px;
          stroke-linejoin: round;
        }
        .curve {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
        .curve-area {
          fill: color-mix(in srgb, var(--fr-accent) 28%, transparent);
        }
        .curve-edge {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
          stroke-linejoin: round;
        }
        .onward {
          fill: var(--fr-accent);
        }
        .tangent-short {
          fill: color-mix(in srgb, var(--fr-tangent) 32%, transparent);
        }
        .tangent {
          fill: none;
          stroke: var(--fr-tangent);
          stroke-width: 2.25px;
          stroke-dasharray: 6 3;
        }
        .touch {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 1.75px;
        }
        .bar line {
          stroke-width: 6px;
          stroke-linecap: round;
          stroke-opacity: 0.45;
        }
        .bar circle,
        .bar polygon {
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .curve-bar line {
          stroke: var(--fr-accent);
        }
        .curve-bar circle {
          fill: var(--fr-accent);
        }
        .tangent-bar line {
          stroke: var(--fr-tangent);
        }
        .tangent-bar polygon {
          fill: var(--fr-tangent);
        }
      `}</style>
    </svg>
  )
}

/* --------------------------------- Readouts -------------------------------- */

function Table({ curve, tangent }: { curve: Moments; tangent: Moments }) {
  const rows = [
    ["평균 (m)", fmt(curve.mean, 3), fmt(tangent.mean, 3)],
    ["분산 (m²)", fmt(curve.variance, 3), fmt(tangent.variance, 3)],
    [
      "1 m보다 짧을 확률",
      percent(0),
      percent(normalBelow(LEAST_RANGE, tangent)),
    ],
  ]
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">예상 거리</th>
          <th scope="col">
            <span className="mark curve" />
            곡선
          </th>
          <th scope="col">
            <span className="mark tangent" />
            접선
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...values]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {values.map((value, i) => (
              <td key={i}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
      <style jsx>{`
        table {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-variant-numeric: tabular-nums;
        }
        tr,
        th,
        td {
          border: 0;
          background: none;
        }
        th,
        td {
          padding: 0.25rem 0;
          text-align: right;
        }
        th {
          color: inherit;
          font-weight: 400;
        }
        th:first-child {
          text-align: left;
        }
        thead th {
          border-bottom: 1px solid var(--fr-border);
          font-weight: 600;
        }
        .mark {
          display: inline-block;
          width: 0.6rem;
          height: 0.6rem;
          margin-right: 0.35rem;
        }
        .curve {
          border-radius: 50%;
          background: var(--fr-accent);
        }
        .tangent {
          background: var(--fr-tangent);
          transform: rotate(45deg);
        }
      `}</style>
    </table>
  )
}

function verdict(curve: Moments, tangent: Moments): string {
  const gap = fmt(curve.mean - tangent.mean, 2)
  if (tangent.variance === 0)
    return `접선이 수평이어서 접선으로 구한 거리는 퍼지지 않습니다. 평균도 ${gap} m 더 짧습니다.`
  if (gap === "0.00") return "두 평균의 차이가 0.005 m보다 작습니다."
  return `접선으로 구한 평균이 ${gap} m 더 짧습니다.`
}

/* ---------------------------------- Widget --------------------------------- */

export function RangeDistribution() {
  const id = useId()
  const [{ mean, sd }, setInput] = useState(START)
  const curve = curveMoments(mean, sd)
  const tangent = tangentMoments(mean, sd)
  return (
    <RebuiltFigure
      label="위치의 분포를 곡선과 접선에 통과시키는 그림"
      title="위치의 분포를 곡선과 접선에 통과시키기"
      source={SOURCE}
      note="원본은 함수의 식을 적지 않았습니다. 이 그림은 수업의 거리 함수와 수업에서 정한 평균, 표준편차로 계산했습니다."
    >
      <div className="layout">
        <div className="controls">
          <RangeField
            id={`${id}-sd`}
            label="위치의 표준편차"
            value={sd}
            min={0.1}
            max={1.5}
            step={0.1}
            display={`${fmt(sd, 1)} m`}
            onChange={(value) => setInput((s) => ({ ...s, sd: value }))}
          />
          <RangeField
            id={`${id}-mean`}
            label="위치의 평균"
            value={mean}
            min={3}
            max={7}
            step={0.5}
            display={`${fmt(mean, 1)} m`}
            onChange={(value) => setInput((s) => ({ ...s, mean: value }))}
          />
        </div>
        <div className="drawing">
          <Drawing
            mean={mean}
            sd={sd}
            curve={curve}
            tangent={tangent}
            label={`가로축은 위치, 세로축은 랜드마크까지의 거리입니다. 위치의 평균은 ${fmt(mean, 1)} m, 표준편차는 ${fmt(sd, 1)} m입니다. 곡선으로 구한 거리의 평균은 ${fmt(curve.mean, 3)} m, 분산은 ${fmt(curve.variance, 3)} m²입니다. 접선으로 구한 거리의 평균은 ${fmt(tangent.mean, 3)} m, 분산은 ${fmt(tangent.variance, 3)} m²입니다.`}
          />
        </div>
        <div className="readout">
          <Verdict tone="neutral">{verdict(curve, tangent)}</Verdict>
          <Table curve={curve} tangent={tangent} />
          <p className="hint">
            오른쪽 두 막대의 점은 평균이고 양 끝은 평균에서 표준편차만큼 떨어진
            거리입니다.
          </p>
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.75rem 1.25rem;
        }
        .layout > div {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
            grid-template-rows: auto 1fr;
          }
          .drawing {
            grid-column: 1;
            grid-row: 1 / span 2;
          }
          .controls,
          .readout {
            grid-column: 2;
          }
        }
        .controls {
          container-type: inline-size;
        }
        .hint {
          margin: 0.6rem 0 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
          line-height: 1.55;
        }
      `}</style>
    </RebuiltFigure>
  )
}
