"use client"

import { lazy, useState, type ReactNode } from "react"
import { polarPoint, sensorOrigin, wallHit } from "@workspace/kinematics/polar"
import { degToRad } from "@workspace/kinematics/planar3r"
import { ModelToggle } from "./model-toggle"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const Scene = lazy(() => import("./polar-scene"))
const step = 26
const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
type Point = readonly [number, number]

function project(x: number, y: number): Point {
  return [204 + step * x, 186 - step * y]
}

function along(origin: Point, degrees: number, pixels: number): Point {
  const t = degToRad(degrees)
  return [origin[0] + pixels * Math.cos(t), origin[1] - pixels * Math.sin(t)]
}

function Plane({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      className="polar-plot"
      role="img"
      aria-label={label}
      viewBox="0 0 400 382"
    >
      <g stroke="var(--study-grid)">
        {Array.from({ length: 13 }, (_, i) => (
          <g key={i} stroke={i === 6 ? "var(--study-line)" : undefined}>
            <line x1={48 + step * i} y1="30" x2={48 + step * i} y2="342" />
            <line y1={30 + step * i} x1="48" y2={30 + step * i} x2="360" />
          </g>
        ))}
      </g>
      <g fontSize="16" fill="var(--study-muted)">
        {[-6, -3, 0, 3, 6].map((i) => (
          <g key={i}>
            <text textAnchor="middle" x={204 + step * i} y="364">
              {i}
            </text>
            <text textAnchor="end" x="39" y={192 - step * i}>
              {i}
            </text>
          </g>
        ))}
        <text x="8" y="20">
          y (m)
        </text>
        <text x="395" y="378" textAnchor="end">
          x (m)
        </text>
      </g>
      {children}
    </svg>
  )
}

function Lab({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="polar not-prose" aria-label={title}>
      {children}
      <style jsx>{`
        .polar {
          background: var(--study-panel);
          color: var(--study-ink);
          border: 1px solid var(--study-border);
          border-radius: 1rem;
          padding: clamp(0.5rem, 2vw, 1rem);
          margin: 1rem 0;
          font-size: 0.95rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.5;
          word-break: keep-all;
        }
        .polar :global(.polar-grid) {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 16rem), 1fr)
          );
          gap: 0.8rem;
          align-items: center;
        }
        .polar :global(.polar-plot) {
          background: var(--study-bg);
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: auto;
          border-radius: 0.7rem;
        }
        .polar :global(.polar-buttons) {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin: 0.45rem 0;
        }
        .polar :global(.polar-buttons button) {
          font: inherit;
          font-weight: 600;
          cursor: pointer;
          border-radius: 0.5rem;
          border: 1px solid var(--study-border);
          background: var(--study-bg);
          color: var(--study-blue);
          padding: 0.48rem 0.6rem;
          min-width: 2.9rem;
        }
        .polar :global(.polar-buttons button:hover) {
          background: var(--study-blue-soft);
        }
        .polar :global(.polar-buttons button[aria-pressed="true"]) {
          background: var(--study-blue);
          color: var(--study-on-accent);
          border-color: var(--study-blue);
        }
        .polar :global(.polar-buttons button:disabled) {
          color: var(--study-muted);
          cursor: default;
        }
        .polar :global(label) {
          display: block;
          margin: 0.5rem 0;
          font-weight: 600;
        }
        .polar :global(label b) {
          float: right;
          color: var(--study-blue);
        }
        .polar :global(input) {
          display: block;
          width: 100%;
          min-height: 2rem;
          accent-color: var(--study-blue);
          cursor: pointer;
          margin: 0;
        }
        .polar :global(.polar-key) {
          font-size: 0.875rem;
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 0.25rem 0.8rem;
          margin-top: 0.4rem;
        }
        .polar :global(.polar-result) {
          background: var(--study-bg);
          border-radius: 0.625rem;
          padding: 0.65rem;
          margin-top: 0.6rem;
        }
        .polar :global(.polar-result strong) {
          display: block;
          color: var(--study-orange);
        }
      `}</style>
    </section>
  )
}

