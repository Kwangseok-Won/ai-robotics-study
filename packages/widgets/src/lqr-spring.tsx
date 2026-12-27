"use client"

import { useState } from "react"
import panel from "./robot-digital-twin.module.css"
import { svgNum, svgPoints } from "./svg-number"

const x = (tick: number) => svgNum(32 + 1.34 * tick)
const positionY = (value: number) => svgNum(138 - 100 * value)
const errorY = (value: number) => svgNum(274 - 100 * value)

function response(error: (time: number) => number) {
  let previous = 0
  let area = 0
  const samples = Array.from({ length: 201 }, (_, tick) => {
    const e = error(tick / 100)
    const squared = e * e
    // Each trapezoid is the area under one segment of the plotted polyline.
    if (tick > 0) area += (previous + squared) / 200
    previous = squared
    return { position: 1 - e, squared, area }
  })
  const errors = samples.map((s, i) => [x(i), errorY(s.squared)] as const)
  return {
    samples,
    errors,
    errorLine: svgPoints(errors),
    positionLine: svgPoints(
      samples.map((s, i) => [x(i), positionY(s.position)])
    ),
  }
}

// Rest-to-unit step with no zeros and unit DC gain, using the rounded MIT poles.
export const springResponses = [
  {
    name: "A",
    poles: "−2.58 ± 2.77j",
    color: "var(--study-cyan)",
    ...response(
      (t) =>
        Math.exp(-2.58 * t) *
        (Math.cos(2.77 * t) + (2.58 / 2.77) * Math.sin(2.77 * t))
    ),
  },
  {
    name: "B",
    poles: "−5, −5.5",
    color: "var(--study-orange)",
    ...response((t) => 11 * Math.exp(-5 * t) - 10 * Math.exp(-5.5 * t)),
  },
] as const

