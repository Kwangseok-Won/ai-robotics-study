"use client"

/**
 * The absolute encoder in a joint: three sensors on the arm read three rings of a disc. On
 * the border of two sectors every bit that changes there may be read as 0 or 1.
 */

import { useId, useState } from "react"

import {
  angleBetween,
  bitsUnder,
  codeAt,
  sectorMiddle,
  sectorOf,
  tipShift,
  worstError,
  type Code,
} from "@workspace/kinematics/graph-routes-disc"

import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgLine, svgNum } from "./svg-number"

const TRACKS = 3
const SECTORS = 2 ** TRACKS
const ARM = 0.5
const TIP = 130
/** Radius of the inner edge of each ring, the most significant bit inside. */
const RINGS = [26, 53, 80]
const THICK = 27
const rings = ["안쪽", "가운데", "바깥쪽"]

const at = (radius: number, degrees: number): [number, number] => [
  svgNum(180 + radius * Math.cos(degrees * DEG)),
  svgNum(155 - radius * Math.sin(degrees * DEG)),
]

/** Part of a ring between two angles in degrees, counterclockwise. */
function band(inner: number, from: number, to: number) {
  const outer = inner + THICK
  const big = to - from > 180 ? 1 : 0
  return `M${at(outer, from)}A${outer} ${outer} 0 ${big} 0 ${at(outer, to)}L${at(inner, to)}A${inner} ${inner} 0 ${big} 1 ${at(inner, from)}Z`
}

/** Arc from the true to the read angle, the short way round. */
function jump(radius: number, from: number, to: number) {
  const left = (to - from + 360) % 360 <= 180
  return `M${at(radius, from)}A${radius} ${radius} 0 0 ${left ? 0 : 1} ${at(radius, to)}`
}

