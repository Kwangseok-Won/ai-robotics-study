"use client"

import { useId, useState } from "react"
import { armStatics } from "@workspace/kinematics/arm-statics"
import { arrow, Choices, fmt, RangeField } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Pair = [number, number]
const presets = [
  { label: "두 성분", b: 90, fx: 2, fy: 3, m: 0 },
  { label: "모멘트 추가", b: 90, fx: 2, fy: 3, m: 1 },
  { label: "위로만", b: 90, fx: 0, fy: 3, m: 0 },
  { label: "곧게 펴기", b: 0, fx: 2, fy: 0, m: 0 },
]
const colors = ["var(--fr-normal)", "var(--fr-stick)"]
const force = "var(--fr-force)"
const toScreen = ([x, y]: Pair): Pair => [
  svgNum(75 + 90 * x),
  svgNum(126 - 90 * y),
]
const pair = ([x, y]: Pair) => `(${fmt(x)}, ${fmt(y)})`

export function ArmStatics() {
  const id = useId()
  const [{ b, fx, fy, m }, set] = useState(presets[0]!)
  const current = presets.find(
    (p) => p.b === b && p.fx === fx && p.fy === fy && p.m === m
  )
  const { tip, elbow, torques, fromSpace, fromBody } = armStatics(
    0,
    b,
    fx,
    fy,
    m
  )
  const [x, y] = toScreen(tip)
  const vector = arrow([x, y], [x + 8 * fx, y - 8 * fy], 8)
  const norm = Math.hypot(fx, fy)
  // Project the two axes onto the force line. An added couple never moves this line.
  const joints = ([[0, 0], elbow] as Pair[]).map(([a, c]) => {
    const moment = (tip[0] - a) * fy - (tip[1] - c) * fx
    const offset = norm ? moment / (norm * norm) : 0
    return {
      center: toScreen([a, c]),
      foot: toScreen([a + offset * fy, c - offset * fx]),
      moment,
    }
  })
  return (
    <RebuiltFigure
      label="힘의 작용선과 두 모터의 토크"
      title="작용선이 팔꿈치를 지나면 토크는 얼마일까요?"
      source={{
        name: "Modern Robotics 2017년 5월 공개본 190쪽 식 (5.26)",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=208",
      }}
      note="평면 2R 팔의 링크 길이를 1 m와 0.8 m로 정하고 어깨 각도를 0°로 고정했습니다. 무게와 마찰은 생략했습니다."
    >
      <div className="lab">
        <Choices
          label="예제"
          value={current?.label ?? null}
          options={presets.map((p) => ({ label: p.label, value: p.label }))}
          onChange={(name) => set(presets.find((p) => p.label === name)!)}
        />
        <div className="pair">
          <div>
            <svg
              viewBox="0 0 300 252"
              fill="currentColor"
              fontSize="15"
              textAnchor="middle"
              role="img"
              aria-label={`끝점 ${pair(tip)} m에서 로봇이 환경에 가하는 힘은 ${pair([fx, fy])} N, 추가 모멘트는 ${fmt(m)} N·m입니다.`}
            >
              <path
                d="M30 36H280M30 216H280M165 20V232M255 20V232"
                stroke="var(--fr-border)"
              />
              <path d="M30 126H280M75 20V232" stroke="var(--fr-muted)" />
              <text x="289" y="131">
                x
              </text>
              <text x="75" y="15">
                y
              </text>
              <polyline
                points={svgPoints([toScreen([0, 0]), toScreen(elbow), [x, y]])}
                stroke="var(--fr-faint)"
                strokeWidth="11"
                strokeLinejoin="round"
                fill="none"
              />
              {vector && (
                <line
                  {...svgLine(
                    [x - 400 * fx, y + 400 * fy],
                    [x + 400 * fx, y - 400 * fy]
                  )}
                  stroke={force}
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
              )}
              {joints.map(({ center, foot }, i) => (
                <g key={i} stroke={colors[i]} strokeWidth="3">
                  {vector && (
                    <>
                      <line {...svgLine(center, foot)} />
                      <circle {...svgCircle(foot, 3)} fill={colors[i]} />
                    </>
                  )}
                  <circle {...svgCircle(center, 9)} fill="var(--fr-surface)" />
                </g>
              ))}
              {m !== 0 && (
                <g
                  transform={`translate(${x} ${y}) scale(1 ${m > 0 ? 1 : -1})`}
                >
                  <path
                    d="M23 0A23 23 0 1 0 0 23"
                    stroke="var(--fr-tangent)"
                    strokeWidth="3"
                    fill="none"
                  />
                  <path d="M7 23L-3 18V28Z" fill="var(--fr-tangent)" />
                </g>
              )}
              <circle {...svgCircle([x, y], 4)} fill={force} />
              {vector && (
                <>
                  <line {...vector.line} stroke={force} strokeWidth="4" />
                  <polygon points={vector.head} fill={force} />
                </>
              )}
            </svg>
            <div>
              격자 한 칸은 1 m입니다.{" "}
              {vector
                ? "화살표는 로봇이 환경에 가하는 힘이고 점선은 그 작용선입니다. 파란색은 어깨, 초록색은 팔꿈치에서 작용선까지의 수직 거리를 표시합니다."
                : "힘이 0이므로 작용선이 없습니다."}{" "}
              {m !== 0 && "원호는 끝점에 더한 모멘트의 방향입니다."}
            </div>
          </div>
          <div>
            <RangeField
              id={id + "b"}
              label="팔꿈치 θ₂"
              value={b}
              min={-180}
              max={180}
              step={1}
              onChange={(v) => set((p) => ({ ...p, b: v }))}
              display={b + "°"}
            />
            <RangeField
              id={id + "x"}
              label={
                <>
                  힘 F<sub>x</sub>
                </>
              }
              value={fx}
              min={-4}
              max={4}
              step={1}
              onChange={(v) => set((p) => ({ ...p, fx: v }))}
              display={fx + " N"}
            />
            <RangeField
              id={id + "y"}
              label={
                <>
                  힘 F<sub>y</sub>
                </>
              }
              value={fy}
              min={-4}
              max={4}
              step={1}
              onChange={(v) => set((p) => ({ ...p, fy: v }))}
              display={fy + " N"}
            />
            <RangeField
              id={id + "m"}
              label="모멘트 m"
              value={m}
              min={-2}
              max={2}
              step={0.5}
              onChange={(v) => set((p) => ({ ...p, m: v }))}
              display={fmt(m, 1) + " N·m"}
            />
          </div>
        </div>
        <div className="pair">
          {joints.map(({ moment }, i) => (
            <div className="output" key={i}>
              <strong style={{ color: colors[i] }}>
                {i === 0 ? "어깨 τ₁" : "팔꿈치 τ₂"} = {fmt(torques[i]!)} N·m
              </strong>
              {vector && (
                <div>작용선까지 {fmt(Math.abs(moment) / norm, 3)} m</div>
              )}
              <div>힘의 모멘트 {fmt(moment)} N·m</div>
            </div>
          ))}
        </div>
        <div>
          각 모터의 토크는 힘의 모멘트에 m을 더한 값입니다. 반시계 방향이
          양수입니다.
        </div>
        <div className="values">
          <b>공간 축으로 계산한 (τ₁, τ₂)</b> <span>{pair(fromSpace)} N·m</span>
        </div>
        <div className="values">
          <b>물체 축으로 계산한 (τ₁, τ₂)</b> <span>{pair(fromBody)} N·m</span>
        </div>
      </div>
      <style jsx>{`
        .lab {
          font-variant-numeric: tabular-nums;
        }
        .lab :global(.choice) {
          min-height: 2.75rem;
          flex: 1 1 auto;
          padding: 0.3rem;
        }
        .lab :global(.field) {
          grid-template-columns: 4.5rem minmax(0, 1fr) 5rem;
        }
        .lab :global(.field label) {
          grid-column: auto;
        }
        .lab :global(input) {
          min-height: 2.75rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 22rem;
          margin: auto;
          overflow: hidden;
        }
        .pair {
          display: grid;
          align-items: center;
          gap: 0.6rem;
          margin: 0.75rem 0;
        }
        .output {
          background: var(--fr-gap);
          padding: 0.65rem;
          border-radius: 0.4rem;
        }
        .values {
          display: flex;
          justify-content: space-between;
          gap: 0.3rem;
          flex-wrap: wrap;
          border-top: 1px solid var(--fr-border);
          margin-top: 0.5rem;
          padding-top: 0.5rem;
        }
        @container (min-width: 500px) {
          .pair {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
