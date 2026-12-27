"use client"

import { useState } from "react"
import {
  laserOrigin,
  lidarScan,
  scanAngles,
  scanDisplay,
  wallX,
  type FixedFrame,
  type ScanFault,
  type Ray,
} from "@workspace/kinematics/rviz-gazebo"
import { LessonData } from "./lesson-data"
import { svgLine, svgCircle, svgNum } from "./svg-number"
import panel from "./robot-digital-twin.module.css"
import styles from "./rviz-gazebo.module.css"

const modes = [
  ["healthy", "정상"],
  ["offset", "장착값 오류"],
  ["tf", "TF 누락"],
  ["bridge", "브리지 중단"],
] as const

const scale = 54
const x = (meters: number) => svgNum(48 + scale * meters)
const y = (meters: number) => svgNum(126 - scale * meters)

function Grid({ frame }: { frame: FixedFrame }) {
  const ink = "var(--study-muted)"
  const line = "var(--study-grid)"
  return (
    <g fontSize="13" fill={ink} textAnchor="middle">
      <rect width="336" height="264" rx="12" fill="var(--study-panel)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1={x(i)} x2={x(i)} y1="18" y2="234" stroke={i ? line : ink} />
          <text x={x(i)} y="253">
            {i}
          </text>
        </g>
      ))}
      {[-2, -1, 0, 1, 2].map((i) => {
        const value = i + (frame === "world" ? 1 : 0)
        return (
          <g key={i}>
            <line
              x1="48"
              x2="294"
              y1={y(i)}
              y2={y(i)}
              stroke={value ? line : ink}
            />
            <text x="33" y={y(i) + 5}>
              {value}
            </text>
          </g>
        )
      })}
      <text x="300" y="253">
        x (m)
      </text>
      <text transform="translate(15 126) rotate(-90)">y (m)</text>
    </g>
  )
}

function Scene({
  baseX,
  rays,
  selected,
}: {
  baseX: number
  rays: Ray[]
  selected: number
}) {
  const [sensorX] = laserOrigin(baseX)
  const origin = [x(sensorX), y(0)] as const
  return (
    <svg
      viewBox="0 0 336 264"
      role="img"
      aria-label="위에서 본 로봇입니다. 로봇 앞쪽 센서에서 다섯 방향으로 쏜 광선이 x가 4 m인 벽에 닿습니다."
    >
      <Grid frame="world" />
      <rect
        x={x(wallX)}
        y="18"
        width="6"
        height="216"
        fill="var(--study-orange)"
      />
      <text
        x="280"
        y="131"
        fill="var(--study-orange)"
        fontWeight="bold"
        fontSize="14"
      >
        벽
      </text>
      {rays.map((r, i) => (
        <line
          key={i}
          {...svgLine(origin, [x(wallX), y(r.world[1] - 1)])}
          stroke={i === selected ? "var(--study-orange)" : "var(--study-cyan)"}
          strokeWidth={i === selected ? 3.5 : 1.6}
        />
      ))}
      <g transform={`translate(${x(baseX)} 126)`}>
        <rect
          x="-16.2"
          y="-12.15"
          width="32.4"
          height="24.3"
          rx="4"
          fill="var(--study-blue)"
        />
        <path
          d="M-9 0H4m-5 -5 5 5-5 5"
          fill="none"
          stroke="var(--study-bg)"
          strokeWidth="2"
        />
      </g>
      <circle
        {...svgCircle(origin, 4.5)}
        fill="var(--study-ink)"
        stroke="var(--study-bg)"
        strokeWidth="2"
      />
      <circle
        {...svgCircle([x(wallX), y(rays[selected]!.world[1] - 1)], 5.5)}
        fill="var(--study-orange)"
        stroke="var(--study-bg)"
        strokeWidth="2"
      />
    </svg>
  )
}

function Scan({
  display,
  frame,
  selected,
  offset,
}: {
  display: ReturnType<typeof scanDisplay>
  frame: FixedFrame
  selected: number
  offset: boolean
}) {
  return (
    <svg
      viewBox="0 0 336 264"
      role="img"
      aria-label={`RViz의 ${frame} 좌표계에 표시되는 점 ${display.points.length}개`}
    >
      <Grid frame={frame} />
      {offset && (
        <line
          x1={x(wallX)}
          x2={x(wallX)}
          y1="18"
          y2="234"
          stroke="var(--study-muted)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
      )}
      {display.points.map(([px, py], i) => {
        const center = [x(px), y(py - (frame === "world" ? 1 : 0))] as const
        return (
          <g key={i}>
            {i === selected && (
              <circle
                {...svgCircle(center, 8)}
                stroke="var(--study-orange)"
                strokeWidth="2"
                fill="none"
              />
            )}
            <circle
              {...svgCircle(center, 4)}
              fill={
                i === selected ? "var(--study-orange)" : "var(--study-cyan)"
              }
            />
          </g>
        )
      })}
      {display.status !== "ok" && (
        <g>
          <rect
            x="87"
            y="104"
            width="162"
            height="44"
            fill="var(--study-bg)"
            stroke="var(--study-orange)"
            rx="8"
          />
          <text
            textAnchor="middle"
            x="168"
            y="132"
            fill="var(--study-orange)"
            fontSize="16"
          >
            {display.status === "no-scan" ? "/scan 수신 없음" : "TF 누락"}
          </text>
        </g>
      )}
    </svg>
  )
}

