"use client"

/**
 * A robot on a ramp computes its tilt from an accelerometer that is wrong by 0.01 g. The
 * reader changes the tilt and the formula and reads, on a magnified piece of the circle of
 * radius 1 g with a degree scale, how far the computed angle lands from the true one.
 */

import { useId, useState } from "react"
import {
  DEG,
  tiltEstimate,
  tiltReading,
  type TiltFormula,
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
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Point = [number, number]

const PRESETS = ["0", "60", "80", "82", "90"] as const
const ERRORS = [
  { value: "plus", label: "+0.01 g", error: 0.01 },
  { value: "minus", label: "−0.01 g", error: -0.01 },
] as const
const FORMULAS: { value: TiltFormula; label: string }[] = [
  { value: "arcsin", label: "한 축 (arcsin)" },
  { value: "atan2", label: "두 축 (atan2)" },
]

const minus = (text: string) => text.replace("-", "−")
const signed = (value: number, digits = 2) =>
  minus((value > 0 ? "+" : "") + fmt(value, digits))

/* ------------------------------ Side view and overview ------------------------------ */

const GROUND = 126
const PIVOT: Point = [64, GROUND]
/** Origin and radius (the pixels of 1 g) of the overview of the two readings. */
const O: Point = [226, GROUND]
const R = 92
/** The magnified picture shows the readings 16 times larger than the overview. */
const ZOOM = 16
const SCALE = R * ZOOM
const WIDTH = 340
const HEIGHT = 184

function Overview({
  tilt,
  centre,
  label,
}: {
  tilt: number
  centre: Point
  label: string
}) {
  const [c, s] = [Math.cos(tilt), Math.sin(tilt)]
  // Screen directions: along the ramp, out of it, and straight up.
  const along: Point = [c, -s]
  const out: Point = [-s, -c]
  const top: Point = [PIVOT[0] + 108 * along[0], PIVOT[1] + 108 * along[1]]
  const body: Point = [
    PIVOT[0] + 54 * along[0] + 13 * out[0],
    PIVOT[1] + 54 * along[1] + 13 * out[1],
  ]
  const from = (p: Point, d: Point, length: number): Point => [
    p[0] + length * d[0],
    p[1] + length * d[1],
  ]
  const corners = (
    [
      [-22, -8],
      [22, -8],
      [22, 8],
      [-22, 8],
    ] as Point[]
  ).map(([a, b]): Point => from(from(body, along, a), out, b))
  const wheels = [-13, 13].map((a) => from(from(body, along, a), out, -9))
  const xAxis = arrow(body, from(body, along, 36), 7)
  const zAxis = arrow(body, from(body, out, 36), 7)
  const up = arrow(body, [body[0], body[1] - 44], 8)
  const tip: Point = [O[0] + R * c, O[1] - R * s]
  const reading = arrow(O, tip, 8)
  const quarter = Array.from({ length: 46 }, (_, i): Point => [
    O[0] + R * Math.cos(2 * i * DEG),
    O[1] - R * Math.sin(2 * i * DEG),
  ])
  const pieces = Math.max(1, Math.ceil(tilt / DEG / 3))
  const wedge = Array.from({ length: pieces + 1 }, (_, i): Point => {
    const a = (tilt * i) / pieces
    return [PIVOT[0] + 24 * Math.cos(a), PIVOT[1] - 24 * Math.sin(a)]
  })
  const box = {
    x: svgNum(O[0] + R * centre[0] - WIDTH / ZOOM / 2),
    y: svgNum(O[1] - R * centre[1] - HEIGHT / ZOOM / 2),
    width: svgNum(WIDTH / ZOOM),
    height: svgNum(HEIGHT / ZOOM),
  }
  return (
    <svg viewBox="0 0 340 150" role="img" aria-label={label}>
      <line className="ground" {...svgLine([6, GROUND], [176, GROUND])} />
      <line className="ramp" {...svgLine(PIVOT, top)} />
      <polyline className="thin" points={svgPoints(wedge)} />
      {wheels.map((wheel, i) => (
        <circle key={i} className="wheel" {...svgCircle(wheel, 4.5)} />
      ))}
      <polygon className="body" points={svgPoints(corners)} />
      {up && (
        <g className="up">
          <line {...up.line} />
          <polygon points={up.head} />
        </g>
      )}
      {xAxis && (
        <g className="x">
          <line {...xAxis.line} />
          <polygon points={xAxis.head} />
        </g>
      )}
      {zAxis && (
        <g className="z">
          <line {...zAxis.line} />
          <polygon points={zAxis.head} />
        </g>
      )}
      <text
        className="x-name"
        {...textAt(from(body, along, 45))}
        textAnchor="middle"
      >
        x
      </text>
      <text
        className="z-name"
        {...textAt(from(body, out, 45))}
        textAnchor="middle"
      >
        z
      </text>
      <text x="6" y="146">
        기울어진 각도 {fmt(tilt / DEG, 0)}°
      </text>

      <polyline className="thin dashed" points={svgPoints(quarter)} />
      <line className="axis" {...svgLine(O, [O[0] + R + 10, O[1]])} />
      <line className="axis" {...svgLine(O, [O[0], O[1] - R - 10])} />
      <line className="drop" {...svgLine(tip, [tip[0], O[1]])} />
      <line className="drop" {...svgLine(tip, [O[0], tip[1]])} />
      <line className="z-bar" {...svgLine(O, [tip[0], O[1]])} />
      <line className="x-bar" {...svgLine(O, [O[0], tip[1]])} />
      {reading && (
        <g className="up">
          <line {...reading.line} />
          <polygon points={reading.head} />
        </g>
      )}
      <rect className="window" {...box} />
      <text className="z-name" x={O[0] + R / 2} y="146" textAnchor="middle">
        z축 값
      </text>
      <text x={O[0] + R} y="146" textAnchor="middle">
        1 g
      </text>
      <text
        className="x-name"
        x={O[0] - 14}
        y={O[1] - R / 2 + 4}
        textAnchor="end"
      >
        x축 값
      </text>
      <text x={O[0] - 14} y={O[1] - R + 4} textAnchor="end">
        1 g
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
        .ground {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .ramp {
          stroke: currentColor;
          stroke-width: 2.5px;
          stroke-linecap: round;
        }
        .thin {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .dashed {
          stroke-dasharray: 4 4;
        }
        .body {
          fill: var(--fr-body);
          stroke: currentColor;
          stroke-width: 1.5px;
          stroke-linejoin: round;
        }
        .wheel {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .up line {
          stroke: var(--fr-weight);
          stroke-width: 3px;
        }
        .up polygon {
          fill: var(--fr-weight);
        }
        .x line {
          stroke: var(--fr-tangent);
          stroke-width: 2px;
        }
        .x polygon,
        .x-name {
          fill: var(--fr-tangent);
        }
        .z line {
          stroke: var(--fr-normal);
          stroke-width: 2px;
        }
        .z polygon,
        .z-name {
          fill: var(--fr-normal);
        }
        .x-name,
        .z-name {
          font-weight: 600;
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .drop {
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 2 3;
        }
        .x-bar {
          stroke: var(--fr-tangent);
          stroke-width: 4px;
        }
        .z-bar {
          stroke: var(--fr-normal);
          stroke-width: 4px;
        }
        .window {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

/** x and y of a text whose middle sits at the point. */
function textAt([x, y]: Point) {
  return { x: svgNum(x), y: svgNum(y + 4.5) }
}

/* ------------------------------ The magnified circle ------------------------------ */

/** The middle of the magnified window in the plane (z value, x value), in g. */
function windowCentre(points: Point[]): Point {
  const zs = points.map((p) => p[0])
  const xs = points.map((p) => p[1])
  return [
    (Math.min(...zs) + Math.max(...zs)) / 2,
    (Math.min(...xs) + Math.max(...xs)) / 2,
  ]
}

function Magnified({
  tilt,
  formula,
  centre,
  measured,
  estimate,
  label,
}: {
  tilt: number
  formula: TiltFormula
  centre: Point
  measured: Point
  estimate: number | null
  label: string
}) {
  const at = ([z, x]: Point): Point => [
    WIDTH / 2 + SCALE * (z - centre[0]),
    HEIGHT / 2 - SCALE * (x - centre[1]),
  ]
  const on = (angle: number, radius = 1): Point =>
    at([radius * Math.cos(angle), radius * Math.sin(angle)])
  const truth = on(tilt)
  const read = at(measured)
  const found = estimate === null ? null : on(estimate)
  // The piece of the circle that the window can show, in whole degrees.
  const middle = Math.round(Math.atan2(centre[1], centre[0]) / DEG)
  const degrees = Array.from({ length: 31 }, (_, i) => middle - 15 + i)
  const circle = Array.from({ length: 121 }, (_, i) =>
    on((middle - 15 + i / 4) * DEG)
  )
  const between =
    estimate === null
      ? null
      : Array.from({ length: 25 }, (_, i) =>
          on(tilt + ((estimate - tilt) * i) / 24)
        )
  // The construction line of the formula.
  let guide: [Point, Point]
  if (formula === "atan2") {
    const length = Math.hypot(measured[0], measured[1])
    const unit: Point = [measured[0] / length, measured[1] / length]
    const far = 1 + 16 / SCALE
    guide = [
      at([unit[0] * (1 - 260 / SCALE), unit[1] * (1 - 260 / SCALE)]),
      at([unit[0] * Math.max(far, length), unit[1] * Math.max(far, length)]),
    ]
  } else if (found) {
    guide = [read, found]
  } else {
    // No crossing: the line runs above the top of the circle.
    guide = [
      [read[0] + 16, read[1]],
      [at([-0.03, 0])[0], read[1]],
    ]
  }
  const shaft: [Point, Point] = [on(tilt, 1 - 260 / SCALE), truth]
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <line className="shaft" {...svgLine(...shaft)} />
      <polyline className="circle" points={svgPoints(circle)} />
      {degrees.map((degree) => {
        const long = degree % 5 === 0
        return (
          <g key={degree}>
            <line
              className="tick"
              {...svgLine(
                on(degree * DEG),
                on(degree * DEG, 1 + (long ? 11 : 7) / SCALE)
              )}
            />
            {degree % 2 === 0 && (
              <text
                {...textAt(on(degree * DEG, 1 + 27 / SCALE))}
                textAnchor="middle"
              >
                {minus(String(degree))}°
              </text>
            )}
          </g>
        )
      })}
      {between && <polyline className="off" points={svgPoints(between)} />}
      <line className="guide" {...svgLine(...guide)} />
      <line className="error" {...svgLine(truth, read)} />
      <circle className="truth" {...svgCircle(truth, 5)} />
      {found && <circle className="found" {...svgCircle(found, 7.5)} />}
      <circle className="read" {...svgCircle(read, 4)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0 auto;
          border: 1.5px solid var(--fr-accent);
          border-radius: 0.375rem;
        }
        text {
          fill: var(--fr-muted);
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        polyline {
          fill: none;
        }
        .shaft {
          stroke: var(--fr-weight);
          stroke-width: 3px;
        }
        .circle {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .tick {
          stroke: currentColor;
          stroke-width: 1px;
        }
        .off {
          stroke: var(--fr-accent);
          stroke-width: 5px;
          stroke-linecap: round;
        }
        .guide {
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
          stroke-dasharray: 5 4;
        }
        .error {
          stroke: var(--fr-slip);
          stroke-width: 3px;
        }
        .truth {
          fill: var(--fr-weight);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .read {
          fill: var(--fr-slip);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .found {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
      `}</style>
    </svg>
  )
}

export function TiltSensor() {
  const id = useId()
  const [degrees, setDegrees] = useState(80)
  const [sign, setSign] = useState<(typeof ERRORS)[number]["value"]>("plus")
  const [formula, setFormula] = useState<TiltFormula>("arcsin")
  const error = ERRORS.find((item) => item.value === sign)!.error
  const tilt = degrees * DEG
  const { along, across, estimate, off } = tiltEstimate(tilt, error, formula)
  const clean = tiltReading(tilt)
  const measured: Point = [across, along]
  const found: Point[] =
    estimate === null ? [] : [[Math.cos(estimate), Math.sin(estimate)]]
  const centre = windowCentre([[clean.across, clean.along], measured, ...found])
  const name = formula === "arcsin" ? "arcsin은" : "atan2는"
  const angle = `${fmt(degrees, 0)}°`
  const verdict =
    estimate === null
      ? `x축이 읽은 값이 ${fmt(along, 4)} g입니다. 사인이 1보다 큰 각도는 없어서 arcsin은 각도를 내지 못합니다.`
      : Math.abs(off! / DEG) < 0.005
        ? `${name} ${minus(fmt(estimate / DEG))}°라고 계산합니다. 실제 각도 ${angle}와 같습니다.`
        : `실제로는 ${angle}인데 ${name} ${minus(fmt(estimate / DEG))}°라고 계산합니다. 오차는 ${signed(off! / DEG)}°입니다.`
  return (
    <FrictionFigure label="가속도계 값으로 기울어진 각도 구하기">
      <RangeField
        id={`${id}-tilt`}
        label="기울어진 각도"
        value={degrees}
        min={0}
        max={90}
        step={1}
        display={angle}
        onChange={setDegrees}
      />
      <Choices
        label="바로 가기"
        value={PRESETS.find((value) => Number(value) === degrees) ?? null}
        options={PRESETS.map((value) => ({ value, label: `${value}°` }))}
        onChange={(value) => setDegrees(Number(value))}
      />
      <Choices
        label="x축 값의 오차"
        value={sign}
        options={ERRORS}
        onChange={setSign}
      />
      <Choices
        label="각도를 구하는 식"
        value={formula}
        options={FORMULAS}
        onChange={setFormula}
      />
      <div className="layout">
        <div>
          <Overview
            tilt={tilt}
            centre={centre}
            label={`${angle} 기울어진 경사로에 선 로봇과, 가속도계의 두 축이 읽는 값을 반지름 1 g인 원에 그린 그림. x축 값은 ${fmt(clean.along, 4)} g, z축 값은 ${fmt(clean.across, 4)} g입니다.`}
          />
          <p className="caption">
            파란 네모 칸을 16배로 키웠습니다. 눈금 한 칸은 1°입니다.
          </p>
          <Magnified
            tilt={tilt}
            formula={formula}
            centre={centre}
            measured={measured}
            estimate={estimate}
            label={`반지름 1 g인 원에서 ${angle} 둘레를 키운 그림. ${verdict}`}
          />
          <Legend
            items={[
              { tone: "weight", label: "실제 화살표의 끝" },
              { tone: "slip", label: "센서가 읽은 값" },
              { tone: "accent", label: "식이 계산한 각도", shape: "dash" },
              { tone: "accent", label: "각도의 오차", shape: "line" },
            ]}
          />
        </div>
        <div>
          <Verdict tone={estimate === null ? "slip" : "neutral"}>
            {verdict}
          </Verdict>
          <Values
            items={[
              ["x축이 읽은 값", `${minus(fmt(along, 4))} g`],
              ["오차가 없을 때의 x축 값", `${fmt(clean.along, 4)} g`],
              ["z축이 읽은 값", `${fmt(across, 4)} g`],
              [
                "계산한 각도",
                estimate === null
                  ? "각도 없음"
                  : `${minus(fmt(estimate / DEG))}°`,
              ],
              ["각도의 오차", off === null ? "없음" : `${signed(off / DEG)}°`],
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
