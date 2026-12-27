"use client"

import type { MainModule } from "@mujoco/mujoco"
import type { Quat, Vec3 } from "@workspace/kinematics/great-circle"
import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import {
  ANGLES,
  LAST,
  SAMPLE_SECONDS,
  singleTurn,
  turnBoth,
  turnRow,
  twoTurnsXml,
  type Rule,
  type TurnSample,
} from "./mj-two-turns-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
const ink = "var(--study-ink)"
const grey = "var(--study-muted)"
const rules: { value: Rule; label: string }[] = [
  { value: "computed", label: "쿼터니언 곱으로 구한 축과 각" },
  { value: "sum", label: "두 각을 벡터처럼 더한 축과 각" },
]
const columns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "A의 x축 joint", unit: "°", digits: 1 },
  { label: "A의 y축 joint", unit: "°", digits: 1 },
  { label: "B의 joint", unit: "°", digits: 2 },
  { label: "두 자세의 차이", unit: "°", digits: 2 },
]
const UNIT = 104
const MID: [number, number] = [180, 176]

const text = (value: number, digits = 2) =>
  formatValue(value, digits).replace("-", "−")

/** The world seen from the side of the x axis and from a little above; z points up. */
const project = ([x, y, z]: Vec3): [number, number] => [
  MID[0] + UNIT * (0.866 * y - 0.5 * x),
  MID[1] - UNIT * (0.94 * z - 0.34 * (0.866 * x + 0.5 * y)),
]

/** A vector of the gripper turned into the world by the unit quaternion (w, x, y, z). */
function turn([w, x, y, z]: Quat, v: Vec3): Vec3 {
  const cross: Vec3 = [
    y * v[2] - z * v[1],
    z * v[0] - x * v[2],
    x * v[1] - y * v[0],
  ]
  return [
    v[0] + 2 * (w * cross[0] + y * cross[2] - z * cross[1]),
    v[1] + 2 * (w * cross[1] + z * cross[0] - x * cross[2]),
    v[2] + 2 * (w * cross[2] + x * cross[1] - y * cross[0]),
  ]
}

/** A gripper that points along its own z axis; its long finger stands on its +x side. */
const WRIST: Vec3[] = [
  [0, 0, 0],
  [0, 0, 0.55],
]
const PALM: Vec3[] = [
  [0.3, 0, 0.95],
  [0.3, 0, 0.55],
  [-0.3, 0, 0.55],
  [-0.3, 0, 0.8],
]
/** A short pin along the gripper's own y axis, so that a twist about z is visible. */
const PIN: Vec3[] = [
  [0, 0, 0.55],
  [0, 0.28, 0.55],
]

function Gripper({
  pose,
  colour,
  dashed,
}: {
  pose: Quat
  colour: string
  dashed?: boolean
}) {
  const line = (points: Vec3[]) =>
    svgPoints(points.map((point) => project(turn(pose, point))))
  return (
    <g
      fill="none"
      stroke={colour}
      strokeWidth={dashed ? 3 : 7}
      strokeDasharray={dashed ? "7 5" : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={dashed ? 1 : 0.75}
    >
      <polyline points={line(WRIST)} />
      <polyline points={line(PALM)} />
      <polyline points={line(PIN)} />
    </g>
  )
}

function Picture({
  sample,
  axis,
  label,
}: {
  sample: TurnSample
  axis: Vec3
  label: string
}) {
  const origin = project([0, 0, 0])
  const names: [string, Vec3, number, number][] = [
    ["x", [1.25, 0, 0], -12, 4],
    ["y", [0, 1.25, 0], 6, 4],
    ["z", [0, 0, 1.25], 7, 6],
  ]
  const reach = (scale: number): Vec3 => [
    scale * axis[0],
    scale * axis[1],
    scale * axis[2],
  ]
  const tip = project(reach(1.2))
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 360 320"
      role="img"
      aria-label={label}
      fontSize="14"
      fill={ink}
    >
      {names.map(([name, end, dx, dy]) => {
        const at = project(end)
        return (
          <g key={name}>
            <line {...svgLine(origin, at)} stroke={grey} strokeWidth="1.5" />
            <text x={svgNum(at[0] + dx)} y={svgNum(at[1] + dy)}>
              {name}
            </text>
          </g>
        )
      })}
      <line
        {...svgLine(project(reach(-0.5)), tip)}
        stroke={orange}
        strokeWidth="1.5"
        strokeDasharray="3 4"
      />
      <text
        x={svgNum(tip[0] + (tip[0] > 300 ? -64 : 6))}
        y={svgNum(tip[1] + 14)}
        fill={orange}
      >
        B의 축
      </text>
      <Gripper pose={sample.two} colour={blue} />
      <Gripper pose={sample.one} colour={orange} dashed />
    </svg>
  )
}

