"use client"

import { useId, useState } from "react"
import { wristTransform } from "@workspace/kinematics/homogeneous"
import type { Vec3 } from "@workspace/kinematics/se3"
import { Choices, RangeField, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum } from "./svg-number"

type Mode = "point" | "displacement" | "reversed"
const spin = "var(--fr-accent)"
const shift = "var(--fr-force)"
const result = "var(--fr-stick)"
const grid = Array.from({ length: 13 }, (_, i) => i - 6)
const x = (n: number) => svgNum(150 + 21 * n)
const y = (n: number) => svgNum(150 - 21 * n)
const screen = ([a, b]: Vec3) => [x(a), y(b)] as const
const pair = ([a, b]: Vec3) => `(${Number(fmt(a))}, ${Number(fmt(b))})`

export function HomogeneousLab() {
  const id = useId()
  const [mode, setMode] = useState<Mode>("point")
  const [angle, setAngle] = useState(90)
  const [offset, setOffset] = useState<"wrist" | "zero">("wrist")
  const shifted = offset === "wrist"
  const { start, point, displacement, translated, reversed } = wristTransform(
    angle,
    shifted
  )
  const swap = mode === "reversed"
  const vector = mode === "displacement"
  const middle = swap ? translated : displacement
  const end = swap ? reversed : vector ? displacement : point
  const before = swap ? translated : start
  const after = swap ? reversed : displacement
  const radius = svgNum(21 * Math.hypot(before[0], before[1]))
  const move = shifted && !vector
  const first = swap ? "이동" : "회전"
  const second = swap ? "회전" : vector ? "이동 생략" : "이동"
  const relation = angle % 90 === 0 ? "=" : "≈"
  const [mx, my] = screen(middle)

  return (
    <RebuiltFigure
      label="회전과 이동 순서, 점과 변위 비교"
      title="같은 두 수 (2, 0)은 어디로 갈까요?"
      source={{
        name: "Modern Robotics 3.3.1절",
        href: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/",
      }}
      note={
        <>
          <a href="https://cs418.cs.illinois.edu/website/text/math2.html#translation">
            일리노이대 CS 418 2.1절
          </a>
          의 평행이동 행렬도 사용했습니다. 수업용으로 길이와 각도를 정하고 z축
          둘레의 회전을 위에서 보았습니다. 좌표는 소수 둘째 자리까지 표시합니다.
        </>
      }
    >
      <div className="controls">
        <Choices<Mode>
          label="계산"
          value={mode}
          onChange={setMode}
          options={[
            { value: "point", label: "점 (w=1)" },
            { value: "displacement", label: "변위 (w=0)" },
            { value: "reversed", label: "순서 바꾸기" },
          ]}
        />
        <Choices<"wrist" | "zero">
          label="이동"
          value={offset}
          onChange={setOffset}
          options={[
            { value: "wrist", label: "p = (3, 1)" },
            { value: "zero", label: "p = (0, 0)" },
          ]}
        />
        <RangeField
          id={id}
          label="회전각"
          min={-180}
          max={180}
          step={15}
          value={angle}
          display={`${angle}°`}
          onChange={setAngle}
        />
      </div>
      <div className="comparison">
        <svg
          viewBox="0 0 300 300"
          role="img"
          aria-label={`한 칸은 1 cm입니다. (2, 0)에서 ${first} 후 ${pair(middle)}, ${second} 후 결과는 ${pair(end)} cm입니다.`}
          fontSize="14"
          fill="currentColor"
          textAnchor="middle"
        >
          {grid.map((n) => (
            <g key={n}>
              <path
                d={`M${x(n)} 24v252 M24 ${y(n)}h252`}
                stroke={n ? "var(--fr-border)" : "var(--fr-muted)"}
              />
              {n % 2 === 0 && (
                <g fill="var(--fr-muted)">
                  <text x={x(n)} y="294">
                    {n}
                  </text>
                  <text x="10" y={y(n) + 5}>
                    {n}
                  </text>
                </g>
              )}
            </g>
          ))}
          <path d="M144 29L150 18L156 29Z M271 144L282 150L271 156Z" />
          <text x="291" y="154">
            x
          </text>
          <text x="150" y="11">
            y
          </text>
          <text x="24" y="15" textAnchor="start">
            월드 좌표계 S
          </text>
          <text x="275" y="15" textAnchor="end">
            한 칸 1 cm
          </text>
          <circle cx="150" cy="150" r="3" />
          {angle !== 0 && (
            <path
              d={`M${screen(before)}A${radius} ${radius} 0 0 ${angle > 0 ? 0 : 1} ${screen(after)}`}
              fill="none"
              stroke={spin}
              strokeWidth="3"
            />
          )}
          {move && (
            <line
              {...svgLine(
                screen(swap ? start : displacement),
                screen(swap ? translated : point)
              )}
              stroke={shift}
              strokeDasharray="6 3"
              strokeWidth="3"
            />
          )}
          <circle
            {...svgCircle(screen(start), 6)}
            stroke="currentColor"
            strokeWidth="2"
            fill="var(--fr-gap)"
          />
          {angle !== 0 && move && (
            <rect
              x={svgNum(mx - 4)}
              y={svgNum(my - 4)}
              width="8"
              height="8"
              fill={swap ? shift : spin}
            />
          )}
          {vector ? (
            <g transform={`translate(150 150) rotate(${-angle})`}>
              <line x2="34" stroke={result} strokeWidth="3" />
              <path d="M31 -5L42 0L31 5Z" fill={result} />
            </g>
          ) : (
            <circle
              {...svgCircle(screen(end), 5)}
              fill={result}
              stroke="var(--fr-gap)"
              strokeWidth="1.5"
            />
          )}
        </svg>
        <div aria-live="polite">
          <div className="step">
            ○ 입력 q = {pair(start)} cm · w={end[2]}
          </div>
          <div className="step">
            <b style={{ color: swap ? shift : spin }}>1. {first}</b>
            <span>
              {swap ? "q + p =" : `Rq ${relation}`} {pair(middle)} cm
            </span>
          </div>
          <div className="step">
            <b style={{ color: swap ? spin : shift }}>2. {second}</b>
            <span>
              {swap ? "R(q + p)" : `Rq + ${end[2]} × p`} {relation}{" "}
              <strong>{pair(end)} cm</strong>
            </span>
          </div>
          {vector ? (
            <>
              두 점을 똑같이 평행이동하면 그 차이는 그대로입니다. 원점에서 그린
              화살표는 회전한 변위입니다.
            </>
          ) : swap ? (
            <>
              월드 좌표계에서 점을 먼저 옮기고 원점 둘레로 돌립니다. 이동량 p도
              함께 돕니다. 회전부터 하면 {pair(point)} cm입니다.
            </>
          ) : (
            <>
              손목 좌표계 B에서 읽은 값을 월드 좌표계 S로 바꿉니다. 원호는 회전
              계산을, 점선은 손목 원점의 위치 p를 더하는 단계를 나타냅니다.
            </>
          )}
        </div>
      </div>
      <style jsx>{`
        .controls :global(.choices) {
          gap: 0.35rem;
        }
        .controls :global(.choice) {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0.25rem;
        }
        .controls :global(input) {
          min-height: 2.75rem;
        }
        @container (max-width: 300px) {
          .controls :global(.choices-label) {
            flex-basis: 100%;
          }
        }
        .comparison {
          display: grid;
          gap: 0.9rem;
          align-items: center;
          margin-top: 1rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 24rem;
          margin: 0 auto;
        }
        .step {
          display: grid;
          gap: 0.2rem;
          border-bottom: 1px solid var(--fr-border);
          margin-bottom: 0.6rem;
          padding-bottom: 0.6rem;
          font-variant-numeric: tabular-nums;
        }
        strong {
          color: var(--fr-stick);
          font-size: 1.02rem;
          white-space: nowrap;
        }
        @container (min-width: 530px) {
          .comparison {
            grid-template-columns: 1.2fr 1fr;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