export function RvizGazebo() {
  const [baseX, setBaseX] = useState(1)
  const [selected, setSelected] = useState(2)
  const [frame, setFrame] = useState<FixedFrame>("world")
  const [fault, setFault] = useState<ScanFault>("healthy")
  const rays = lidarScan(baseX)
  const ray = rays[selected]!
  const display = scanDisplay(rays, frame, fault)
  const point = display.points[selected]
  const offset = fault === "offset" && frame === "world"
  const distance = ray.range.toFixed(3)
  const message =
    display.status === "no-scan"
      ? "브리지가 중단되어 ROS 2에서 /scan 메시지를 받지 못합니다."
      : display.status === "no-transform"
        ? "/scan은 도착했습니다. laser에서 world로 바꿀 TF가 없습니다. laser를 눌러 보세요."
        : frame === "laser"
          ? "센서가 원점입니다. 장착 위치를 몰라도 측정한 점을 그릴 수 있습니다."
          : offset
            ? "센서를 0.25 m 뒤에 놓고 그렸습니다. 점선은 비교를 위해 덧그린 실제 벽입니다."
            : "다섯 점 모두 월드 좌표계에서 벽의 앞면에 놓입니다."
  function reset() {
    setBaseX(1)
    setSelected(2)
    setFrame("world")
    setFault("healthy")
  }
  return (
    <>
      <section
        className={`${panel.root} not-prose`}
        data-rviz=""
        aria-label="Gazebo와 RViz의 라이다 비교 실습"
      >
        <div className={styles.row}>
          <strong>라이다 한 번 읽기</strong>
          <button type="button" onClick={reset}>
            초기화
          </button>
        </div>
        <label className={panel.controls}>
          로봇 중심 x
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.1"
            value={baseX}
            onChange={(e) => setBaseX(e.currentTarget.valueAsNumber)}
            aria-label="로봇 중심 x (m)"
          />
          <span>{baseX.toFixed(1)} m</span>
        </label>
        <div className={panel.times} role="group" aria-label="광선 방향">
          {scanAngles.map((angle, i) => (
            <button
              type="button"
              key={angle}
              data-angle={angle}
              onClick={() => setSelected(i)}
              aria-pressed={i === selected}
            >
              {angle}°
            </button>
          ))}
        </div>
        <div
          className={styles.modes}
          role="group"
          aria-label="연결 상태와 센서 설정"
        >
          {modes.map(([mode, label]) => (
            <button
              type="button"
              key={mode}
              data-fault={mode}
              onClick={() => setFault(mode)}
              aria-pressed={fault === mode}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={styles.row} role="group" aria-label="RViz Fixed Frame">
          <strong>Fixed Frame</strong>
          {(["world", "laser"] as const).map((f) => (
            <button
              type="button"
              key={f}
              data-frame={f}
              onClick={() => setFrame(f)}
              aria-pressed={f === frame}
            >
              {f}
            </button>
          ))}
        </div>
        <div className={styles.views}>
          <div>
            <div className={styles.row}>
              <strong>Gazebo</strong>
              <span>센서 위치 x = {laserOrigin(baseX)[0].toFixed(2)} m</span>
            </div>
            <Scene baseX={baseX} rays={rays} selected={selected} />
          </div>
          <div>
            <div className={styles.row}>
              <strong>RViz</strong>
              <span>
                {frame} · 점 {display.points.length}개
              </span>
            </div>
            <Scan
              display={display}
              frame={frame}
              selected={selected}
              offset={offset}
            />
          </div>
        </div>
        <div
          className={styles.reading}
          data-reading=""
          role="status"
          aria-atomic="true"
        >
          <strong>
            {ray.angleDeg}° 거리 {distance} m{point && ` · RViz (${frame})`}
          </strong>
          {point && (
            <div className={styles.coordinates}>
              {point.map((value, i) => (
                <span key={i}>
                  {"xyz"[i]} {value.toFixed(3)} m
                </span>
              ))}
            </div>
          )}
          <div>{message}</div>
        </div>
      </section>
      <LessonData
        title="다섯 광선의 거리"
        description="Gazebo 모형의 거리와 벽에 닿은 월드 좌표입니다. 표에서 방향을 고르면 위 그림의 광선이 바뀝니다."
        rows={rays.map((r) => [r.angleDeg, r.range, r.world[0], r.world[1]])}
        columns={[
          { label: "방향", unit: "°", digits: 0 },
          ...["거리", "월드 x", "월드 y"].map((label) => ({
            label,
            unit: "m",
            digits: 4,
          })),
        ]}
        highlight="min"
        step={selected}
        onSeek={setSelected}
      />
    </>
  )
}