function Slider({
  name,
  unit = "°",
  limit,
  increment,
  value,
  onChange,
}: {
  name: string
  unit?: string
  limit: number
  increment: number
  value: number
  onChange: (x: number) => void
}) {
  return (
    <label>
      {name}{" "}
      <b>
        {value}
        {unit}
      </b>
      <input
        type="range"
        aria-label={name}
        aria-valuetext={value + unit}
        min={-limit}
        max={limit}
        step={increment}
        value={value}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </label>
  )
}

function pair(x: number, y: number) {
  return `(${x.toFixed(4)}, ${y.toFixed(4)}) m`
}

export function PolarLab() {
  const [r, setR] = useState(2)
  const [theta, setTheta] = useState(60)
  const [yaw, setYaw] = useState(30)
  const [world, setWorld] = useState(false)
  const { x, y, worldX, worldY, range, bearingDeg } = polarPoint(r, theta, yaw)
  const base = world ? project(sensorOrigin.x, sensorOrigin.y) : project(0, 0)
  const heading = world ? yaw : 0
  const target = world ? project(worldX, worldY) : project(x, y)
  const corner = world ? project(worldX, 0) : project(x, 0)
  const front = along(base, heading, 54)
  const arc = Array.from({ length: 73 }, (_, i) =>
    along(base, heading + (theta * i) / 72, 31)
  )
  const direction =
    bearingDeg === null ? "방향 없음" : `방향 ${Math.round(bearingDeg)}°`
  function flip() {
    setR(-r)
    setTheta((theta + 540) % 360)
  }

  return (
    <Lab title="극좌표 변환 실습">
      <div className="polar-buttons">
        <button
          type="button"
          aria-pressed={!world}
          onClick={() => setWorld(false)}
        >
          센서 좌표
        </button>
        <button
          type="button"
          aria-pressed={world}
          onClick={() => setWorld(true)}
        >
          월드 좌표
        </button>
        <button
          type="button"
          onClick={() => {
            setR(2)
            setTheta(60)
            setYaw(30)
            setWorld(false)
          }}
        >
          기본값
        </button>
      </div>
      <div className="polar-grid">
        <div>
          <Plane
            label={`${world ? "월드 " + pair(worldX, worldY) : "센서 " + pair(x, y)}. 센서에서 잰 거리 ${range.toFixed(1)} m, ${direction}.`}
          >
            {[1, 2, 3, 4, 5].map((i) => (
              <circle
                key={i}
                {...svgCircle(base, i * step)}
                fill="none"
                stroke="var(--study-border)"
              />
            ))}
            <polyline
              points={svgPoints([project(0, 0), corner, target])}
              stroke="var(--study-cyan)"
              strokeWidth="2.5"
              strokeDasharray="5 4"
              fill="none"
            />
            {world && (
              <circle cx="204" cy="186" r="4" fill="var(--study-ink)" />
            )}
            <line
              {...svgLine(base, along(base, heading + theta, 5 * step))}
              stroke="var(--study-violet)"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
            <polyline
              points={svgPoints(arc)}
              fill="none"
              stroke="var(--study-violet)"
              strokeWidth="3"
            />
            <line {...svgLine(base, front)} stroke={blue} strokeWidth="5" />
            <polygon
              points={svgPoints([
                along(front, heading, 10),
                along(front, heading + 130, 11),
                along(front, heading - 130, 11),
              ])}
              fill={blue}
            />
            <line
              {...svgLine(base, target)}
              stroke={orange}
              strokeWidth="3.5"
            />
            <circle
              {...svgCircle(base, 6)}
              fill="var(--study-ink)"
              stroke="var(--study-bg)"
              strokeWidth="2"
            />
            <circle
              {...svgCircle(target, 8)}
              fill={r === 0 ? "none" : orange}
              stroke={r === 0 ? orange : "var(--study-bg)"}
              strokeWidth="2.5"
            />
          </Plane>
          <div className="polar-key">
            <span style={{ color: blue }}>➜ 전방</span>
            <span style={{ color: "var(--study-violet)" }}>┄ 입력각 θ</span>
            <span style={{ color: "var(--study-orange)" }}>● 랜드마크</span>
          </div>
        </div>
        <div>
          <Slider
            name="반지름 r"
            unit=" m"
            limit={5}
            increment={0.5}
            value={r}
            onChange={setR}
          />
          <Slider
            name="각도 θ"
            limit={360}
            increment={5}
            value={theta}
            onChange={setTheta}
          />
          <div className="polar-buttons">
            <button
              type="button"
              onClick={() => setTheta(theta + (theta < 0 ? 360 : -360))}
            >
              {theta < 0 ? "한 바퀴 더하기" : "한 바퀴 빼기"}
            </button>
            <button type="button" disabled={r === 0} onClick={flip}>
              {r < 0 ? "양의 r" : "음의 r"}
            </button>
            <button type="button" onClick={() => setR(0)}>
              원점
            </button>
          </div>
          <Slider
            name="로봇 방향"
            limit={180}
            increment={15}
            value={yaw}
            onChange={setYaw}
          />
          <div className="polar-result" aria-live="polite" aria-atomic="true">
            <strong>
              거리 {range.toFixed(1)} m · {direction}
            </strong>
            <div>센서 {pair(x, y)}</div>
            <div>월드 {pair(worldX, worldY)}</div>
          </div>
        </div>
      </div>
      <ModelToggle>
        <Scene r={r} thetaDeg={theta} yawDeg={yaw} />
      </ModelToggle>
    </Lab>
  )
}

