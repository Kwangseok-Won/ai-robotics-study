"use client"

import { lazy, useState, type ReactNode } from "react"
import {
  jointPaths,
  rightTriangle,
  type Geometry,
} from "@workspace/kinematics/non-euclidean"
import { ModelToggle } from "./model-toggle"
import { svgNum } from "./svg-number"

const Globe = lazy(async () => ({
  default: (await import("./spherical-triangle")).SphericalTriangle,
}))
const blue = "var(--study-blue)",
  green = "var(--study-green)",
  ink = "var(--study-ink)",
  amber = "var(--study-orange)"

function Lab({
  title,
  reset,
  children,
}: {
  title: string
  reset: () => void
  children: ReactNode
}) {
  return (
    <section aria-label={title} className="geometry-lab not-prose">
      <div className="heading">
        <strong>{title}</strong>
        <button type="button" onClick={reset}>
          초기화
        </button>
      </div>
      {children}
      <style jsx>{`
        .geometry-lab {
          border-radius: 1rem;
          color: var(--study-ink);
          background: var(--study-panel);
          padding: clamp(0.75rem, 3vw, 1.25rem);
          margin: 1.25rem 0;
          max-width: 42rem;
          font-size: 1rem;
          line-height: 1.55;
          font-variant-numeric: tabular-nums;
        }
        .heading {
          display: flex;
          gap: 0.6rem;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
        }
        .heading strong {
          font-size: 1.12rem;
        }
        .heading button {
          padding: 0.4rem 0.65rem;
          border: 1px solid var(--study-border);
          font: inherit;
          font-size: 0.9rem;
          color: inherit;
          background: var(--study-bg);
          white-space: nowrap;
          border-radius: 0.5rem;
          cursor: pointer;
        }
        .geometry-lab :global(.drawing) {
          display: block;
          background: var(--study-bg);
          border-radius: 0.75rem;
          width: 100%;
          height: auto;
          margin: 0.75rem 0;
        }
        .geometry-lab :global(.note) {
          font-size: 0.95rem;
          line-height: 1.6;
          margin: 0.625rem 0 0;
        }
        .geometry-lab :global(.controls) {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          flex-wrap: wrap;
          margin: 0.6rem 0;
          font-weight: 600;
        }
        .geometry-lab :global(input) {
          accent-color: var(--study-blue);
          cursor: pointer;
          min-height: 1.75rem;
        }
        .geometry-lab :global(input[type="range"]) {
          flex: 1;
          min-width: 6rem;
          margin: 0;
          width: 100%;
        }
        .geometry-lab :global(input[type="checkbox"]) {
          width: 1.25rem;
          margin: 0;
        }
        .geometry-lab :global(button:focus-visible),
        .geometry-lab :global(input:focus-visible) {
          outline: 3px solid var(--study-blue);
          outline-offset: 2px;
        }
      `}</style>
    </section>
  )
}

// The display y-axis points down. All joint coordinates and travel are signed degrees.
function point(degrees: number, radius: number) {
  const t = (degrees * Math.PI) / 180
  return [
    svgNum(220 + radius * Math.cos(t)),
    svgNum(134 - radius * Math.sin(t)),
  ] as const
}

function arc(start: number, travel: number, radius: number) {
  return `M ${point(start, radius)} A ${radius} ${radius} 0 ${Math.abs(travel) > 180 ? 1 : 0} ${travel > 0 ? 0 : 1} ${point(start + travel, radius)}`
}

const degrees = (n: number) => (n < 0 ? "−" : "") + Math.abs(n) + "°"

