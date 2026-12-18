"use client"

import { useState } from "react"
import { riccatiJoint } from "@workspace/kinematics/riccati"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const weights = ["0", "√2", "2√2"]
const x = (t: number) => svgNum(38 + t * 130)
const gainY = (k: number) => svgNum(137 - 66 * k)
const angleY = (degrees: number) => svgNum(292 - 25 * degrees)
const times = [0, 0.5, 1, 1.5, 2]

export function RiccatiClock() {
  const [a, setA] = useState<0 | 1 | 2>(0)
  const [time, setTime] = useState(0)
  const { remaining, P, gain, angle, command } = riccatiJoint(a, time)
  const path = Array.from({ length: 81 }, (_, i) => {
    const t = i / 40
    const point = riccatiJoint(a, t)
    return { x: x(t), k: gainY(point.gain), y: angleY(point.angle) }
  })

  return (
    <figure aria-label="남은 시간과 joint의 움직임">
      <figcaption>2초 뒤에 남은 오차에 얼마의 비용을 매길까요?</figcaption>
      <div className="options" role="group" aria-label="끝 가중치 p">
        {([0, 1, 2] as const).map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={value === a}
            onClick={() => setA(value)}
          >
            p = {weights[value]}
          </button>
        ))}
      </div>
      <label>
        <span>
          지난 시간 t <strong>{time.toFixed(1)}초</strong>
        </span>
        <span>
          남은 시간 τ <strong>{remaining.toFixed(1)}초</strong>
        </span>
        <input
          type="range"
          aria-label="지난 시간 t"
          min="0"
          max="2"
          step="0.1"
          value={time}
          aria-valuetext={`지난 시간 ${time.toFixed(1)}초, 남은 시간 ${remaining.toFixed(1)}초`}
          onChange={(e) => setTime(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="balance">
        <svg
          viewBox="0 0 326 322"
          role="img"
          aria-label={`위쪽은 끝에서부터 구한 이득 K, 아래쪽은 출발 후 오차입니다. ${time.toFixed(1)}초일 때 이득은 ${gain.toFixed(3)}, 오차는 ${angle.toFixed(3)}도입니다.`}
        >
          <text x="38" y="18" className="gain">
            이득 K (1/s)
          </text>
          <text x="298" y="18" textAnchor="end">
            ← 남은 시간 τ
          </text>
          <text x="38" y="178" className="angle">
            오차 x (°)
          </text>
          <text x="298" y="178" textAnchor="end">
            지난 시간 t →
          </text>
          {times.map((t) => (
            <g key={t}>
              <path d={`M${x(t)} 38V137 M${x(t)} 192V292`} />
              <text x={x(t)} y="155" textAnchor="middle">
                {2 - t}
              </text>
              <text x={x(t)} y="311" textAnchor="middle">
                {t}
              </text>
            </g>
          ))}
          {[0, 0.5, 1, 1.5].map((k) => (
            <g key={k}>
              <path d={`M38 ${gainY(k)}H298`} />
              <text x="30" y={gainY(k) + 5} textAnchor="end">
                {k}
              </text>
            </g>
          ))}
          {[0, 1, 2, 3, 4].map((deg) => (
            <g key={deg}>
              <path d={`M38 ${angleY(deg)}H298`} />
              <text x="30" y={angleY(deg) + 5} textAnchor="end">
                {deg}
              </text>
            </g>
          ))}
          <path
            className="cursor"
            d={`M${x(time)} 32V137 M${x(time)} 187V292`}
          />
          <polyline
            className="gain"
            points={svgPoints(path.map((p) => [p.x, p.k]))}
          />
          <polyline
            className="angle"
            points={svgPoints(path.map((p) => [p.x, p.y]))}
          />
          <circle className="gain" {...svgCircle([x(time), gainY(gain)], 5)} />
          <circle
            className="angle"
            {...svgCircle([x(time), angleY(angle)], 5)}
          />
        </svg>
        <dl aria-live="polite" aria-atomic="true">
          <div>
            <dt>비용 계수 P</dt>
            <dd>{P.toFixed(3)}</dd>
          </div>
          <div>
            <dt>이득 K</dt>
            <dd className="gain">{gain.toFixed(3)} /s</dd>
          </div>
          <div>
            <dt>오차 x</dt>
            <dd className="angle">{angle.toFixed(3)}°</dd>
          </div>
          <div>
            <dt>{time === 2 ? "종료 직전 속도" : "속도 명령 v"}</dt>
            <dd>{command.toFixed(3).replace("-", "−")}°/s</dd>
          </div>
        </dl>
      </div>
      <style jsx>{`
        figure {
          --gain: #07685f;
          --angle: #a04012;
          --line: color-mix(in srgb, currentColor 24%, transparent);
          margin: 1.25rem 0;
          padding: 0.85rem;
          border: 1px solid var(--line);
          border-radius: 12px;
          font-variant-numeric: tabular-nums;
          line-height: 1.5;
          word-break: keep-all;
        }
        :global(.dark) figure,
        :global([data-theme="dark"]) figure {
          --gain: #76e3d0;
          --angle: #ffb079;
        }
        figcaption {
          font-weight: 700;
        }
        .options {
          display: flex;
          gap: 0.4rem;
          margin: 0.8rem 0;
        }
        button {
          flex: 1;
          min-height: 44px;
          padding: 0.25rem;
          border-radius: 8px;
          font: inherit;
          cursor: pointer;
          color: inherit;
          background: none;
          border: 1px solid var(--line);
        }
        button[aria-pressed="true"] {
          color: var(--gain);
          font-weight: 700;
          border-color: currentColor;
          background: color-mix(in srgb, currentColor 9%, transparent);
        }
        label {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
          justify-content: space-between;
          font-size: 0.94rem;
        }
        input {
          width: 100%;
          height: 28px;
          cursor: pointer;
          accent-color: var(--gain);
        }
        .balance {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.8rem;
        }
        svg {
          flex: 2 1 310px;
          min-width: 0;
          width: 100%;
          max-width: 440px;
          margin: auto;
          display: block;
        }
        svg text {
          fill: currentColor;
          font-size: 14px;
        }
        path {
          stroke: var(--line);
          fill: none;
        }
        path.cursor {
          stroke: currentColor;
          stroke-dasharray: 4 4;
        }
        .gain {
          color: var(--gain);
        }
        .angle {
          color: var(--angle);
        }
        polyline {
          stroke: currentColor;
          stroke-width: 3;
          fill: none;
        }
        circle {
          fill: currentColor;
        }
        dl {
          flex: 1 1 190px;
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 112px), 1fr)
          );
          gap: 0.65rem;
          background: color-mix(in srgb, currentColor 5%, transparent);
          border-radius: 10px;
          margin: 0;
          padding: 0.75rem 0.4rem;
          text-align: center;
        }
        dt {
          font-size: 0.9rem;
        }
        dd {
          font-weight: 700;
          margin: 0;
        }
      `}</style>
    </figure>
  )
}