export default function TwoTurns({ mj }: { mj: MainModule }) {
  const [pair, setPair] = useState(0)
  const [rule, setRule] = useState<Rule>("computed")
  const [alpha, beta] = ANGLES[pair]!
  const { axis, angle } = singleTurn(alpha, beta, rule)
  const xml = twoTurnsXml(axis)
  const sim = useMjModel(mj, xml)
  const { step, reset, controls, setStep } = usePlayback(LAST, SAMPLE_SECONDS)
  const samples = useMemo(
    () => sim && turnBoth(mj, sim, alpha, beta, angle),
    [mj, sim, alpha, beta, angle]
  )
  const rows = useMemo(() => samples?.map(turnRow) ?? [], [samples])
  if (!samples) return null
  const [time, aboutX, aboutY, single, apart] = rows[step]!
  const end = rows[LAST]![4]!
  const choices = [
    {
      name: "그리퍼 A가 도는 두 각도",
      options: ANGLES.map(([a, b], value) => ({
        value,
        label: `x축 ${a}°, y축 ${b}°`,
      })),
      chosen: pair,
      choose: (value: number | string) => setPair(value as number),
    },
    {
      name: "그리퍼 B가 한 번에 도는 방법",
      options: rules,
      chosen: rule,
      choose: (value: number | string) => setRule(value as Rule),
    },
  ]
  return (
    <>
      {choices.map(({ name, options, chosen, choose }) => (
        <div key={name} className="mj-row" role="group" aria-label={name}>
          {name}
          {options.map(({ value, label }) => (
            <button
              type="button"
              key={value}
              aria-pressed={chosen === value}
              onClick={() => {
                choose(value)
                reset()
              }}
            >
              {label}
            </button>
          ))}
        </div>
      ))}
      <Picture
        sample={samples[step]!}
        axis={axis}
        label={`같은 자리에 겹쳐 그린 두 그리퍼. ${text(time!)}초에 A는 x축으로 ${text(aboutX!, 1)}°, y축으로 ${text(aboutY!, 1)}° 돌았고 B는 자기 축으로 ${text(single!)}° 돌았습니다. 두 자세의 차이는 ${text(apart!)}°입니다.`}
      />
      <p className="key">
        <span className="two">굵은 선</span>은 joint 두 개로 도는 그리퍼 A,{" "}
        <span className="one">점선</span>은 joint 하나로 도는 그리퍼 B입니다. 두
        그리퍼는 같은 자리에 겹쳐 있습니다.
      </p>
      {controls}
      <div className="mj-readout">
        <strong>
          {text(time!)}초 · 두 자세의 차이 {text(apart!)}°
        </strong>
        <dl>
          {(
            [
              ["A의 x축 joint", `${text(aboutX!, 1)}°`],
              ["A의 y축 joint", `${text(aboutY!, 1)}°`],
              ["B의 joint", `${text(single!)}°`],
              [
                "B의 축 (x, y, z)",
                `(${axis.map((value) => text(value, 4)).join(", ")})`,
              ],
              ["B가 끝까지 도는 각", `${text(angle, 4)}°`],
              ["끝났을 때 두 자세의 차이", `${text(end)}°`],
            ] as const
          ).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <LessonData
        title="두 그리퍼의 자세는 언제 같아질까요?"
        description="그리퍼 A를 그리퍼 B의 자세로 옮기려면 돌려야 하는 각을 시간에 따라 표시합니다. 0°이면 두 자세가 같습니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
      <style jsx>{`
        .key {
          margin: 0;
          font-size: 0.88rem;
        }
        .two {
          color: var(--study-blue);
          font-weight: 600;
        }
        .one {
          color: var(--study-orange);
          font-weight: 600;
        }
        dl {
          margin: 0.25rem 0 0;
        }
        dl div {
          display: flex;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.12rem 0;
        }
        dd {
          margin: 0;
          font-weight: 600;
          white-space: nowrap;
        }
      `}</style>
    </>
  )
}
