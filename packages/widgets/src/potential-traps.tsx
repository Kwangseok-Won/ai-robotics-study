"use client"

/**
 * Two computed pictures for the potential field lesson. PotentialStarts follows the
 * field of three disks from two starts (the video of Modern Robotics 10.6 shows such a
 * pair). PotentialTraps walks into a U and against walls of round posts, with and
 * without a helper force (Columbia slides 16-17, McGill report sections 3 to 6).
 */
import {
  lazy,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type { Disk, FieldPoint } from "@workspace/kinematics/potential-field"
import {
  STEP_LIMIT,
  insideDisk,
  startContours,
  startDisks,
  startField,
  startGoal,
  traceStart,
  traceTrap,
  trapBasin,
  trapGoal,
  trapShapes,
  trapStart,
  type TrapShape,
} from "@workspace/kinematics/potential-traps"

import { RadioChoices, RangeField, Verdict, svgId } from "./friction-shared"
import { ModelToggle } from "./model-toggle"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const StartsScene = lazy(() => import("./potential-traps-scene"))

/* ------------------------------------ Map ------------------------------------ */

const UNIT = 40
const minus = (value: number | string) => String(value).replace("-", "−")

interface MapView {
  left: number
  right: number
  bottom: number
  top: number
}

/** World coordinates to the pixels of a map. */
function mapScale({ left, top }: MapView) {
  const x = (value: number) => svgNum(UNIT * (value - left))
  const y = (value: number) => svgNum(UNIT * (top - value))
  const line = (points: readonly FieldPoint[]) =>
    svgPoints(points.map((p) => [x(p[0]), y(p[1])]))
  return { x, y, line }
}

/** Leave out points that would lie on top of the one before them. */
function thin(points: readonly FieldPoint[]) {
  let kept = points[0]!
  return points.filter((p, i) => {
    const keep =
      i === 0 ||
      i === points.length - 1 ||
      Math.hypot(p[0] - kept[0], p[1] - kept[1]) > 0.04
    if (keep) kept = p
    return keep
  })
}

/** The dark map of the lesson's first exercise, with obstacles, a start and a goal. */
function FieldMap({
  view,
  label,
  xTicks,
  yTicks,
  disks,
  under,
  children,
}: {
  view: MapView
  label: string
  xTicks: readonly number[]
  yTicks: readonly number[]
  disks: readonly Disk[]
  /** Drawn below the obstacles. */
  under?: ReactNode
  children: ReactNode
}) {
  const id = useId()
  const { x, y } = mapScale(view)
  const width = UNIT * (view.right - view.left)
  const height = UNIT * (view.top - view.bottom)
  return (
    <svg
      viewBox={`-26 -8 ${svgNum(width + 34)} ${svgNum(height + 32)}`}
      width="100%"
      role="img"
      aria-label={label}
    >
      <defs>
        <pattern
          id={svgId(id, "grid")}
          width={UNIT}
          height={UNIT}
          x={x(Math.ceil(view.left))}
          y={y(Math.floor(view.top))}
          patternUnits="userSpaceOnUse"
        >
          <path d={`M0 ${UNIT}V0H${UNIT}`} className="grid" />
        </pattern>
        <pattern
          id={svgId(id, "stripes")}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <rect width="8" height="8" fill="#513a30" />
          <path d="M0 8L8 0" stroke="#805540" strokeWidth="1.8" />
        </pattern>
        <clipPath id={svgId(id, "clip")}>
          <rect width={width} height={height} />
        </clipPath>
      </defs>
      <rect width={width} height={height} fill={`url(#${svgId(id, "grid")})`} />
      <g className="ticks">
        {xTicks.map((value) => (
          <text key={value} x={x(value)} y={height + 18} textAnchor="middle">
            {minus(value)}
          </text>
        ))}
        {yTicks.map((value) => (
          <text key={value} x="-6" y={y(value) + 5} textAnchor="end">
            {minus(value)}
          </text>
        ))}
      </g>
      <g clipPath={`url(#${svgId(id, "clip")})`}>
        {under}
        {disks.map(({ center, radius }, i) => (
          <circle
            key={i}
            cx={x(center[0])}
            cy={y(center[1])}
            r={svgNum(UNIT * radius)}
            fill={`url(#${svgId(id, "stripes")})`}
            stroke="#ffb573"
            strokeWidth="2"
          />
        ))}
        {children}
      </g>
      <style jsx>{`
        svg {
          display: block;
          background: #122337;
          border-radius: 0.7rem;
        }
        .grid {
          fill: none;
          stroke: #2c435a;
          stroke-width: 1.4;
        }
        .ticks {
          fill: #c0d6e4;
          font-size: 14px;
        }
      `}</style>
    </svg>
  )
}

/** A name on the map with a dark edge, so that lines may pass behind it. */
function MapLabel({
  at,
  color,
  anchor = "middle",
  children,
}: {
  at: readonly [number, number]
  color: string
  anchor?: "start" | "middle" | "end"
  children: ReactNode
}) {
  return (
    <text
      x={at[0]}
      y={at[1]}
      textAnchor={anchor}
      fill={color}
      stroke="#122337"
      strokeWidth="5"
      paintOrder="stroke"
      fontSize="15"
      fontWeight="bold"
    >
      {children}
    </text>
  )
}

function GoalMark({ at }: { at: readonly [number, number] }) {
  const [x, y] = at
  return (
    <g stroke="#ffdc76" strokeWidth="2.5">
      <circle cx={x} cy={y} r="10" fill="#1b354d" />
      <path d={`M${svgNum(x - 5)} ${y}h10M${x} ${svgNum(y - 5)}v10`} />
    </g>
  )
}

/* ----------------------------------- Chart ----------------------------------- */

const CHART = { left: 40, right: 392, top: 12, bottom: 122 }

/** One quantity along the way: axes with a few numbers, and what `children` draws. */
function WayChart({
  label,
  xMax,
  yMax,
  xTicks,
  yTicks,
  xName,
  yName,
  children,
}: {
  label: string
  xMax: number
  yMax: number
  xTicks: readonly number[]
  yTicks: readonly number[]
  xName: string
  yName: string
  children: (scale: {
    x: (value: number) => number
    y: (value: number) => number
  }) => ReactNode
}) {
  const id = useId()
  const x = (value: number) =>
    svgNum(CHART.left + ((CHART.right - CHART.left) * value) / xMax)
  const y = (value: number) =>
    svgNum(CHART.bottom - ((CHART.bottom - CHART.top) * value) / yMax)
  return (
    <svg viewBox="0 -14 408 176" width="100%" role="img" aria-label={label}>
      <clipPath id={svgId(id, "plot")}>
        <rect
          x={CHART.left}
          y={CHART.top - 8}
          width={CHART.right - CHART.left + 6}
          height={CHART.bottom - CHART.top + 14}
        />
      </clipPath>
      {yTicks.map((value) => (
        <g key={value}>
          <line
            className={value ? "line" : "axis"}
            {...svgLine([CHART.left, y(value)], [CHART.right, y(value)])}
          />
          <text x={CHART.left - 6} y={y(value) + 5} textAnchor="end">
            {value}
          </text>
        </g>
      ))}
      {xTicks.map((value) => (
        <text
          key={value}
          x={x(value)}
          y={CHART.bottom + 18}
          textAnchor="middle"
        >
          {value}
        </text>
      ))}
      <text x={CHART.left} y="-1">
        {yName}
      </text>
      <text x={CHART.right} y={CHART.bottom + 36} textAnchor="end">
        {xName}
      </text>
      <g clipPath={`url(#${svgId(id, "plot")})`}>{children({ x, y })}</g>
      <style jsx>{`
        svg {
          display: block;
          margin-top: 0.75rem;
        }
        text {
          fill: currentColor;
          font-size: 14px;
        }
        .line {
          stroke: var(--fr-border);
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-width: 1.5;
        }
      `}</style>
    </svg>
  )
}

/** Names and values in two columns at every width. */
function Values({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <dl>
      {items.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      <style jsx>{`
        dl {
          margin: 0;
          font-variant-numeric: tabular-nums;
        }
        div {
          display: flex;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.12rem 0;
        }
        dt {
          color: var(--fr-muted);
          font-weight: normal;
        }
        dd {
          margin: 0;
          font-weight: 600;
        }
      `}</style>
    </dl>
  )
}

const fixed = (value: number, digits = 2) =>
  minus((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits))
const place = (q: FieldPoint) => `(${fixed(q[0])}, ${fixed(q[1])})`

/* ------------------------------ Walls and the U ------------------------------ */

const TRAP_VIEW: MapView = { left: 0, right: 9, bottom: -3, top: 4.6 }
const SHAPES: { value: TrapShape; label: string }[] = [
  { value: "cup", label: "U자" },
  { value: "short", label: "짧은 벽" },
  { value: "long", label: "긴 벽" },
]
const goalDistance = (q: FieldPoint) =>
  Math.hypot(trapGoal[0] - q[0], trapGoal[1] - q[1])

/** The way up to a step, cut where the helper force starts and ends. */
function stretches(
  pushes: readonly { step: number }[],
  pushSteps: number,
  step: number
) {
  const cuts = [0, ...pushes.flatMap((p) => [p.step, p.step + pushSteps]), step]
  return cuts.slice(1).flatMap((cut, i): [number, number, boolean][] => {
    const from = cuts[i]!
    const to = Math.min(cut, step)
    return to > from || step === 0 ? [[from, to, i % 2 === 1]] : []
  })
}

/** Arrow of the helper force at the point where a push starts. */
function PushArrow({
  from,
  heading,
}: {
  from: readonly [number, number]
  heading: number
}) {
  const [c, s] = [
    Math.cos(heading * (Math.PI / 180)),
    Math.sin(heading * (Math.PI / 180)),
  ]
  const at = (along: number, across: number) =>
    `${svgNum(from[0] + along * c + across * s)} ${svgNum(from[1] - along * s + across * c)}`
  return (
    <path
      d={`M${at(10, 0)}L${at(40, 0)}M${at(30, -7)}L${at(42, 0)}L${at(30, 7)}`}
      fill="none"
      stroke="#ffb0d9"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

export function PotentialTraps() {
  const id = useId()
  const [shape, setShape] = useState<TrapShape>("cup")
  const [pushSteps, setPushSteps] = useState(0)
  const [frame, setFrame] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const { points, pushes, status } = useMemo(
    () => traceTrap(shape, pushSteps),
    [shape, pushSteps]
  )
  const last = points.length - 1
  const step = frame ?? last
  const q = points[step]!
  const moving = playing && step < last
  const map = mapScale(TRAP_VIEW)
  const distances = useMemo(() => points.map(goalDistance), [points])
  const started = pushes.filter((push) => push.step <= step)
  const pushing = started.some((push) => step < push.step + pushSteps)
  const name = SHAPES.find((s) => s.value === shape)!.label

  useEffect(() => {
    if (!moving) return
    const jump = Math.ceil(last / 150)
    const timer = setInterval(
      () => setFrame((i) => Math.min(last, (i ?? 0) + jump)),
      40
    )
    return () => clearInterval(timer)
  }, [moving, last])

  const seek = (index: number | null) => {
    setPlaying(false)
    setFrame(index)
  }

  const verdict =
    step < last
      ? pushing
        ? "보조 힘이 밀고 있습니다."
        : "이동 중입니다."
      : status === "goal"
        ? `${last}걸음 만에 목표에 닿았습니다.`
        : status === "stuck"
          ? `${last}걸음 뒤 목표에서 ${fixed(distances[last]!)} 떨어진 곳에서 멈췄습니다.`
          : `보조 힘을 ${pushes.length}번 더했지만 ${STEP_LIMIT}걸음 안에 목표에 닿지 못했습니다.`

  return (
    <RebuiltFigure
      label="벽과 U자 장애물에서 멈추는 점 로봇과 보조 힘 실습"
      title="막힌 곳에서 보조 힘으로 빠져나올 수 있을까요?"
      source={{
        name: "Columbia 강의 자료 16~17쪽",
        href: "https://www.cs.columbia.edu/~allen/F17/NOTES/potentialfield.pdf#page=16",
      }}
      note={
        <>
          벽 실험은{" "}
          <a href="https://www.cs.mcgill.ca/~hsafad/robotics/">
            McGill 보고서 3~6절
          </a>
          의 설명을 따랐습니다. 두 자료에는 크기가 적혀 있지 않아 장애물의
          크기와 보조 힘의 규칙은 수업에서 정했습니다.
        </>
      }
    >
      <RadioChoices
        name={svgId(id, "shape")}
        label="장애물"
        value={shape}
        options={SHAPES}
        onChange={(value) => {
          setShape(value)
          seek(null)
        }}
      />
      <RangeField
        id={svgId(id, "push")}
        label="보조 힘의 지속 시간"
        value={pushSteps}
        min={0}
        max={50}
        step={10}
        display={pushSteps ? `${pushSteps}걸음` : "없음"}
        onChange={(value) => {
          setPushSteps(value)
          seek(null)
        }}
      />
      <div className="layout">
        <div>
          <FieldMap
            view={TRAP_VIEW}
            label={`${name} 장애물. 출발 (1, 0.5), 목표 (8.1, 0), ${step}걸음 뒤 위치 ${place(q)}. ${verdict}`}
            xTicks={[1, 5, 8.1]}
            yTicks={[-3, 0, 3]}
            disks={trapShapes[shape]}
          >
            {stretches(started, pushSteps, step).map(([from, to, pushed]) => (
              <polyline
                key={from}
                points={map.line(thin(points.slice(from, to + 1)))}
                className={pushed ? "path pushed" : "path"}
              />
            ))}
            {started.slice(0, 2).map((push) => (
              <PushArrow
                key={push.step}
                from={[
                  map.x(points[push.step]![0]),
                  map.y(points[push.step]![1]),
                ]}
                heading={push.heading}
              />
            ))}
            <circle
              cx={map.x(trapStart[0])}
              cy={map.y(trapStart[1])}
              r="5"
              fill="#122337"
              stroke="#9ffeed"
              strokeWidth="2.5"
            />
            <GoalMark at={[map.x(trapGoal[0]), map.y(trapGoal[1])]} />
            <MapLabel
              at={[map.x(trapStart[0]), map.y(trapStart[1] + 0.35)]}
              color="#c4fff6"
            >
              출발
            </MapLabel>
            <MapLabel
              at={[map.x(trapGoal[0]), map.y(trapGoal[1] + 0.45)]}
              color="#ffdf84"
            >
              목표
            </MapLabel>
            <circle
              cx={map.x(q[0])}
              cy={map.y(q[1])}
              r="6.5"
              fill="#63f0d6"
              stroke="#122337"
              strokeWidth="2"
            />
          </FieldMap>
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
        <div className="side" aria-live="polite">
          <Verdict
            tone={
              step < last ? "neutral" : status === "goal" ? "stick" : "slip"
            }
          >
            {verdict}
          </Verdict>
          <Values
            items={[
              ["걸음", `${step} / ${last}`],
              ["위치", place(q)],
              ["목표까지 거리", fixed(distances[step]!)],
              ["보조 힘을 더한 횟수", `${started.length}번`],
              [
                "처음 멈춘 뒤 가장 먼 거리",
                started.length
                  ? fixed(
                      Math.max(...distances.slice(started[0]!.step, step + 1))
                    )
                  : "없음",
              ],
            ]}
          />
          <WayChart
            label={`걸음 수에 따른 목표까지 거리. 지금 ${fixed(distances[step]!)}`}
            xMax={STEP_LIMIT}
            yMax={8}
            xTicks={[0, 200, 400, 600]}
            yTicks={[0, 4, 8]}
            xName="걸음"
            yName="목표까지 거리"
          >
            {({ x, y }) => (
              <>
                {started.map((push) => (
                  <rect
                    key={push.step}
                    className="band"
                    x={x(push.step)}
                    y={y(8)}
                    width={svgNum(
                      x(Math.min(step, push.step + pushSteps)) - x(push.step)
                    )}
                    height={svgNum(y(0) - y(8))}
                  />
                ))}
                <polyline
                  className="curve"
                  points={svgPoints(
                    distances
                      .slice(0, step + 1)
                      .map((d, i): FieldPoint => [i, d])
                      .filter(([i]) => i % 3 === 0 || i === step)
                      .map(([i, d]) => [x(i), y(d)])
                  )}
                />
                <circle
                  className="now"
                  cx={x(step)}
                  cy={y(distances[step]!)}
                  r="5"
                />
              </>
            )}
          </WayChart>
        </div>
      </div>
      <p className="key">
        민트색 실선은 필드만 따라 움직인 길이고, 분홍색 점선은 보조 힘을 더한
        길입니다. 그래프에서는 보조 힘을 더한 구간을 분홍색으로 칠했습니다.
      </p>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 1rem;
          margin-top: 0.6rem;
        }
        .path {
          fill: none;
          stroke: #63f0d6;
          stroke-width: 4;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .pushed {
          stroke: #ffb0d9;
          stroke-dasharray: 5 7;
        }
        .timeline {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          margin-top: 0.5rem;
        }
        .timeline input {
          flex: 1;
          min-width: 0;
          margin: 0;
          accent-color: var(--fr-cone);
        }
        button {
          min-height: 2.4rem;
          padding: 0.25rem 0.75rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.5rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button:first-child {
          min-width: 5.6rem;
          border-color: var(--fr-cone);
          font-weight: 600;
        }
        button:focus-visible,
        input:focus-visible {
          outline: 2px solid var(--fr-accent);
          outline-offset: 2px;
        }
        .curve {
          fill: none;
          stroke: var(--fr-cone);
          stroke-width: 2.5;
          stroke-linejoin: round;
        }
        .now {
          fill: var(--fr-gap);
          stroke: var(--fr-cone);
          stroke-width: 3;
        }
        .band {
          fill: var(--fr-force);
          opacity: 0.2;
        }
        .key {
          margin: 0.75rem 0 0;
          font-size: 0.85rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.35fr) minmax(15rem, 1fr);
            align-items: start;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}

/* --------------------------- Three disks, two starts -------------------------- */

const START_VIEW: MapView = { left: -5, right: 5, bottom: -5, top: 5 }
const LEVELS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4]
const COMPARED: FieldPoint = [-4.5, 3]

/** Heights along a path as (distance travelled, height). */
function profile(points: readonly FieldPoint[]) {
  let travelled = 0
  return thin(points).map((p, i, all): FieldPoint => {
    if (i) travelled += Math.hypot(p[0] - all[i - 1]![0], p[1] - all[i - 1]![1])
    return [travelled, startField(p).potential]
  })
}

/** The end of a path: a cross in the trap, a ring at the lowest point. */
function EndMark({
  at,
  trapped,
}: {
  at: readonly [number, number]
  trapped: boolean
}) {
  const [x, y] = at
  return trapped ? (
    <path
      d={`M${svgNum(x - 7)} ${svgNum(y - 7)}l14 14m0 -14l-14 14`}
      stroke="#ff9d9d"
      strokeWidth="4"
      strokeLinecap="round"
    />
  ) : (
    <circle
      cx={x}
      cy={y}
      r="7"
      fill="none"
      stroke="#63f0d6"
      strokeWidth="3.5"
    />
  )
}

export function PotentialStarts() {
  const id = useId()
  const [startX, setStartX] = useState(-4.5)
  const [startY, setStartY] = useState(1)
  const [region, setRegion] = useState(false)
  const start: FieldPoint = [startX, startY]
  const blocked = insideDisk(start)
  const points = useMemo(
    () => (blocked ? null : traceStart([startX, startY])),
    [blocked, startX, startY]
  )
  const compared = useMemo(() => traceStart(COMPARED), [])
  const contours = useMemo(() => startContours(LEVELS), [])
  const basin = useMemo(() => (region ? trapBasin() : null), [region])
  const way = useMemo(() => points && profile(points), [points])
  const comparedWay = useMemo(() => profile(compared), [compared])
  const map = mapScale(START_VIEW)
  const end = points?.at(-1)
  const trapped = !!end && end[0] < -3
  const lowest = compared.at(-1)!
  const pixel = (p: FieldPoint) => [map.x(p[0]), map.y(p[1])] as const
  const result = !end
    ? "이 위치는 장애물 안입니다. 다른 출발점을 고르십시오."
    : trapped
      ? "작은 원 둘 앞의 움푹한 곳에서 멈췄습니다."
      : "가장 낮은 곳에 닿았습니다."

  return (
    <RebuiltFigure
      label="장애물 세 개가 있는 지도에서 출발점을 바꾸는 실습"
      title="출발점을 바꾸면 어디에서 멈출까요?"
      source={{
        name: "Modern Robotics 10.6절 영상",
        href: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/10-6-virtual-potential-fields/",
      }}
      note="세 원과 출발점의 위치는 수업에서 정했습니다. 장애물의 높이는 교재 387쪽 식 (10.3)으로 계산했습니다."
    >
      <div className="layout">
        <div>
          <FieldMap
            view={START_VIEW}
            label={`높이 지도. 출발점 ${place(start)}. ${result}`}
            xTicks={[-4, 0, 4]}
            yTicks={[-4, 0, 4]}
            disks={startDisks}
            under={
              <>
                {basin && (
                  <polygon points={map.line(basin)} className="region" />
                )}
                {contours.map((lines, i) => (
                  <path
                    key={LEVELS[i]}
                    className="contour"
                    d={lines.map((line) => `M${map.line(line)}`).join("")}
                  />
                ))}
              </>
            }
          >
            <polyline
              points={map.line(thin(compared))}
              className="path compared"
            />
            <circle
              cx={map.x(COMPARED[0])}
              cy={map.y(COMPARED[1])}
              r="4.5"
              className="start"
            />
            {points && (
              <polyline points={map.line(thin(points))} className="path" />
            )}
            <GoalMark at={pixel(startGoal)} />
            <MapLabel
              at={[map.x(0) + 17, map.y(0) + 6]}
              color="#ffdf84"
              anchor="start"
            >
              목표
            </MapLabel>
            <EndMark at={pixel(lowest)} trapped={false} />
            {end && trapped && <EndMark at={pixel(end)} trapped />}
            {region && (
              <MapLabel at={[map.x(-4.05), map.y(-0.75)]} color="#ffd0e8">
                함정
              </MapLabel>
            )}
            <circle
              cx={map.x(startX)}
              cy={map.y(startY)}
              r="7"
              fill="#63f0d6"
              stroke="#122337"
              strokeWidth="2"
            />
            <MapLabel
              at={[
                map.x(Math.max(-4.45, Math.min(4.45, startX))),
                map.y(startY) + (startY > 4.3 ? 26 : -13),
              ]}
              color="#c4fff6"
            >
              출발
            </MapLabel>
          </FieldMap>
        </div>
        <div className="side">
          <RangeField
            id={svgId(id, "x")}
            label="출발점 x"
            value={startX}
            min={-4.8}
            max={4.8}
            step={0.1}
            display={fixed(startX, 1)}
            onChange={setStartX}
          />
          <RangeField
            id={svgId(id, "y")}
            label="출발점 y"
            value={startY}
            min={-4.8}
            max={4.8}
            step={0.1}
            display={fixed(startY, 1)}
            onChange={setStartY}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={region}
              onChange={(e) => setRegion(e.target.checked)}
            />
            함정에서 멈추는 출발점 칠하기
          </label>
          <div aria-live="polite">
            <Verdict tone={!end ? "neutral" : trapped ? "slip" : "stick"}>
              {result}
            </Verdict>
            {end && (
              <Values
                items={[
                  ["출발점의 높이", fixed(startField(start).potential, 3)],
                  ["멈춘 곳의 높이", fixed(startField(end).potential, 3)],
                  ["멈춘 위치", place(end)],
                  ["목표까지 거리", fixed(Math.hypot(end[0], end[1]), 3)],
                ]}
              />
            )}
          </div>
          <WayChart
            label={`지나온 거리에 따른 높이. ${result}`}
            xMax={10}
            yMax={4}
            xTicks={[0, 5, 10]}
            yTicks={[0, 1, 2, 3, 4]}
            xName="지나온 거리"
            yName="높이 P"
          >
            {({ x, y }) => (
              <>
                <polyline
                  className="curve dashed"
                  points={svgPoints(comparedWay.map(([s, p]) => [x(s), y(p)]))}
                />
                {way && (
                  <>
                    <polyline
                      className="curve"
                      points={svgPoints(
                        way.map(([s, p]) => [x(s), y(Math.min(p, 9))])
                      )}
                    />
                    <circle
                      className="now"
                      cx={x(way.at(-1)![0])}
                      cy={y(way.at(-1)![1])}
                      r="5"
                    />
                  </>
                )}
                {[way, trapped && comparedWay].map(
                  (line, i) =>
                    line && (
                      <text
                        key={i}
                        className="value"
                        x={svgNum(x(line.at(-1)![0]) + 9)}
                        y={svgNum(y(line.at(-1)![1]) - 6)}
                      >
                        {fixed(line.at(-1)![1], 3)}
                      </text>
                    )
                )}
              </>
            )}
          </WayChart>
        </div>
      </div>
      <p className="key">
        실선은 고른 출발점에서, 점선은 (−4.5, 3)에서 시작한 길입니다. 가는 선은
        높이가 같은 점을 이은 등고선입니다.
      </p>
      <ModelToggle>
        <StartsScene path={points} compared={compared} />
      </ModelToggle>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 1rem;
        }
        .contour {
          fill: none;
          stroke: #6f9dc0;
          stroke-width: 1.3;
          opacity: 0.75;
        }
        .region {
          fill: #ff9ecb;
          opacity: 0.32;
        }
        .path {
          fill: none;
          stroke: #63f0d6;
          stroke-width: 4;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .compared {
          stroke-width: 3;
          stroke-dasharray: 2 7;
        }
        .start {
          fill: #122337;
          stroke: #9ffeed;
          stroke-width: 2.5;
        }
        .check {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          margin: 0.4rem 0 0.7rem;
          cursor: pointer;
        }
        .check input {
          accent-color: var(--fr-accent);
          margin: 0;
        }
        .curve {
          fill: none;
          stroke: var(--fr-cone);
          stroke-width: 2.5;
          stroke-linejoin: round;
        }
        .dashed {
          stroke-width: 2;
          stroke-dasharray: 2 5;
          stroke-linecap: round;
        }
        .now {
          fill: var(--fr-gap);
          stroke: var(--fr-cone);
          stroke-width: 3;
        }
        .value {
          fill: currentColor;
          font-size: 14px;
          font-weight: 600;
        }
        .key {
          margin: 0.75rem 0;
          font-size: 0.85rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.2fr) minmax(15rem, 1fr);
            align-items: start;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