export function JointRoutes() {
  const [goal, setGoal] = useState(-170)
  const [blocked, setBlocked] = useState(false)
  const [progress, setProgress] = useState(50)
  const { direct, wrapped, best, tie } = jointPaths(goal, blocked)
  const current = 170 + (best * progress) / 100
  const [x, y] = point(current, 89)
  const [sx, sy] = point(170, 98)
  const [gx, gy] = point(goal, 98)
  const result = tie
    ? "두 방향 모두 180°"
    : best > 0
      ? "반시계 방향 " + degrees(best)
      : "시계 방향 " + degrees(-best)
  return (
    <Lab
      title="회전 joint의 두 경로"
      reset={() => {
        setGoal(-170)
        setBlocked(false)
        setProgress(50)
      }}
    >
      <label className="controls">
        목표 각도
        <input
          aria-label="목표 각도"
          type="range"
          min="-170"
          max="-10"
          step="10"
          value={goal}
          onChange={(e) => setGoal(e.currentTarget.valueAsNumber)}
        />
        <b>{degrees(goal)}</b>
      </label>
      <label className="controls">
        <input
          type="checkbox"
          checked={blocked}
          onChange={(e) => setBlocked(e.currentTarget.checked)}
        />
        175°부터 185°까지 통과 금지
      </label>
      <svg
        className="drawing"
        viewBox="0 0 440 273"
        role="img"
        aria-label={`170°에서 ${degrees(goal)}까지 ${result}. 진행률 ${progress}%, 현재 ${degrees(current)}.`}
      >
        <g fill={ink} fontSize="18" textAnchor="middle">
          <path
            d="M103 134H337M220 24V244"
            stroke="var(--study-border)"
            strokeDasharray="5 5"
          />
          {Array.from({ length: 36 }, (_, i) => (
            <path
              key={i}
              d={`M ${point(i * 10, 105)} L ${point(i * 10, 110)}`}
              stroke="var(--study-line)"
              strokeWidth={i % 9 === 0 ? 2 : 1}
            />
          ))}
          <path
            d={arc(170, direct, 98)}
            stroke={blue}
            strokeWidth={best < 0 ? 8 : 4}
            strokeDasharray={best > 0 ? "7 4" : undefined}
            fill="none"
          />
          <path
            d={arc(170, wrapped, 98)}
            stroke={green}
            strokeWidth={best > 0 ? 8 : 4}
            strokeDasharray={best < 0 && !tie ? "7 4" : undefined}
            fill="none"
          />
          {blocked && (
            <path
              d={arc(175, 10, 98)}
              stroke="var(--study-red)"
              strokeWidth="19"
              fill="none"
            />
          )}
          <path
            d={`M220 134 L${sx} ${sy} M220 134 L${gx} ${gy}`}
            stroke="var(--study-border)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <path
            d={`M220 134 L${x} ${y}`}
            stroke={amber}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="220" cy="134" r="10" fill={ink} />
          <circle
            cx={x}
            cy={y}
            r="7"
            fill={amber}
            stroke="var(--study-bg)"
            strokeWidth="2"
          />
          <circle
            cx={sx}
            cy={sy}
            r="6"
            fill="var(--study-bg)"
            stroke={ink}
            strokeWidth="3"
          />
          <circle
            cx={gx}
            cy={gy}
            r="7"
            fill={ink}
            stroke="var(--study-bg)"
            strokeWidth="2"
          />
          <text x="220" y="19">
            90°
          </text>
          <text x="220" y="264">
            −90°
          </text>
          <text x="365" y="140">
            0°
          </text>
          <text x="56" y="140" fill={blocked ? "var(--study-red)" : ink}>
            {blocked ? "금지" : "±180°"}
          </text>
          <text x="61" y="91">
            출발 170°
          </text>
          <path d={`M62 99 L${sx - 6} ${sy - 2}`} stroke={ink} fill="none" />
          <text x="375" y="249" fontSize="17">
            ● 목표
          </text>
        </g>
      </svg>
      <div className="options">
        <span>
          반시계 <b>{wrapped}°</b>
          {blocked && " (금지)"}
        </span>
        <span>
          시계 <b>{-direct}°</b>
        </span>
      </div>
      <label className="controls">
        진행률
        <input
          aria-label="진행률"
          type="range"
          min="0"
          max="100"
          step="5"
          value={progress}
          onChange={(e) => setProgress(e.currentTarget.valueAsNumber)}
        />
        <b>{progress}%</b>
      </label>
      <div aria-live="polite" className="result">
        <strong>{result}</strong>
        {tie && " · 시계 방향으로 표시"}
        <br />
        주황색 팔의 각도 <b>{degrees(current)}</b>
        {current > 180 && <> = {degrees(current - 360)}</>}
      </div>
      <style jsx>{`
        .options {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem 1.3rem;
        }
        .options span {
          color: var(--study-green);
        }
        .options span + span {
          color: var(--study-blue);
        }
        .result {
          border-left: 4px solid var(--study-orange);
          padding-left: 0.8rem;
          margin-top: 0.65rem;
        }
      `}</style>
    </Lab>
  )
}

const geometries: Record<Geometry, string> = {
  sphere: "구면",
  plane: "평면",
  hyperbolic: "쌍곡평면",
}
const spaces = Object.keys(geometries) as Geometry[]
const format = (n: number) => String(Number(n.toFixed(4)))

// A conformal picture, scaled to make OA and OB coincide across the three models.
// The tangent of AB at A makes 45° − angle with the screen's horizontal axis.
function boundary(angle: number) {
  if (angle === 45) return "M92 94 H348"
  const bend = ((angle - 45) * Math.PI) / 180
  const radius = svgNum(128 / Math.abs(Math.sin(bend)))
  return `M92 94 A ${radius} ${radius} 0 0 ${bend > 0 ? 1 : 0} 348 94`
}

