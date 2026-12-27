"use client"

import { useState } from "react"
import {
  warehouseCloud,
  warehouseSwaths,
  warehousePlan,
  type Observation,
} from "@workspace/kinematics/opennav"
import { LessonData } from "./lesson-data"
import panel from "./robot-digital-twin.module.css"
import styles from "./opennav.module.css"
import { svgPoints } from "./svg-number"

const modes = [
  ["now", "카트 관측", "0초 · 관측"],
  ["recent", "1초 후 유지", "1초 · 유지"],
  ["missing", "1초 후 비움", "1초 · 비움"],
  ["expired", "3초 후 만료", "3초 · 만료"],
] as const
const layers = [
  ["map", "경로 지도"],
  ["image", "CVAT 이미지"],
  ["point", "Point Cloud"],
] as const
type Layer = (typeof layers)[number][0]
const points = warehouseCloud()

// Draw in whole SVG units, 32 per metre. Both representations use
// x right and y up, and the camera image starts at the top left.
function Plan({
  mode,
  step,
  layer,
  baseUrl,
}: {
  mode: Observation
  step: number
  layer: Layer
  baseUrl: string
}) {
  const { retained, path } = warehousePlan(mode)
  const project = ([x, y]: [number, number]) => [x * 32, (7 - y) * 32] as const
  const [x, y] = project(path[step]!)
  const route = retained ? "var(--study-cyan)" : "var(--study-red)"
  const title =
    layer === "image"
      ? "카메라 이미지와 두 경계 상자"
      : layer === "point"
        ? "바닥 63점과 선반 24점, 카트 4점의 평면도"
        : retained
          ? "카트 북쪽으로 돌아가는 11 m 경로"
          : "실제 카트와 겹치는 9 m 경로"
  return (
    <svg
      role="img"
      aria-label={title}
      viewBox="0 0 366 266"
      className={styles.map}
    >
      <rect width="366" height="266" rx="10" fill="var(--study-panel)" />
      <g transform="translate(28 14)">
        <rect
          width="320"
          height="224"
          fill="var(--study-bg)"
          stroke="var(--study-border)"
        />
        <g fill="var(--study-muted)" fontSize="12" textAnchor="middle">
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i}>
              <path d={`M${32 * i} 0v224`} stroke="var(--study-border)" />
              <text x={i * 32} y="240">
                {i}
              </text>
            </g>
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <path d={`M0 ${32 * i}h320`} stroke="var(--study-border)" />
              <text x="-13" y={i * 32 + 4}>
                {7 - i}
              </text>
            </g>
          ))}
        </g>
        {layer === "image" ? (
          <>
            <image
              href={baseUrl + "opennav/warehouse.png"}
              width="320"
              height="224"
            />
            <rect
              x="128"
              y="64"
              width="64"
              height="96"
              fill="none"
              stroke="var(--study-ink)"
              strokeWidth="2"
            />
            <rect
              x="128"
              y="32"
              width="32"
              height="32"
              fill="none"
              stroke="var(--study-red)"
              strokeWidth="2"
            />
            <g fontSize="13" fontWeight="700">
              <text x="166" y="52" fill="var(--study-red)">
                cart
              </text>
              <text x="198" y="114" fill="var(--study-ink)">
                shelf
              </text>
            </g>
          </>
        ) : layer === "point" ? (
          points.map(([px, py, z], i) => (
            <circle
              key={i}
              cx={32 * px}
              cy={32 * (7 - py)}
              r={z ? 5 : 2.5}
              fill={
                z === 0
                  ? "var(--study-line)"
                  : z === 0.75
                    ? "var(--study-orange)"
                    : "var(--study-blue)"
              }
            />
          ))
        ) : (
          <>
            <rect
              x="128"
              y="64"
              width="64"
              height="96"
              rx="3"
              fill="var(--study-ink)"
            />
            <text
              x="160"
              y="117"
              textAnchor="middle"
              fill="var(--study-bg)"
              fontSize="14"
              fontWeight="700"
            >
              선반
            </text>
            <rect
              x="128"
              y="32"
              width="32"
              height="32"
              rx="3"
              stroke="var(--study-orange)"
              strokeWidth="2"
              fill={
                retained ? "var(--study-orange)" : "var(--study-orange-soft)"
              }
              strokeDasharray={retained ? "none" : "4 3"}
            />
            <path d="M124 48H94" stroke="var(--study-orange)" />
            <text
              x="90"
              y="52"
              textAnchor="end"
              fill="var(--study-orange)"
              fontSize="13"
              fontWeight="700"
            >
              카트
            </text>
            <polyline
              points={svgPoints(path.map(project))}
              stroke={route}
              strokeWidth="4"
              fill="none"
              strokeLinejoin="round"
            />
            {path.map((p, i) => (
              <circle
                key={i}
                cx={project(p)[0]}
                cy={project(p)[1]}
                r="3.5"
                fill={route}
              />
            ))}
            <g
              textAnchor="middle"
              fill="var(--study-ink)"
              fontWeight="700"
              fontSize="14"
            >
              <text x="48" y="110">
                출발
              </text>
              <text x="272" y="110">
                도착
              </text>
            </g>
            <circle
              cx={x}
              cy={y}
              r="8"
              stroke="var(--study-bg)"
              strokeWidth="2"
              fill="var(--study-ink)"
            />
            <circle
              cx={x}
              cy={y}
              r="10"
              stroke="var(--study-ink)"
              fill="none"
            />
            {!retained && (
              <path
                d="M137 41l14 14m0 -14l-14 14"
                stroke="var(--study-red)"
                strokeWidth="3"
              />
            )}
          </>
        )}
      </g>
    </svg>
  )
}