export function GrayCode() {
  const id = useId()
  const [code, setCode] = useState<Code>("natural")
  const [angle, setAngle] = useState(180)
  /** Bits on the border that are read as in the next sector instead of the one before. */
  const [ahead, setAhead] = useState<readonly number[]>([])

  const under = bitsUnder(angle, TRACKS, code)
  const sector = Math.floor((angle * SECTORS) / 360)
  const before = codeAt((sector + SECTORS - 1) % SECTORS, TRACKS, code)
  const after = codeAt(sector, TRACKS, code)
  const bits = under.map(
    (bit, i) => bit ?? (ahead.includes(i) ? after[i]! : before[i]!)
  )
  const read = sectorOf(bits, code)
  const readAngle = sectorMiddle(read, TRACKS)
  const error = angleBetween(angle, readAngle)
  const open = under.filter((bit) => bit === null).length
  const set = (next: number, nextCode = code) => {
    setAngle(next)
    setCode(nextCode)
    setAhead([])
  }

  const tip = at(TIP, angle)
  const readTip = at(TIP, readAngle)
  const back = (readAngle - angle + 360) % 360 <= 180 ? -6 : 6
  const head = arrow(at(118, readAngle + back), at(118, readAngle), 12)

  return (
    <FrictionFigure label="구간의 경계에 걸린 엔코더">
      <Choices
        label="코드"
        value={code}
        options={[
          { value: "natural", label: "이진수" },
          { value: "gray", label: "그레이 코드" },
        ]}
        onChange={(value) => set(angle, value)}
      />
      <RangeField
        id={`${id}-angle`}
        label="로봇 팔의 각도"
        value={angle}
        min={0}
        max={337.5}
        step={22.5}
        display={`${angle}°`}
        onChange={(value) => set(value)}
      />
      <div className="layout">
        <div>
          <svg
            viewBox="0 0 360 312"
            role="img"
            aria-label={`로봇 팔은 ${angle}도, 엔코더가 읽은 코드는 ${bits.join("")}, 그 뜻은 ${readAngle}도`}
          >
            {Array.from({ length: SECTORS }, (_, k) => {
              const [x, y] = at(153, sectorMiddle(k, TRACKS))
              return (
                <g key={k}>
                  {codeAt(k, TRACKS, code).map((bit, ring) => (
                    <path
                      key={ring}
                      className={bit ? "one" : "zero"}
                      d={band(RINGS[ring]!, k * 45, k * 45 + 45)}
                    />
                  ))}
                  <text
                    className={k === read ? "read" : ""}
                    x={svgNum(x + 8 * Math.sign(x - 180))}
                    y={svgNum(y + 5)}
                    textAnchor="middle"
                  >
                    {codeAt(k, TRACKS, code).join("")}
                  </text>
                </g>
              )
            })}
            {error > 0 && (
              <g className="wrong">
                <line {...svgLine(at(0, 0), readTip)} />
                <path d={jump(118, angle, readAngle)} />
                {head && <polygon points={head.head} />}
              </g>
            )}
            <line className="arm" {...svgLine(at(0, 0), tip)} />
            <circle className="joint" cx="180" cy="155" r="13" />
            <circle className="hand" cx={tip[0]} cy={tip[1]} r="8" />
            {bits.map((bit, ring) => {
              const [x, y] = at(RINGS[ring]! + THICK / 2, angle)
              return (
                <circle
                  key={ring}
                  className={`sensor ${bit ? "on" : ""} ${under[ring] === null ? "open" : ""}`}
                  cx={x}
                  cy={y}
                  r="9"
                />
              )
            })}
          </svg>
          <Legend
            items={[
              { tone: "accent", label: "로봇 팔" },
              { tone: "slip", shape: "dash", label: "엔코더가 말하는 팔" },
              { tone: "weight", label: "1이 적힌 곳" },
            ]}
          />
        </div>
        <div>
          <div className="lamps" role="group" aria-label="센서가 읽은 값">
            {bits.map((bit, i) => (
              <button
                key={i}
                type="button"
                disabled={under[i] !== null}
                aria-label={`${rings[i]} 센서 ${bit}${under[i] === null ? ", 눌러서 바꾸기" : ""}`}
                onClick={() =>
                  setAhead(
                    ahead.includes(i)
                      ? ahead.filter((other) => other !== i)
                      : [...ahead, i]
                  )
                }
              >
                <span>{rings[i]}</span>
                <b>{bit}</b>
              </button>
            ))}
          </div>
          <div className="verdict" aria-live="polite">
            <Verdict tone={error > 22.5 ? "slip" : "neutral"}>
              {open === 0
                ? "센서가 모두 한 구간 안에 있어 값이 확실합니다."
                : error > 22.5
                  ? `팔은 ${angle}도에 있는데 엔코더는 ${readAngle}도라고 합니다.`
                  : `경계입니다. 점선 칸 ${open}개는 0과 1 어느 쪽으로도 읽힙니다. 눌러 보세요.`}
            </Verdict>
          </div>
          <Values
            items={[
              ["읽은 코드", `${bits.join("")}, ${read}번 구간`],
              ["엔코더가 말하는 각도", `${readAngle}°`],
              ["각도 오차", `${error}°`],
              ["0.5 m 팔 끝의 오차", `${fmt(tipShift(ARM, error), 2)} m`],
              ["여기서 가장 큰 오차", `${worstError(angle, TRACKS, code)}°`],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.25rem auto 0;
        }
        .one,
        .zero {
          fill: color-mix(in srgb, var(--fr-weight) 62%, var(--fr-gap));
          stroke: var(--fr-weight);
          stroke-width: 1px;
        }
        .zero {
          fill: var(--fr-gap);
        }
        text {
          fill: currentColor;
          font-size: 14px;
          font-variant-numeric: tabular-nums;
        }
        .read {
          fill: var(--fr-accent);
          font-size: 16px;
          font-weight: 700;
        }
        .wrong line,
        .wrong path {
          fill: none;
          stroke: var(--fr-slip);
          stroke-width: 3px;
        }
        .wrong line {
          stroke-width: 5px;
          stroke-dasharray: 9 6;
        }
        .wrong polygon {
          fill: var(--fr-slip);
        }
        .arm {
          stroke: var(--fr-accent);
          stroke-width: 10px;
          stroke-linecap: round;
        }
        .joint,
        .hand {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 4px;
        }
        .sensor {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
        .sensor.on {
          fill: color-mix(in srgb, var(--fr-weight) 80%, var(--fr-gap));
        }
        .sensor.open {
          stroke: var(--fr-circumscribed);
          stroke-width: 3px;
          stroke-dasharray: 4 3;
        }
        .lamps {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.5rem;
          margin: 0.75rem 0 0.6rem;
        }
        .lamps button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          min-height: 2.9rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.85rem;
        }
        .lamps button:enabled {
          border: 2px dashed var(--fr-circumscribed);
          cursor: pointer;
        }
        .lamps b {
          font-size: 1.2rem;
          font-variant-numeric: tabular-nums;
        }
        .verdict {
          min-height: 3.9rem;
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
