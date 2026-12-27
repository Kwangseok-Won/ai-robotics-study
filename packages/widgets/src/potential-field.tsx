"use client"

import { useEffect, useId, useMemo, useState } from "react"
import {
  type FieldPoint,
  fieldCenterX,
  fieldGaps,
  fieldGoalHeights,
  fieldGoalX,
  fieldRadius,
  potentialAt,
  traceField,
} from "@workspace/kinematics"
import { svgNum, svgPoints } from "./svg-number"

const px = (x: number) => svgNum(24 + 40 * x)
const py = (y: number) => svgNum(158 - 40 * y)
const project = ([x, y]: FieldPoint): FieldPoint => [px(x), py(y)]
const fmt = (x: number) => (Math.abs(x) < 0.0005 ? 0 : x).toFixed(3)

// All arrows depict direction only. Omit samples in or very close to a disk.
function directionField(gap: number, goalY: number) {
  const arrows: string[] = []
  for (let i = 1; i <= 17; i++) {
    for (let j = -6; j <= 6; j++) {
      const x = i * 0.5,
        y = j * 0.5
      if (
        Math.hypot(x - fieldCenterX, Math.abs(y) - fieldRadius - gap / 2) <
        fieldRadius + 0.2
      )
        continue
      if (
        Math.hypot(x - fieldGoalX, y - goalY) < 0.48 ||
        Math.hypot(x - 1, y) < 0.45
      )
        continue
      const {
        force: [fx, fy],
      } = potentialAt([x, y], gap, goalY)
      const length = Math.hypot(fx, fy)
      if (length < 1e-6) continue
      const point = (a: number, b: number) =>
        [
          svgNum(px(x) + (a * fx + b * fy) / length),
          svgNum(py(y) + (-a * fy + b * fx) / length),
        ].join(",")
      arrows.push(
        "M" +
          point(-5, 0) +
          "L" +
          point(5, 0) +
          "M" +
          point(1, -3) +
          "L" +
          point(5, 0) +
          "L" +
          point(1, 3)
      )
    }
  }
  return arrows.join("")
}

// Cross-section of the field, not a plot of elapsed time. Both disks
// stay clear of the entire line y=0 for every selectable gap.
function Profile({ gap, x }: { gap: number; x: number }) {
  const height = (p: number) => svgNum(90 - 15 * p)
  const samples = useMemo(
    () =>
      svgPoints(
        Array.from({ length: 143 }, (_, i): FieldPoint => {
          const at = 1 + i / 20
          return [px(at), height(potentialAt([at, 0], gap, 0).potential)]
        })
      ),
    [gap]
  )
  const value = potentialAt([x, 0], gap, 0).potential
  return (
    <svg
      viewBox="0 0 408 116"
      width="100%"
      role="img"
      aria-label={"직선 y가 0인 경로의 포텐셜. 현재 높이 " + fmt(value)}
    >
      <path
        d="M64 8V90H390 M64 15H348 M64 45H348 M64 75H348"
        stroke="currentColor"
        opacity=".18"
        fill="none"
      />
      <path
        d="M184 10V90"
        stroke="currentColor"
        opacity=".45"
        strokeDasharray="3 4"
      />
      <g fill="currentColor" fontSize="15" textAnchor="middle">
        <text x="17" y="22" fontWeight="bold">
          P
        </text>
        <text x="45" y="20">
          5
        </text>
        <text x="45" y="50">
          3
        </text>
        <text x="45" y="80">
          1
        </text>
        <text x="64" y="110">
          1
        </text>
        <text x="184" y="110">
          4
        </text>
        <text x="348" y="110">
          8.1
        </text>
        <text x="389" y="110" fontWeight="bold">
          x
        </text>
      </g>
      <polyline
        points={samples}
        stroke="var(--path)"
        strokeWidth="3"
        fill="none"
        strokeLinejoin="round"
      />
      <circle
        cx={px(x)}
        cy={height(value)}
        r="5"
        stroke="var(--path)"
        fill="var(--surface)"
        strokeWidth="3"
      />
    </svg>
  )
}