export function OpenNavLab({ baseUrl = "/" }: { baseUrl?: string }) {
  const [layer, setLayer] = useState<Layer>("map")
  const [selection, setSelection] = useState(0)
  const [step, setStep] = useState(0)
  const mode = modes[selection]![0]
  const { retained, age, path } = warehousePlan(mode)
  const distance = path.length - 1
  const [x, y] = path[step]!
  function select(index: number) {
    setSelection(index)
    setLayer("map")
    setStep(0)
  }
  const caption =
    layer === "point"
      ? "높이별로 보면 회색 바닥 63점, 파란 선반 24점, 주황 카트 4점입니다."
      : layer === "image"
        ? "처음 관측한 이미지입니다. 카트 중심은 픽셀 (450, 150), 지도에서 (4.5, 5.5) m입니다."
        : retained
          ? "실선 카트는 장애물로 남아 있습니다. 경로가 카트 위쪽을 지납니다."
          : "점선은 지도에서 빠진 실제 카트입니다. 4 m 지점에서 경로가 카트와 겹칩니다."
  return (
    <>
      <section
        className={`${panel.root} not-prose`}
        data-opennav=""
        aria-label="창고의 카트 관측과 경로"
      >
        <div className={styles.head}>
          <strong>창고 평면도 · 한 칸 1 m</strong>
          <button type="button" onClick={() => select(0)}>
            초기화
          </button>
        </div>
        <div
          className={panel.modes}
          role="group"
          aria-label="같은 위치를 보는 방법"
        >
          {layers.map(([key, name]) => (
            <button
              key={key}
              type="button"
              data-layer={key}
              aria-pressed={key === layer}
              onClick={() => setLayer(key)}
            >
              {name}
            </button>
          ))}
        </div>
        <Plan layer={layer} mode={mode} step={step} baseUrl={baseUrl} />
        <div>{caption}</div>
        <div
          className={styles.options}
          role="group"
          aria-label="마지막 관측 후 카트 처리"
        >
          {modes.map(([key, label], i) => (
            <button
              key={key}
              type="button"
              data-mode={key}
              aria-pressed={key === mode}
              onClick={() => select(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          className={styles.report}
          data-reading=""
          role="status"
          aria-atomic="true"
        >
          <strong>
            계획 거리 {distance} m · {retained ? "카트 우회" : "충돌 위험"}
          </strong>
          <div>
            관측 후 {age}초 · 막힌 칸 {retained ? 7 : 6}개
          </div>
          <div>
            로봇 중심 ({x}, {y}) m{!retained && step === 4 ? " · 카트 안" : ""}
          </div>
        </div>
        <label className={panel.controls}>
          경로에서 이동한 거리
          <input
            data-stepper=""
            type="range"
            aria-label="경로에서 이동한 거리 (m)"
            min="0"
            max={distance}
            step="1"
            value={step}
            onChange={(e) => {
              setLayer("map")
              setStep(e.currentTarget.valueAsNumber)
            }}
          />
          <b>{step} m</b>
        </label>
        <div className={panel.presets}>
          {[0, 4, distance].map((s) => (
            <button
              type="button"
              key={s}
              aria-pressed={step === s}
              onClick={() => {
                setLayer("map")
                setStep(s)
              }}
            >
              {s} m
            </button>
          ))}
        </div>
      </section>
      <LessonData
        title="관측을 유지하는 시간과 경로"
        description="실제 카트는 움직이지 않습니다. 가장 짧은 경로는 카트와 겹칩니다. 표에서 상태를 선택하면 해당 경로가 보입니다."
        chart="bars"
        columns={[
          { label: "상태" },
          { label: "계획 거리", unit: "m", digits: 0 },
          { label: "막힌 칸", digits: 0 },
          { label: "관측 후", unit: "s", digits: 0 },
        ]}
        labels={modes.map((m) => m[2])}
        rows={modes.map(([key], index) => {
          const sample = warehousePlan(key)
          return [
            index,
            sample.path.length - 1,
            sample.retained ? 7 : 6,
            sample.age,
          ]
        })}
        step={selection}
        onSeek={select}
        highlight="min"
      />
    </>
  )
}

export function CoverageRows() {
  const [width, setWidth] = useState<0.5 | 1 | 1.5>(1)
  const lines = warehouseSwaths(width)
  return (
    <section
      className={`${panel.root} not-prose`}
      aria-label="OpenNav Coverage 작업 폭 비교"
      data-coverage=""
    >
      <div
        className={panel.presets}
        role="group"
        aria-label="한 번에 작업하는 폭"
      >
        {([0.5, 1, 1.5] as const).map((w) => (
          <button
            type="button"
            aria-pressed={width === w}
            key={w}
            onClick={() => setWidth(w)}
          >
            {w} m
          </button>
        ))}
      </div>
      <svg
        className={styles.map}
        viewBox="0 0 360 210"
        role="img"
        aria-label={`폭 3 m인 구역을 세로 ${lines.length}줄로 나눈 그림`}
      >
        <rect width="360" height="210" rx="10" fill="var(--study-panel)" />
        <g transform="translate(48 21)">
          {lines.map((x, i) => (
            <g key={x}>
              <rect
                x={(x - 0.5 - width / 2) * 28}
                width={width * 28}
                height="168"
                fill={i % 2 ? "var(--study-cyan)" : "var(--study-green-soft)"}
              />
              <line
                x1={(x - 0.5) * 28}
                x2={(x - 0.5) * 28}
                y2="168"
                stroke="var(--study-cyan)"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
            </g>
          ))}
          <rect width="84" height="168" stroke="var(--study-ink)" fill="none" />
          <rect
            x="98"
            y="42"
            width="56"
            height="84"
            fill="var(--study-ink)"
            rx="4"
          />
          <rect
            x="98"
            y="14"
            width="28"
            height="28"
            fill="var(--study-orange)"
            stroke="var(--study-orange)"
          />
          <text
            x="126"
            y="89"
            fill="var(--study-bg)"
            textAnchor="middle"
            fontSize="14"
          >
            선반
          </text>
          <g fontSize="13" textAnchor="middle" fill="var(--study-ink)">
            <text x="42" y="-6">
              3 m
            </text>
            <text x="-21" y="89">
              6 m
            </text>
          </g>
          <text x="178" y="74" fontSize="14" fill="var(--study-ink)">
            작업 폭 {width} m
          </text>
          <text
            x="178"
            y="104"
            fontWeight="bold"
            fontSize="18"
            fill="var(--study-cyan)"
          >
            {lines.length}줄 · {6 * lines.length} m
          </text>
        </g>
      </svg>
      <div role="status">
        작업 줄 {lines.length}개 × 6 m = {6 * lines.length} m입니다. 줄을 바꿀
        때 이동하는 거리는 제외했습니다.
      </div>
    </section>
  )
}