export function PolarWall() {
  const [theta, setTheta] = useState(30)
  const hit = wallHit(theta)
  const origin = project(0, 0)
  const end = hit ? project(3, hit.y) : along(origin, theta, 6 * step)
  const result = hit
    ? `거리 ${hit.range.toFixed(4)} m`
    : Math.abs(theta) === 90
      ? "벽과 평행"
      : Math.abs(theta) > 90
        ? "벽이 뒤쪽"
        : "거리 초과"
  return (
    <Lab title="벽까지의 거리 실습">
      <div className="polar-grid">
        <div>
          <Plane
            label={`센서에서 3 m 앞의 벽으로 ${theta}° 방향의 광선을 보냅니다. ${result}.`}
          >
            <circle
              {...svgCircle(origin, 6 * step)}
              fill="var(--study-blue)"
              fillOpacity="0.07"
              stroke={blue}
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <line
              {...svgLine(project(3, -6), project(3, 6))}
              stroke="var(--study-muted)"
              strokeWidth="7"
            />
            <text
              x="282"
              y="20"
              textAnchor="middle"
              fill="var(--study-ink)"
              fontSize="17"
            >
              벽 x = 3
            </text>
            {hit && (
              <polyline
                points={svgPoints([origin, project(3, 0), end])}
                stroke="var(--study-cyan)"
                strokeWidth="3"
                strokeDasharray="5 4"
                fill="none"
              />
            )}
            <line {...svgLine(origin, end)} stroke={orange} strokeWidth="4" />
            <circle
              {...svgCircle(origin, 6)}
              stroke="var(--study-bg)"
              strokeWidth="2"
              fill="var(--study-ink)"
            />
            <circle
              {...svgCircle(end, 7)}
              fill={hit ? orange : "var(--study-bg)"}
              stroke={orange}
              strokeWidth="3"
            />
          </Plane>
          <div className="polar-key">
            <span style={{ color: blue }}>┄ 6 m 한계</span>
            <span style={{ color: "var(--study-orange)" }}>
              ● 검출　○ 미검출
            </span>
          </div>
        </div>
        <div>
          <Slider
            name="광선 각도"
            value={theta}
            increment={5}
            limit={180}
            onChange={setTheta}
          />
          <div className="polar-buttons">
            {[0, 30, 60, 65, 90, 120].map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={a === theta}
                onClick={() => setTheta(a)}
              >
                {a}°
              </button>
            ))}
          </div>
          <div className="polar-result" aria-live="polite" aria-atomic="true">
            <strong>{result}</strong>
            {hit
              ? `교점 ${pair(3, hit.y)}`
              : "6 m 안에서 벽을 만나지 않습니다."}
          </div>
        </div>
      </div>
    </Lab>
  )
}