export function PotentialField() {
  const id = useId()
  const [gap, setGap] = useState(0.6)
  const [goalY, setGoalY] = useState(0)
  const [frame, setFrame] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const { points, status } = useMemo(() => traceField(gap, goalY), [gap, goalY])
  const arrows = useMemo(() => directionField(gap, goalY), [gap, goalY])
  const last = points.length - 1
  const step = frame ?? last
  const q = points[step]!
  const here = potentialAt(q, gap, goalY)
  const distance = Math.hypot(fieldGoalX - q[0], goalY - q[1])
  const result =
    step !== last
      ? step === 0
        ? "출발점"
        : "이동 중"
      : status === "stalled"
        ? "목표 도달 전 정지"
        : status === "goal"
          ? "목표 도착"
          : "계산 횟수 한도"
  const goalX = px(fieldGoalX)
  const goalTop = py(goalY)
  const height = fieldRadius + gap / 2
  const moving = playing && step < last
  useEffect(() => {
    if (!moving) return
    // Scale playback to the run length. Each displayed point is an actual Euler step.
    const increment = Math.ceil(last / 140)
    const timer = setInterval(
      () => setFrame((i) => Math.min(last, (i ?? 0) + increment)),
      40
    )
    return () => clearInterval(timer)
  }, [moving, last])

  function seek(index: number | null) {
    setPlaying(false)
    setFrame(index)
  }

  return (
    <figure className="field" aria-label="점 로봇의 가상 포텐셜 필드 실습">
      <figcaption>통로를 지나 목표까지 갈 수 있을까요?</figcaption>
      <div className="settings">
        {[
          {
            name: "gap",
            title: "통로 폭",
            values: fieldGaps,
            current: gap,
            change: setGap,
          },
          {
            name: "goal",
            title: "목표 y 좌표",
            values: fieldGoalHeights,
            current: goalY,
            change: setGoalY,
          },
        ].map(({ name, title, values, current, change }) => (
          <fieldset key={name}>
            <legend>{title}</legend>
            <div className="choices">
              {values.map((value) => (
                <label key={value}>
                  <input
                    type="radio"
                    name={id + name}
                    checked={value === current}
                    onChange={() => {
                      change(value)
                      seek(null)
                    }}
                  />
                  <span>{value}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="layout">
        <div>
          <svg
            viewBox="0 0 408 316"
            className="map"
            width="100%"
            role="img"
            aria-label={
              "출발 (1, 0), 목표 (8.1, " +
              goalY +
              "), 현재 위치 (" +
              fmt(q[0]) +
              ", " +
              fmt(q[1]) +
              ")"
            }
          >
            <defs>
              <pattern
                id={id + "grid"}
                width="40"
                height="40"
                x="24"
                y="38"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M0 40V0H40"
                  fill="none"
                  stroke="var(--study-grid)"
                  strokeWidth="1.4"
                />
              </pattern>
              <pattern
                id={id + "stripes"}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
              >
                <rect width="8" height="8" fill="var(--study-orange-soft)" />
                <path
                  d="M0 8L8 0"
                  stroke="var(--study-orange)"
                  strokeWidth="1.8"
                />
              </pattern>
            </defs>
            <rect width="408" height="316" fill={"url(#" + id + "grid)"} />
            <path
              d={arrows}
              stroke="var(--study-line)"
              opacity=".68"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <g fill="var(--study-muted)" fontSize="14" textAnchor="middle">
              {[-3, 0, 3].map((y) => (
                <text key={y} x="13" y={py(y) + 5}>
                  {y}
                </text>
              ))}
              <text x="13" y="17">
                y
              </text>
              <text x="395" y="308">
                x
              </text>
              {[1, 4, fieldGoalX].map((x) => (
                <text key={x} x={px(x)} y="308">
                  {x}
                </text>
              ))}
            </g>
            {[-height, height].map((y) => (
              <g key={y}>
                <circle
                  cx={px(fieldCenterX)}
                  cy={py(y)}
                  r={svgNum(40 * fieldRadius)}
                  stroke="var(--study-orange)"
                  strokeWidth="2"
                  fill={"url(#" + id + "stripes)"}
                />
                <text
                  x={px(fieldCenterX)}
                  y={py(y) + 5}
                  fontSize="15"
                  textAnchor="middle"
                  fill="var(--study-orange)"
                >
                  장애물
                </text>
              </g>
            ))}
            <polyline
              points={svgPoints(points.slice(0, step + 1).map(project))}
              stroke="var(--study-cyan)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <circle
              cx={px(1)}
              cy={py(0)}
              r="5"
              fill="var(--study-bg)"
              stroke="var(--study-cyan)"
              strokeWidth="2.5"
            />
            <circle
              cx={goalX}
              cy={goalTop}
              r="12"
              fill="var(--study-panel)"
              stroke="var(--study-yellow)"
              strokeWidth="2.5"
            />
            <path
              d={
                "M" +
                (goalX - 6) +
                " " +
                goalTop +
                "h12M" +
                goalX +
                " " +
                (goalTop - 6) +
                "v12"
              }
              stroke="var(--study-yellow)"
              strokeWidth="2.5"
            />
            <g
              fontWeight="bold"
              fontSize="16"
              textAnchor="middle"
              stroke="var(--study-bg)"
              strokeWidth="5"
              paintOrder="stroke"
            >
              <text x={px(1)} y="139" fill="var(--study-cyan)">
                출발
              </text>
              <text
                x={goalX}
                y={goalTop + (goalY >= 2 ? 32 : -21)}
                fill="var(--study-yellow)"
              >
                목표
              </text>
            </g>
            <circle
              cx={px(q[0])}
              cy={py(q[1])}
              r="7"
              fill="var(--study-cyan)"
              stroke="var(--study-bg)"
              strokeWidth="2"
            />
          </svg>
          <div className="timeline">
            <button
              type="button"
              onClick={() => {
                if (step === last) setFrame(0)
                setPlaying(!moving)
              }}
            >
              {moving ? "일시 정지" : "재생"}
            </button>
            <input
              type="range"
              aria-label="이동 단계"
              min={0}
              max={last}
              value={step}
              onChange={(e) => seek(e.target.valueAsNumber)}
            />
            <button type="button" onClick={() => seek(null)}>
              끝
            </button>
          </div>
        </div>
        <div className="reading">
          <div className="status" aria-live="polite">
            <strong>{result}</strong>
            <span aria-hidden="true">
              {step} / {last}
            </span>
          </div>
          <dl>
            <div>
              <dt>목표까지 거리</dt>
              <dd>{distance.toFixed(6)}</dd>
            </div>
            <div>
              <dt>포텐셜 P</dt>
              <dd>{fmt(here.potential)}</dd>
            </div>
          </dl>
          <div className="vectors">
            <span />
            <span>x</span>
            <span>y</span>
            {(
              [
                ["현재 위치", q],
                ["목표의 힘", here.attraction],
                ["두 원의 힘", here.repulsion],
                ["합력", here.force],
              ] as const
            ).map(([label, vector]) => (
              <div key={label}>
                <span>{label}</span>
                <span>{fmt(vector[0])}</span>
                <span>{fmt(vector[1])}</span>
              </div>
            ))}
          </div>
          <p>
            작은 화살표는 합력의 방향을, 민트색 선은 지나온 길을 나타냅니다.
          </p>
        </div>
      </div>
      {goalY === 0 && (
        <div className="section">
          <strong>직선 y = 0을 따라 본 포텐셜</strong>
          <Profile gap={gap} x={q[0]} />
        </div>
      )}
      <style jsx>{`
        .field {
          --path: var(--study-cyan);
          --surface: var(--study-bg);
          --edge: color-mix(in srgb, currentColor 20%, transparent);
          background: var(--surface);
          border: 1px solid var(--edge);
          border-radius: 16px;
          padding: clamp(10px, 2vw, 20px);
          margin: 1.2rem auto;
          font-size: 0.94rem;
          line-height: 1.5;
          font-variant-numeric: tabular-nums;
          container-type: inline-size;
        }
        figcaption {
          font-weight: 700;
          font-size: 1.06rem;
        }
        .settings,
        .layout {
          display: grid;
          gap: 10px;
          margin-top: 12px;
        }
        .settings {
          margin-bottom: 16px;
        }
        fieldset {
          padding: 0;
          margin: 0;
          border: none;
          min-width: 0;
        }
        legend {
          font-size: 0.88rem;
          font-weight: 600;
          padding: 0;
          margin-bottom: 5px;
        }
        .choices,
        .timeline,
        .status,
        dl div {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        label {
          flex: 1;
          position: relative;
          cursor: pointer;
          margin: 0;
        }
        label input {
          position: absolute;
          opacity: 0;
          width: 100%;
          height: 100%;
          margin: 0;
          cursor: pointer;
        }
        label span,
        button {
          display: grid;
          place-items: center;
          background: transparent;
          color: inherit;
          border: 1px solid var(--edge);
          border-radius: 8px;
          padding: 6px 2px;
          min-height: 40px;
          font: inherit;
          cursor: pointer;
        }
        label input:checked + span {
          border-color: var(--path);
          font-weight: 700;
          background: color-mix(in srgb, var(--path) 11%, transparent);
          color: var(--path);
        }
        label input:focus-visible + span,
        button:focus-visible,
        input[type="range"]:focus-visible {
          outline: 2px solid var(--path);
          outline-offset: 2px;
        }
        button:hover,
        label:hover span {
          border-color: var(--path);
        }
        button {
          padding: 6px 12px;
        }
        button:first-child {
          min-width: 5.6rem;
          background: var(--path);
          color: var(--surface);
        }
        .map {
          background: var(--study-bg);
          display: block;
          border-radius: 11px;
        }
        .timeline {
          margin-top: 9px;
          gap: 10px;
        }
        input[type="range"] {
          min-width: 0;
          width: 100%;
          flex: 1;
          accent-color: var(--path);
          cursor: pointer;
          margin: 0;
          height: 36px;
        }
        .status,
        dl div {
          justify-content: space-between;
          gap: 5px;
        }
        .status {
          color: var(--path);
          border-bottom: 1px solid var(--edge);
          padding: 4px 0 8px;
        }
        .status span {
          font-size: 0.84rem;
        }
        dl {
          margin: 8px 0 0;
        }
        dt,
        dd {
          margin: 0;
          font-weight: normal;
        }
        dd {
          font-weight: 600;
        }
        .vectors {
          display: grid;
          grid-template-columns: 1.35fr 1fr 1fr;
          text-align: right;
          gap: 4px;
          margin-top: 10px;
          font-size: 0.89rem;
        }
        .vectors div {
          display: contents;
        }
        .vectors div span:first-child {
          text-align: left;
        }
        .vectors div:last-child span {
          color: var(--path);
          font-weight: bold;
          border-top: 1px solid var(--edge);
          padding-top: 5px;
        }
        p {
          margin: 10px 0 0;
          font-size: 0.86rem;
        }
        .section {
          border-top: 1px solid var(--edge);
          margin-top: 14px;
          padding-top: 10px;
        }
        .section :global(svg) {
          display: block;
          max-width: 33rem;
          margin: 0 auto;
        }
        @container (min-width: 490px) {
          .settings {
            grid-template-columns: 3fr 5fr;
            gap: 16px;
          }
        }
        @container (min-width: 620px) {
          .layout {
            grid-template-columns: minmax(0, 1.6fr) minmax(15rem, 1fr);
            gap: 20px;
            align-items: center;
          }
        }
      `}</style>
    </figure>
  )
}
