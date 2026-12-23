"use client"

/**
 * A robot with two wheels drives a quarter circle and adds up its wheel readings (Modern
 * Robotics Section 13.4). The reader chooses how far the robot turns between two readings and
 * in which direction each piece is added, and sees how far the believed place is from the
 * real one.
 */

import { useId, useMemo, useState } from "react"
import {
  HALF_TRACK,
  driveArc,
  type OdometryRule,
  type Pose,
} from "@workspace/kinematics/small-rotations"
import {
  DEG,
  FrictionFigure,
  Legend,
  Playback,
  RadioChoices,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const CURVE = 0.9
const SIZES = [
  { value: "30", label: "30°" },
  { value: "10", label: "10°" },
  { value: "5", label: "5°" },
  { value: "1", label: "1°" },
] as const
type Size = (typeof SIZES)[number]["value"]

const RULES: { value: OdometryRule; label: string }[] = [
  { value: "start", label: "처음 방향으로 직진" },
  { value: "middle", label: "가운데 방향으로 직진" },
  { value: "exact", label: "식 (13.35)" },
]

/** Pixels per metre and the place of the start. */
const SCALE = 222
const START: [number, number] = [44, 286]
const at = (x: number, y: number): [number, number] => [
  START[0] + SCALE * x,
  START[1] - SCALE * y,
]
const BODY = HALF_TRACK * SCALE
/** Seconds that the quarter circle takes on the screen. */
const DRIVE_SECONDS = 6

function Robot({ pose, kind }: { pose: Pose; kind: "real" | "believed" }) {
  const centre = at(pose.x, pose.y)
  const c = Math.cos(pose.phi)
  const s = Math.sin(pose.phi)
  /** A point given along the heading and to the left of it, in pixels. */
  const local = (ahead: number, left: number): [number, number] => [
    centre[0] + ahead * c - left * s,
    centre[1] - ahead * s - left * c,
  ]
  return (
    <g className={kind}>
      <circle className="body" {...svgCircle(centre, BODY)} />
      {[BODY, -BODY].map((side) => (
        <line
          key={side}
          className="wheel"
          {...svgLine(local(-11, side), local(11, side))}
        />
      ))}
      <line className="nose" {...svgLine(centre, local(BODY, 0))} />
      <style jsx>{`
        .body {
          fill: var(--fr-body);
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .believed .body {
          fill: none;
          stroke-dasharray: 5 4;
        }
        .wheel {
          stroke: currentColor;
          stroke-width: 6px;
          stroke-linecap: round;
        }
        .nose {
          stroke: currentColor;
          stroke-width: 2.5px;
        }
        .real {
          color: var(--fr-weight);
        }
        .believed {
          color: var(--fr-accent);
        }
      `}</style>
    </g>
  )
}

function TopView({
  run,
  step,
  label,
}: {
  run: ReturnType<typeof driveArc>
  step: number
  label: string
}) {
  const last = run.believed.length - 1
  const road = Array.from({ length: 46 }, (_, i) =>
    at(CURVE * Math.sin(2 * i * DEG), CURVE * (1 - Math.cos(2 * i * DEG)))
  )
  const believed = run.believed.map(({ x, y }) => at(x, y))
  const end = believed[last]!
  const goal = at(run.actual[last]!.x, run.actual[last]!.y)
  return (
    <svg viewBox="0 32 340 290" role="img" aria-label={label}>
      <polyline className="road" points={svgPoints(road)} />
      <polyline className="later" points={svgPoints(believed)} />
      <polyline
        className="trail"
        points={svgPoints(believed.slice(0, step + 1))}
      />
      {last <= 18 &&
        believed.map((point, i) => (
          <circle key={i} className="reading" {...svgCircle(point, 3)} />
        ))}
      <line className="miss" {...svgLine(goal, end)} />
      <circle className="goal" {...svgCircle(goal, 4.5)} />
      <circle className="end" {...svgCircle(end, 5.5)} />
      <Robot pose={run.actual[step]!} kind="real" />
      <Robot pose={run.believed[step]!} kind="believed" />
      <g className="ruler">
        <path d={`M218 312V306H${svgNum(218 + SCALE / 2)}V312`} />
        <text x={svgNum(218 + SCALE / 4)} y="300" textAnchor="middle">
          0.5 m
        </text>
      </g>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 13px;
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .road {
          stroke: var(--fr-muted);
          stroke-width: 2px;
          stroke-dasharray: 6 5;
        }
        .later {
          stroke: color-mix(in srgb, var(--fr-accent) 45%, transparent);
          stroke-width: 1.5px;
        }
        .trail {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .reading {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
        }
        .miss {
          stroke: var(--fr-slip);
          stroke-width: 3px;
        }
        .goal {
          fill: var(--fr-weight);
        }
        .end {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
        .ruler path {
          fill: none;
          stroke: var(--fr-muted);
        }
      `}</style>
    </svg>
  )
}

export function WheelOdometry() {
  const id = useId()
  const [size, setSize] = useState<Size>("10")
  const [rule, setRule] = useState<OdometryRule>("start")
  const steps = 90 / Number(size)
  const run = useMemo(
    () => driveArc(CURVE, Math.PI / 2, steps, rule),
    [steps, rule]
  )
  const { step, reset, controls } = usePlayback(steps, DRIVE_SECONDS / steps)
  const mm = (metres: number) => `${fmt(1000 * metres, 1)} mm`
  const apart = Math.hypot(
    run.believed[step]!.x - run.actual[step]!.x,
    run.believed[step]!.y - run.actual[step]!.y
  )
  const verdict =
    run.error >= 0.00005
      ? `도착했을 때 로봇이 믿는 위치는 실제 위치에서 ${mm(run.error)} 떨어져 있습니다.`
      : "도착했을 때 로봇이 믿는 위치가 실제 위치와 같습니다."
  return (
    <FrictionFigure label="두 바퀴 로봇의 오도메트리 실습">
      <RadioChoices
        name={`${id}-size`}
        label="한 번 읽는 동안 도는 각도"
        value={size}
        options={SIZES}
        onChange={(value) => {
          setSize(value)
          reset()
        }}
      />
      <RadioChoices
        name={`${id}-rule`}
        label="더하는 방법"
        value={rule}
        options={RULES}
        onChange={(value) => {
          setRule(value)
          reset()
        }}
      />
      <div className="layout">
        <div>
          <TopView
            run={run}
            step={step}
            label={`위에서 본 두 바퀴 로봇. 반지름 0.9 m인 원을 따라 90° 돕니다. ${step}번 읽었을 때 믿는 위치와 실제 위치는 ${mm(apart)} 떨어져 있습니다. ${verdict}`}
          />
          <Playback>{controls}</Playback>
          <Legend
            items={[
              { tone: "weight", label: "실제 로봇" },
              { tone: "muted", label: "실제로 달린 길", shape: "dash" },
              { tone: "accent", label: "로봇이 믿는 길", shape: "line" },
              { tone: "slip", label: "도착했을 때의 차이", shape: "line" },
            ]}
          />
        </div>
        <div>
          <Verdict
            tone={
              run.error >= 0.01
                ? "slip"
                : run.error >= 0.00005
                  ? "neutral"
                  : "stick"
            }
          >
            {verdict}
          </Verdict>
          <Values
            items={[
              ["바퀴를 읽은 횟수", `${step} / ${steps}`],
              ["왼쪽 바퀴가 한 번에 돈 각도", `${fmt(run.turns.left, 3)} rad`],
              [
                "오른쪽 바퀴가 한 번에 돈 각도",
                `${fmt(run.turns.right, 3)} rad`,
              ],
              ["한 번에 달린 거리", mm(run.way)],
              ["지금 믿는 위치와 실제의 차이", mm(apart)],
              ["도착했을 때의 차이", mm(run.error)],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