export function LqrSpring() {
  const [time, setTime] = useState(1.1)
  const tick = Math.round(time * 100)
  const cursor = x(tick)
  const current = springResponses.map((model) => {
    const { position, squared, area } = model.samples[tick]!
    return {
      ...model,
      position,
      squared,
      yText: position.toFixed(4),
      squaredText:
        squared > 0 && squared < 1e-6
          ? squared.toExponential(2)
          : squared.toFixed(6),
      areaText: area.toFixed(4),
    }
  })
  const reading = [
    `${time.toFixed(2)}초`,
    ...current.map(
      ({ name, yText, squaredText, areaText }) =>
        `${name} 위치 ${yText}, 제곱 오차 ${squaredText}, 누적 넓이 ${areaText}`
    ),
  ].join(", ")
  return (
    <section
      className={`${panel.root} not-prose`}
      aria-label="스프링의 위치와 제곱 오차"
    >
      <div className="legend">
        {current.map(({ name, poles }) => (
          <span key={name}>
            <b>{name}</b> {poles}
          </span>
        ))}
      </div>
      <svg viewBox="0 0 320 320" role="img" aria-label={reading}>
        <rect width="320" height="320" rx="10" fill="var(--study-bg)" />
        <g fontSize="14" fill="var(--study-ink)">
          <text x="12" y="20" fontWeight="bold">
            위치 y
          </text>
          <text x="300" y="20" textAnchor="end">
            목표 1
          </text>
          <text x="12" y="162" fontWeight="bold">
            제곱 오차 (1 − y)²
          </text>
          <text x="166" y="312" textAnchor="middle">
            시각 (초)
          </text>
          {[0, 50, 100, 150, 200].map((i) => (
            <g key={i}>
              <path
                d={`M${x(i)} 28V138M${x(i)} 174V274`}
                stroke="var(--study-grid)"
              />
              <text x={x(i)} y="294" textAnchor="middle">
                {i / 100}
              </text>
            </g>
          ))}
          {[positionY, errorY].map((y) =>
            [0, 0.5, 1].map((v) => (
              <g key={y(v)}>
                <path
                  d={`M32 ${y(v)}h268`}
                  stroke={
                    y === positionY && v === 1
                      ? "var(--study-muted)"
                      : "var(--study-border)"
                  }
                />
                <text x="25" y={y(v) + 5} textAnchor="end">
                  {v}
                </text>
              </g>
            ))
          )}
        </g>
        {current.map(({ name, errors, color }) => (
          <polygon
            key={name}
            points={svgPoints([
              [32, 274],
              ...errors.slice(0, tick + 1),
              [cursor, 274],
            ])}
            fill={color}
            fillOpacity="0.23"
          />
        ))}
        <path
          d={`M${cursor} 28V138M${cursor} 174V274`}
          stroke="var(--study-ink)"
          strokeDasharray="3 3"
          strokeWidth="1.5"
        />
        {current.map(({ name, positionLine, errorLine, color }) => (
          <g
            key={name}
            fill="none"
            stroke={color}
            strokeWidth="2.8"
            strokeDasharray={name === "B" ? "6 4" : undefined}
          >
            <polyline points={positionLine} />
            <polyline points={errorLine} />
          </g>
        ))}
        {current.map(({ name, position, squared, color }) => (
          <g key={name} fill={color} stroke="var(--study-bg)" strokeWidth="1.2">
            {[positionY(position), errorY(squared)].map((y) =>
              name === "A" ? (
                <rect
                  key={y}
                  x={svgNum(cursor - 6)}
                  y={svgNum(y - 6)}
                  width="12"
                  height="12"
                  rx="2"
                />
              ) : (
                <circle key={y} cx={cursor} cy={y} r="4" />
              )
            )}
          </g>
        ))}
      </svg>
      <div className="readings">
        <span />
        <span>위치 y</span>
        <span>제곱 오차</span>
        <span>누적 넓이</span>
        {current.map(({ name, yText, squaredText, areaText }) => (
          <div key={name}>
            <b>{name}</b>
            <span>{yText}</span>
            <span>{squaredText}</span>
            <span>{areaText}</span>
          </div>
        ))}
      </div>
      <label className={panel.controls}>
        시각
        <input
          type="range"
          min={0}
          max={2}
          step={0.01}
          value={time}
          aria-label="스프링 응답 시각"
          aria-valuetext={reading}
          onChange={(event) => setTime(event.currentTarget.valueAsNumber)}
        />
        <b>{time.toFixed(2)}초</b>
      </label>
      <div className={panel.modes} role="group" aria-label="시각 바로 선택">
        {[0.5, 0.9, 1.1].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={time === t}
            onClick={() => setTime(t)}
          >
            {t.toFixed(2)}초
          </button>
        ))}
      </div>
      <div className={panel.note}>
        아래 그래프에서 색칠한 넓이는 0초부터 선택한 시각까지 쌓인 제곱
        오차입니다. 0.01초 간격으로 사다리꼴의 넓이를 더해 구했습니다.
      </div>
      <div className={panel.note}>
        MIT 강의 자료에 반올림해 표시한 극점으로 위치 응답을 새로 계산했습니다.
        제곱 오차는 위치를 반올림하기 전에 구했습니다.
      </div>
      <style jsx>{`
        .legend {
          display: flex;
          align-items: center;
          justify-content: space-evenly;
          flex-wrap: wrap;
          gap: 0.3rem;
          font-size: 0.86rem;
        }
        .legend b::before,
        .readings b::before {
          content: "";
          display: inline-block;
          width: 1.2rem;
          margin-right: 0.3rem;
          border-top: 3px solid var(--study-cyan);
          vertical-align: middle;
        }
        .legend span + span b::before,
        .readings div + div b::before {
          border-top: 3px dashed var(--study-orange);
        }
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.6rem auto;
        }
        .readings {
          display: grid;
          grid-template-columns: auto 1fr 1.2fr 1fr;
          text-align: right;
          font-size: 0.86rem;
        }
        .readings div {
          display: contents;
        }
        .readings div > * {
          border-top: 1px solid var(--panel-border);
          padding: 0.2rem 0;
        }
        .readings b {
          text-align: left;
        }
        .readings b::before {
          width: 1rem;
          margin-right: 0.15rem;
        }
        [role="group"] {
          margin-bottom: 0.8rem;
        }
      `}</style>
    </section>
  )
}

// The two-mass plant used to compare state and input weights.
export function LqrSpringPair() {
  return (
    <svg
      viewBox="0 0 344 224"
      role="img"
      aria-label="지지점의 움직임이 두 스프링을 지나 아래 물체에 전달됩니다. 위 물체와 아래 물체의 위치와 속도를 함께 관찰합니다."
      style={{
        display: "block",
        width: "100%",
        maxWidth: "31rem",
        margin: "1rem auto",
      }}
    >
      <g
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M25 24H125 M75 24v8l-12 6 24 8-24 8 24 8-12 6v6 M75 102v8l-12 6 24 8-24 8 24 8-12 6v6" />
        <path d="M15 10v30m-5-24 5-6 5 6m-10 18 5 6 5-6" />
        <path d="M24 195H320" strokeDasharray="4 6" />
      </g>
      <rect
        x="35"
        y="74"
        width="80"
        height="28"
        rx="4"
        fill="var(--study-blue)"
      />
      <rect
        x="35"
        y="152"
        width="80"
        height="28"
        rx="4"
        fill="var(--study-orange)"
      />
      <g fill="currentColor" fontSize="14">
        <text x="140" y="29">
          움직이는 지지점 u = x₀
        </text>
        <text x="140" y="93">
          위 물체의 위치 x₁, 속도
        </text>
        <text x="140" y="171">
          아래 물체의 위치 x₂, 속도
        </text>
        <text x="140" y="215">
          아래 물체의 목표 위치
        </text>
      </g>
    </svg>
  )
}
