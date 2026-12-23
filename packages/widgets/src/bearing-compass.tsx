"use client"

/**
 * A compass next to the map axes. The navigation example that the polar lesson cites
 * measures angles clockwise from north, a map counterclockwise from +x.
 */
import { useId, useState } from "react"
import { bearingToAngle, mapPoint } from "@workspace/kinematics/bearing"

import { RangeField, fmt, svgId } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgLine, svgNum } from "./svg-number"

const minus = (text: string) => text.replaceAll("-", "−")
const DISTANCE = 2
const SCALE = 62
const CENTER = 170
const pixel = ([x, y]: readonly [number, number]) =>
  [svgNum(CENTER + SCALE * x), svgNum(CENTER - SCALE * y)] as const

/** Arc of a radius in metres from one map angle to another, in degrees. */
function arc(radius: number, from: number, to: number) {
  const [a, b] = [from, to].map((angle) => pixel(mapPoint(radius, angle)))
  const large = Math.abs(to - from) > 180 ? 1 : 0
  const sweep = to > from ? 0 : 1
  const r = svgNum(SCALE * radius)
  return `M${a!.join(" ")}A${r} ${r} 0 ${large} ${sweep} ${b!.join(" ")}`
}

export function BearingCompass() {
  const id = useId()
  const [bearing, setBearing] = useState(60)
  const [raw, setRaw] = useState(false)
  const angle = bearingToAngle(bearing)
  const target = mapPoint(DISTANCE, angle)
  const wrong = mapPoint(DISTANCE, bearing)
  const same = Math.hypot(target[0] - wrong[0], target[1] - wrong[1]) < 1e-9
  const [tx, ty] = pixel(target)
  const place = (p: readonly number[]) =>
    minus(`(${fmt(p[0]!, 3)}, ${fmt(p[1]!, 3)})`)
  const label = (radius: number, at: number) => {
    const [x, y] = pixel(mapPoint(radius, at))
    return { x, y: svgNum(y + 6), textAnchor: "middle" as const }
  }

  return (
    <RebuiltFigure
      label="나침반 방위각과 월드 각도를 비교하는 실습"
      title="같은 방향을 두 가지 각도로 읽어 봅시다"
      source={{
        name: "Favinger의 글 27~28쪽",
        href: "https://digitalcommons.unl.edu/cgi/viewcontent.cgi?article=1011&context=mathmidexppap#page=28",
      }}
      note="북쪽에서 시계 방향으로 재는 규칙을 따랐습니다. 각도와 거리 2 m는 수업에서 정했습니다."
    >
      <div className="layout">
        <svg
          viewBox="0 0 340 340"
          width="100%"
          role="img"
          aria-label={`나침반 방위각 ${bearing}도는 월드 각도 ${angle}도입니다. 랜드마크는 ${place(target)} m에 있습니다.`}
        >
          <circle
            className="rim"
            cx={CENTER}
            cy={CENTER}
            r={SCALE * DISTANCE}
          />
          <line className="axis" {...svgLine([22, CENTER], [318, CENTER])} />
          <line className="axis" {...svgLine([CENTER, 22], [CENTER, 318])} />
          <text x={CENTER} y="16" textAnchor="middle">
            북 (+y)
          </text>
          <text x={CENTER} y="335" textAnchor="middle">
            남
          </text>
          <text x="338" y={CENTER - 8} textAnchor="end">
            동 (+x)
          </text>
          <text x="2" y={CENTER - 8}>
            서
          </text>
          {bearing > 0 && (
            <path className="arc north" d={arc(1.3, 90, 90 - bearing)} />
          )}
          {angle !== 0 && <path className="arc east" d={arc(0.55, 0, angle)} />}
          {raw && !same && (
            <g className="wrong">
              <line {...svgLine([CENTER, CENTER], pixel(wrong))} />
              <circle cx={pixel(wrong)[0]} cy={pixel(wrong)[1]} r="8" />
            </g>
          )}
          <line className="ray" {...svgLine([CENTER, CENTER], [tx, ty])} />
          <circle className="target" cx={tx} cy={ty} r="8" />
          <circle className="robot" cx={CENTER} cy={CENTER} r="7" />
          <text className="value north-text" {...label(1.62, 90 - bearing / 2)}>
            {bearing}°
          </text>
          <text className="value east-text" {...label(0.88, angle / 2)}>
            {minus(`${angle}°`)}
          </text>
        </svg>
        <div>
          <RangeField
            id={svgId(id, "bearing")}
            label="나침반 방위각"
            value={bearing}
            min={0}
            max={355}
            step={5}
            display={`${bearing}°`}
            onChange={setBearing}
          />
          <table>
            <tbody>
              <tr className="north-text">
                <th scope="row">나침반 방위각 h</th>
                <td>{bearing}°</td>
              </tr>
              <tr className="east-text">
                <th scope="row">월드 각도 90° − h</th>
                <td>{minus(`${angle}°`)}</td>
              </tr>
              <tr>
                <th scope="row">랜드마크의 (x, y)</th>
                <td>{place(target)} m</td>
              </tr>
              {raw && (
                <tr>
                  <th scope="row">바꾸지 않았을 때</th>
                  <td>{place(wrong)} m</td>
                </tr>
              )}
            </tbody>
          </table>
          <label className="check">
            <input
              type="checkbox"
              checked={raw}
              onChange={(e) => setRaw(e.target.checked)}
            />
            각도를 바꾸지 않은 위치도 보기
          </label>
          {raw && (
            <p aria-live="polite">
              {same
                ? "두 위치가 겹칩니다."
                : "빈 동그라미는 방위각을 그대로 월드 각도로 썼을 때의 위치입니다."}
            </p>
          )}
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.9rem;
        }
        svg {
          display: block;
          max-width: 22rem;
          margin: 0 auto;
        }
        svg text {
          fill: currentColor;
          font-size: 15px;
        }
        svg .value {
          font-weight: 700;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 5px;
          stroke-linejoin: round;
        }
        svg .north-text {
          fill: var(--fr-circumscribed);
        }
        svg .east-text {
          fill: var(--fr-inscribed);
        }
        .rim {
          fill: none;
          stroke: var(--fr-border);
          stroke-width: 1.5;
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-width: 1.5;
        }
        .arc {
          fill: none;
          stroke-width: 5;
        }
        .north {
          stroke: var(--fr-circumscribed);
        }
        .east {
          stroke: var(--fr-inscribed);
        }
        .ray {
          stroke: currentColor;
          stroke-width: 3;
        }
        .target {
          fill: var(--fr-force);
          stroke: var(--fr-gap);
          stroke-width: 2;
        }
        .robot {
          fill: currentColor;
        }
        .wrong {
          fill: var(--fr-gap);
          stroke: var(--fr-force);
          stroke-width: 2.5;
          stroke-dasharray: 5 5;
        }
        table {
          width: 100%;
          margin: 0.5rem 0;
          border-collapse: collapse;
          font-variant-numeric: tabular-nums;
        }
        tr {
          border: 0;
          background: transparent;
        }
        th,
        td {
          padding: 0.2rem 0;
          border: 0;
          text-align: left;
          font-weight: normal;
        }
        td {
          text-align: right;
          font-weight: 600;
        }
        tr.north-text {
          color: var(--fr-circumscribed);
        }
        tr.east-text {
          color: var(--fr-inscribed);
        }
        .check {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          cursor: pointer;
        }
        .check input {
          margin: 0;
          accent-color: var(--fr-accent);
        }
        p {
          margin: 0.5rem 0 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
