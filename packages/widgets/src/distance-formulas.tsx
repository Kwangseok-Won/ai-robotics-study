"use client"

/**
 * A drone at a known distance from its landing pad, and that distance computed from the two
 * GPS positions with three formulas in double precision. The reader moves the drone from
 * 1 cm to 1000 km and sees the flat map fail when the drone is far and the arccos form fail
 * when it is near, because arccos can only return values that lie apart.
 */

import { useId, useState } from "react"
import {
  arccosGap,
  arccosIndex,
  arccosValue,
  stepsBelowOne,
  threeDistances,
} from "@workspace/kinematics/great-circle"
import {
  Choices,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgNum } from "./svg-number"

/** Whole powers of ten as written, so that no engine rounds them differently. */
const DECADES = [0.01, 0.1, 1, 10, 100, 1e3, 1e4, 1e5, 1e6]
const PRESETS = [
  { value: "0", label: "1 cm" },
  { value: "10", label: "10 cm" },
  { value: "20", label: "1 m" },
  { value: "40", label: "100 m" },
  { value: "70", label: "100 km" },
  { value: "80", label: "1000 km" },
] as const

/** The distance of a slider position: ten positions for each power of ten. */
function metresAt(position: number): number {
  return position % 10 === 0
    ? DECADES[position / 10]!
    : Number((10 ** (position / 10 - 2)).toPrecision(3))
}

const plain = (value: number) => String(Number(value.toPrecision(3)))

/** A length with a unit that suits its size. */
function length(metres: number): string {
  const size = Math.abs(metres)
  if (size >= 1000) return `${plain(metres / 1000)} km`
  if (size >= 1) return `${plain(metres)} m`
  if (size >= 0.01) return `${plain(100 * metres)} cm`
  if (size >= 1e-3) return `${plain(1000 * metres)} mm`
  if (size >= 1e-6) return `${plain(1e6 * metres)} µm`
  return `${plain(1e9 * metres)} nm`
}

/** A computed distance with millimetres visible. */
function result(metres: number, far: boolean): string {
  return far ? `${fmt(metres / 1000, 6)} km` : `${fmt(metres, 6)} m`
}

/** The size of an error: millimetres below 10 cm, then metres, then kilometres. */
function errorSize(error: number): string {
  const size = Math.abs(error)
  if (size < 0.1) return `${fmt(1000 * size, 1)} mm`
  if (size < 1000) return `${fmt(size)} m`
  return `${fmt(size / 1000, 3)} km`
}

function errorWords(error: number): string {
  if (Math.abs(error) < 5e-5) return "참값과 0.1 mm 안에서 같습니다."
  return `참값보다 ${errorSize(error)} ${error > 0 ? "깁니다" : "짧습니다"}.`
}

/** The smallest of 1, 2, 5 times a power of ten that is not below the value. */
function roundUp(value: number): number {
  const decade = 10 ** Math.floor(Math.log10(value))
  const lead = value / decade
  return (lead <= 1 ? 1 : lead <= 2 ? 2 : lead <= 5 ? 5 : 10) * decade
}

const LEFT = 16
const RIGHT = 304
const CENTRE = (LEFT + RIGHT) / 2
const LANES = [
  { key: "flat", name: "평면 지도 식", y: 58 },
  { key: "arccos", name: "arccos 식", y: 104 },
  { key: "haversine", name: "haversine 공식", y: 150 },
] as const