export function TriangleLab() {
  const [kind, choose] = useState<Geometry>("sphere")
  const [size, resize] = useState(90)
  const { r, angle, side, sum } = rightTriangle(kind, size)
  const edge = boundary(angle)
  return (
    <Lab
      title="세 공간에서 삼각형 만들기"
      reset={() => {
        choose("sphere")
        resize(90)
      }}
    >
      <div role="group" aria-label="기하 선택" className="choices">
        {spaces.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kind === k}
            onClick={() => choose(k)}
          >
            {geometries[k]}
          </button>
        ))}
      </div>
      <label className="controls">
        두 변의 길이 r
        <input
          type="range"
          aria-label="두 변의 길이"
          min="30"
          max="90"
          step="15"
          value={size}
          aria-valuetext={format(r)}
          onChange={(e) => resize(e.currentTarget.valueAsNumber)}
        />
        <b>{format(r)}</b>
      </label>
      <svg
        className="drawing"
        viewBox="0 0 440 274"
        role="img"
        aria-label={`${geometries[kind]}에서 O는 직각이고 A와 B는 각각 ${format(angle)}°입니다. 내각 합은 ${format(sum)}°입니다.`}
      >
        <path d={edge + " L220 222Z"} fill="var(--study-cyan-soft)" />
        <path
          d="M92 94L220 222 348 94"
          stroke={blue}
          strokeWidth="4"
          fill="none"
        />
        <path d={edge} stroke={green} strokeWidth="5" fill="none" />
        <path
          d="M207 209L220 196 233 209"
          stroke={blue}
          strokeWidth="2"
          fill="none"
        />
        <g fill={ink} fontSize="18" textAnchor="middle">
          <circle cx="92" cy="94" r="6" fill={blue} />
          <circle cx="348" cy="94" r="6" fill={blue} />
          <circle cx="220" cy="222" r="6" fill={amber} />
          <text x="220" y="26" fill={green} fontWeight="bold">
            AB = {format(side)}
          </text>
          <text x="69" y="62">
            A
          </text>
          <text x="371" y="62">
            B
          </text>
          <text x="73" y="84">
            {format(angle)}°
          </text>
          <text x="367" y="84">
            {format(angle)}°
          </text>
          <text x="220" y="252">
            O · 90°
          </text>
          <text x="92" y="173" fill={blue}>
            {format(r)}
          </text>
          <text x="348" y="173" fill={blue}>
            {format(r)}
          </text>
        </g>
      </svg>
      <strong aria-live="polite">
        {geometries[kind]}의 내각 합은 {format(sum)}°입니다.
      </strong>
      <p className="note">
        각도를 비교하기 위해 두 파란 변의 화면 길이를 고정했습니다. 실제 길이는
        숫자로 읽으세요.
      </p>
      {kind === "sphere" && (
        <ModelToggle>
          <Globe radiusDegrees={size} />
        </ModelToggle>
      )}
      <div className="results">
        <div>
          <span>공간</span>
          <span>AB 길이</span>
          <span>내각 합</span>
          <span>넓이</span>
        </div>
        {spaces.map((k) => {
          const v = rightTriangle(k, size)
          return (
            <div key={k} className={k === kind ? "active" : ""}>
              <span>{geometries[k]}</span>
              <span>{format(v.side)}</span>
              <span>{format(v.sum)}°</span>
              <span>{format(v.area)}</span>
            </div>
          )
        })}
      </div>
      <style jsx>{`
        .choices {
          display: flex;
          gap: 0.375rem;
        }
        .choices button {
          flex: 1;
          border: 1px solid var(--study-border);
          border-radius: 0.5rem;
          padding: 0.55rem 0.1rem;
          color: var(--study-ink);
          background: var(--study-bg);
          cursor: pointer;
          font: inherit;
          font-weight: 600;
        }
        .choices button[aria-pressed="true"] {
          background: var(--study-blue);
          color: var(--study-on-accent);
          border-color: var(--study-blue);
        }
        .results {
          font-size: clamp(0.8rem, 3.5vw, 0.97rem);
          margin-top: 0.85rem;
          background: var(--study-bg);
          border-radius: 0.5rem;
          overflow: hidden;
        }
        .results div {
          display: grid;
          grid-template-columns: 1fr 1fr 1.45fr 1fr;
          align-items: center;
          text-align: right;
          gap: 0.25rem;
          padding: 0.45rem 0.55rem;
        }
        .results span:first-child {
          text-align: left;
        }
        .active {
          background: var(--study-blue-soft);
          color: var(--study-blue);
          font-weight: bold;
        }
      `}</style>
    </Lab>
  )
}