function Lanes({
  metres,
  errors,
  half,
  label,
}: {
  metres: number
  errors: Record<(typeof LANES)[number]["key"], number>
  /** Half the width of the picture in metres. */
  half: number
  label: string
}) {
  const x = (error: number) =>
    svgNum(
      CENTRE +
        ((RIGHT - LEFT) / 2) * Math.max(-1.04, Math.min(1.04, error / half))
    )
  // The values that arccos can return inside the picture: R arccos(1 - k 2^-53).
  const first = Math.ceil(arccosIndex(metres - half) - 1e-9)
  const last = Math.floor(arccosIndex(metres + half) + 1e-9)
  const sparse = last - first < 48
  const ticks = sparse
    ? Array.from({ length: last - first + 1 }, (_, i) => first + i)
    : []
  const arccosY = LANES[1].y
  return (
    <svg viewBox="0 0 320 168" role="img" aria-label={label}>
      <line className="truth" x1={CENTRE} x2={CENTRE} y1="26" y2="162" />
      <text x={LEFT} y="15">
        −{length(half)}
      </text>
      <text className="strong" x={CENTRE} y="15" textAnchor="middle">
        참값 {length(metres)}
      </text>
      <text x={RIGHT} y="15" textAnchor="end">
        +{length(half)}
      </text>
      {LANES.map(({ key, name, y }) => (
        <g key={key}>
          <text x={LEFT} y={y - 14}>
            {name}
          </text>
          <line className="lane" x1={LEFT} x2={RIGHT} y1={y} y2={y} />
        </g>
      ))}
      {sparse ? (
        ticks.map((k) => {
          const at = x(arccosValue(k) - metres)
          return (
            <line
              key={k}
              className="tick"
              x1={at}
              x2={at}
              y1={arccosY - 8}
              y2={arccosY + 8}
            />
          )
        })
      ) : (
        <rect
          className="band"
          x={LEFT}
          y={arccosY - 5}
          width={RIGHT - LEFT}
          height="10"
        />
      )}
      <rect
        className="flat"
        x={svgNum(x(errors.flat) - 5.5)}
        y={LANES[0].y - 5.5}
        width="11"
        height="11"
      />
      <circle className="arccos" cx={x(errors.arccos)} cy={arccosY} r="6" />
      <path
        className="haversine"
        d={`M${x(errors.haversine)} ${LANES[2].y - 7.5}l7.5 7.5l-7.5 7.5l-7.5 -7.5z`}
      />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .strong {
          font-weight: 600;
        }
        .truth {
          stroke: currentColor;
          stroke-width: 1.5px;
          stroke-dasharray: 4 4;
        }
        .lane {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .tick {
          stroke: var(--fr-weight);
          stroke-width: 2px;
        }
        .band {
          fill: color-mix(in srgb, var(--fr-weight) 45%, transparent);
        }
        .flat {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .arccos {
          fill: var(--fr-force);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .haversine {
          fill: var(--fr-cone);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
      `}</style>
    </svg>
  )
}

function Row({
  name,
  value,
  words,
  wrong,
}: {
  name: string
  value: string
  words: string
  wrong: boolean
}) {
  return (
    <div className="row">
      <span>{name}</span>
      <span className="number">{value}</span>
      <span className={wrong ? "words wrong" : "words"}>{words}</span>
      <style jsx>{`
        .row {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 0 0.75rem;
          padding: 0.4rem 0;
          border-top: 1px solid var(--fr-border);
        }
        .number {
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          text-align: right;
        }
        .words {
          grid-column: 1 / -1;
          color: var(--fr-muted);
        }
        .wrong {
          color: var(--fr-slip);
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}

export function DistanceFormulas() {
  const id = useId()
  const [position, setPosition] = useState(70)
  const metres = metresAt(position)
  const { cosC, flat, arccos, haversine } = threeDistances(metres)
  const errors = {
    flat: flat - metres,
    arccos: arccos - metres,
    haversine: haversine - metres,
  }
  const far = metres >= 1000
  const worst = Math.max(Math.abs(errors.flat), Math.abs(errors.arccos))
  const half = roundUp(Math.max(1.6 * worst, 0.001))
  // The two values next to the truth that arccos can return.
  const below = Math.floor(arccosIndex(metres) + 1e-9)
  const gap = arccosGap(metres)
  const coarse = gap >= 1e-3
  const steps = stepsBelowOne(cosC)
  /** Error of the flat map in percent of the distance. */
  const share = (100 * errors.flat) / metres
  const summary =
    arccos === 0
      ? "arccos 식의 답은 0 m입니다. 드론이 착륙장 위에 있다는 답입니다."
      : coarse
        ? `arccos 식이 낼 수 있는 값은 이 근처에서 ${length(arccosValue(below + 1) - arccosValue(below))}씩 떨어져 있습니다. 지금 답은 참값에서 ${errorSize(errors.arccos)} 벗어났습니다.`
        : Math.abs(errors.flat) >= 1e-3
          ? `평면 지도 식이 참값보다 ${errorSize(errors.flat)} 깁니다.${share >= 0.005 ? ` 거리의 ${fmt(share)} %입니다.` : ""} 다른 두 식은 참값과 같습니다.`
          : "세 식의 답이 참값과 1 mm 안에서 같습니다."
  return (
    <FrictionFigure label="두 위치 사이의 거리를 세 식으로 구하는 실습">
      <Choices
        label="드론까지의 거리 고르기"
        value={
          PRESETS.find(({ value }) => Number(value) === position)?.value ?? null
        }
        options={PRESETS}
        onChange={(value) => setPosition(Number(value))}
      />
      <RangeField
        id={`${id}-distance`}
        label="드론까지의 거리"
        value={position}
        min={0}
        max={80}
        step={1}
        display={length(metres)}
        onChange={setPosition}
      />
      <div className="layout">
        <div>
          <Lanes
            metres={metres}
            errors={errors}
            half={half}
            label={`세 식의 답을 참값 ${length(metres)}의 양옆 ${length(half)} 안에서 비교한 그림. ${summary}`}
          />
          <Legend
            items={[
              { tone: "muted", label: "참값", shape: "dash" },
              {
                tone: "weight",
                label: "눈금: arccos 식이 낼 수 있는 값",
                shape: "fill",
              },
            ]}
          />
        </div>
        <div>
          <Verdict tone={arccos === 0 || coarse ? "slip" : "neutral"}>
            {summary}
          </Verdict>
          <div className="rows">
            <Row
              name="평면 지도 식"
              value={result(flat, far)}
              words={errorWords(errors.flat)}
              wrong={Math.abs(errors.flat) >= 1e-3}
            />
            <Row
              name="arccos 식"
              value={result(arccos, far)}
              words={errorWords(errors.arccos)}
              wrong={Math.abs(errors.arccos) >= 1e-3}
            />
            <Row
              name="haversine 공식"
              value={result(haversine, far)}
              words={errorWords(errors.haversine)}
              wrong={Math.abs(errors.haversine) >= 1e-3}
            />
          </div>
          <Values
            items={[
              ["arccos에 넣는 수 cos c", cosC.toFixed(17)],
              [
                "이 수가 1에서 떨어진 칸 수",
                steps <= 99999 ? `${steps}칸` : "10만 칸 이상",
              ],
              ...(gap >= 5e-7
                ? ([
                    ["참값 바로 아래 눈금", `${fmt(arccosValue(below), 6)} m`],
                    [
                      "참값 바로 위 눈금",
                      `${fmt(arccosValue(below + 1), 6)} m`,
                    ],
                  ] as [string, string][])
                : ([["눈금 사이의 간격", length(gap)]] as [string, string][])),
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
        .rows {
          margin: 0.5rem 0;
          border-bottom: 1px solid var(--fr-border);
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
