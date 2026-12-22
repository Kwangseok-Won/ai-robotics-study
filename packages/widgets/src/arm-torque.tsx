"use client"

/**
 * Which motor has to work while a joint turns at a constant speed? The force that keeps
 * the outer mass on its path, the line along which it acts, and how far each joint is
 * from that line. An arm that stands upright adds the torque against gravity.
 */

import { useId, useState } from "react"

import {
  GRAVITY,
  gravityTorque,
  jointTorque,
  lineOfForce,
  massForces,
  massPositions,
  unitArm,
  velocityTorque,
  type Pair,
} from "@workspace/kinematics/lagrangian"

import { ArmDrawing, TorqueArc, freePlace, type Stroke } from "./arm-parts"
import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

const SCALE = 104
/** Metres that the arrow of 1 N is long. A longer one than LONGEST gets a break mark. */
const PER_NEWTON = 0.2
const LONGEST = 1.35
/** The path and the faint arms look this many seconds ahead. */
const AHEAD = 0.5
const JOINTS: readonly [Pair, Pair] = [
  [0, 0],
  [unitArm.lengths[0], 0],
]

type Point = [number, number]
const at = ([x, y]: Pair): Point => [76 + SCALE * x, 204 - SCALE * y]
/** Where the readouts of the two joints begin. */
const COLUMNS = [14, 188] as const
/** The edges of the picture, its heading and the readouts: no label goes there. */
const FRAME: readonly Stroke[] = [
  [[0, 0], [340, 0], 5],
  [[0, 0], [0, 306], 5],
  [[340, 0], [340, 306], 5],
  [[234, 20], [340, 20], 8],
  ...COLUMNS.flatMap((x): Stroke[] => [
    [[x, 247], [x + 44, 247], 6],
    [[x, 265], [x + 86, 265], 7],
    [[x, 285], [x + 104, 285], 8],
  ]),
]
const text = (value: number, digits = 2) => fmt(value, digits).replace("-", "−")
const torqueText = (value: number) => `${text(value)} N·m`

/** What acts on the outer mass when both joints keep their speeds. */
function analyse(elbow: number, speed: Pair, upright: boolean) {
  const theta: Pair = [0, elbow * DEG]
  const [, hand] = massPositions(theta, unitArm)
  const [, force] = massForces(theta, speed, [0, 0], unitArm)
  const gravity = upright ? GRAVITY : 0
  return {
    theta,
    hand,
    force,
    size: Math.hypot(...force),
    lines: JOINTS.map((joint) => lineOfForce(joint, hand, force)),
    turning: velocityTorque(theta[1], speed, unitArm).total,
    holding: gravityTorque(theta, unitArm, gravity),
    motor: jointTorque(theta, speed, [0, 0], unitArm, gravity),
  }
}

function Picture({
  state,
  speed,
  upright,
  label,
}: {
  state: ReturnType<typeof analyse>
  speed: Pair
  upright: boolean
  label: string
}) {
  const { theta, hand, force, size, lines, motor } = state
  const later = (t: number): Pair => [
    theta[0] + speed[0] * t,
    theta[1] + speed[1] * t,
  ]
  const pose = (t: number) => {
    const [elbow, tip] = massPositions(later(t), unitArm)
    return [at([0, 0]), at(elbow), at(tip)]
  }
  const moving = speed[0] !== 0 || speed[1] !== 0
  const path = Array.from({ length: 25 }, (_, i) => pose((AHEAD * i) / 24)[2]!)
  const heading = arrow(path[22]!, path[24]!, 9)

  const pushed = size > 1e-9
  const unit: Pair = pushed ? [force[0] / size, force[1] / size] : [0, 0]
  const along = (metres: number): Pair => [
    hand[0] + metres * unit[0],
    hand[1] + metres * unit[1],
  ]
  const rim = 10 / SCALE
  const tip = rim + Math.min(LONGEST, PER_NEWTON * size)
  const shaft = pushed ? arrow(at(along(rim)), at(along(tip)), 13) : null
  const broken = PER_NEWTON * size > LONGEST
  // The line runs past the disc of a joint that it meets, or a little past the foot of
  // the longest way to it.
  const reach = Math.max(
    tip,
    ...lines.flatMap((line) =>
      line
        ? (line.foot[0] - hand[0]) * unit[0] +
          (line.foot[1] - hand[1]) * unit[1] +
          Math.max(0.1, 0.24 - line.distance)
        : []
    )
  )
  const levers = lines.flatMap((line, i) => {
    if (!line || line.distance < 0.03) return []
    const joint = JOINTS[i]!
    const { foot, distance } = line
    const back: Pair = [
      (joint[0] - foot[0]) / distance,
      (joint[1] - foot[1]) / distance,
    ]
    const size = Math.min(0.07, distance / 2)
    const corner = (a: number, b: number) =>
      at([
        foot[0] + size * (a * back[0] + b * unit[0]),
        foot[1] + size * (a * back[1] + b * unit[1]),
      ])
    return {
      i,
      distance,
      ends: [at(joint), at(foot)] as const,
      square: [corner(1, 0), corner(1, 1), corner(0, 1)] as const,
    }
  })

  const [shoulder, elbow, mass] = pose(0) as [Point, Point, Point]
  const strokes: Stroke[] = [
    ...FRAME,
    [shoulder, elbow, 3.5],
    [elbow, mass, 3.5],
    [shoulder, shoulder, motor[0] ? 27 : 15],
    [elbow, elbow, motor[1] ? 27 : 10],
    [mass, mass, 10],
    ...levers.flatMap(({ ends, square: [a, b, c] }): Stroke[] => [
      [...ends, 1],
      [a, b, 0.5],
      [b, c, 0.5],
    ]),
  ]
  if (pushed) strokes.push([mass, at(along(reach)), 1])
  for (let i = 0; i < 24; i += 4) strokes.push([path[i]!, path[i + 4]!, 1])
  if (shaft)
    strokes.push(
      [mass, at(along(tip)), 2],
      [at(along(tip - 0.12)), at(along(tip - 0.05)), 6]
    )
  if (upright) strokes.push([[284, 60], [318, 60], 24])
  // The length of a lever stands beside it, first on the side to which the force points.
  const distances = levers.flatMap(({ i, distance, ends: [joint, foot] }) => {
    if (distance <= 0.6) return []
    const [dx, dy] = [foot[0] - joint[0], foot[1] - joint[1]]
    const long = Math.hypot(dx, dy)
    const side = 5 + 21 * Math.abs(unit[0]) + 6 * Math.abs(unit[1])
    const beside = (more: number) =>
      [side + more, -side - more].flatMap((off) =>
        [0.6, 0.65, 0.7, 0.55, 0.5, 0.75, 0.4, 0.3].map((part): Point => [
          joint[0] + part * dx + off * unit[0],
          joint[1] + part * dy - off * unit[1],
        ])
      )
    const past = 8 + (21 * Math.abs(dx) + 6 * Math.abs(dy)) / long
    const place = freePlace(
      [
        ...beside(0),
        ...beside(4),
        [foot[0] + (past * dx) / long, foot[1] + (past * dy) / long],
        ...beside(8),
        ...beside(14),
      ],
      [21, 6],
      strokes
    )
    strokes.push([[place[0] - 21, place[1]], [place[0] + 21, place[1]], 6])
    return { i, distance, place }
  })
  // The size of the force stands beyond the mass, or as near to that as there is room.
  const newtons = `${fmt(size)} N`
  const wide = 4.2 * newtons.length - 3
  const away = Math.atan2(unit[1], -unit[0])
  const tag = freePlace(
    [0, 5, 10].flatMap((more) =>
      [0, 30, -30, 60, -60, 90, -90, 120, -120].map((turn): Point => {
        const [x, y] = [
          Math.cos(away + turn * DEG),
          Math.sin(away + turn * DEG),
        ]
        const far = 14 + more + wide * Math.abs(x) + 6 * Math.abs(y)
        return [mass[0] + far * x, mass[1] + far * y]
      })
    ),
    [wide, 6],
    strokes
  )

  return (
    <svg viewBox="0 0 340 306" role="img" aria-label={label}>
      {!upright && (
        <rect className="table" x="3" y="3" width="334" height="300" rx="12" />
      )}
      <text className="view" x="326" y="24" textAnchor="end">
        {upright ? "옆에서 본 팔" : "위에서 본 책상"}
      </text>
      {upright && (
        <g className="gravity">
          <line x1="314" y1="40" x2="314" y2="70" />
          <polygon points="314,80 309,69 319,69" />
          <text x="304" y="60" textAnchor="end">
            중력
          </text>
        </g>
      )}
      {moving && (
        <>
          <ArmDrawing points={pose(AHEAD)} opacity={0.14} />
          <ArmDrawing points={pose(AHEAD / 2)} opacity={0.24} />
          <polyline className="path" points={svgPoints(path)} />
          {heading && <polygon className="path-head" points={heading.head} />}
        </>
      )}
      {pushed && (
        <line className="action" {...svgLine(at(hand), at(along(reach)))} />
      )}
      {levers.map(({ i, ends, square }) => (
        <g key={i} className="lever">
          <line {...svgLine(...ends)} />
          <polyline points={svgPoints(square)} />
        </g>
      ))}
      <ArmDrawing points={pose(0)} />
      {distances.map(({ i, distance, place: [x, y] }) => (
        <text key={i} className="distance" x={svgNum(x)} y={svgNum(y + 5)}>
          {fmt(distance)} m
        </text>
      ))}
      {shaft && (
        <g className="force">
          <line {...shaft.line} />
          <polygon points={shaft.head} />
          {broken && (
            <g className="break">
              {[0.36, 0.42].map((metres) => {
                const [x, y] = at(along(metres))
                return (
                  <line
                    key={metres}
                    {...svgLine(
                      [
                        x - 6 * unit[1] - 3 * unit[0],
                        y - 6 * unit[0] + 3 * unit[1],
                      ],
                      [
                        x + 6 * unit[1] + 3 * unit[0],
                        y + 6 * unit[0] - 3 * unit[1],
                      ]
                    )}
                  />
                )
              })}
            </g>
          )}
          <text x={svgNum(tag[0])} y={svgNum(tag[1] + 5)}>
            {newtons}
          </text>
        </g>
      )}
      {JOINTS.map((joint, i) => {
        const x = COLUMNS[i]!
        return (
          <g key={i} className="motor">
            <TorqueArc center={at(joint)} torque={motor[i]!} />
            <text className="name" x={x} y="252">
              joint {i + 1}
            </text>
            <text x={x} y="270">
              속도 {fmt(speed[i]!, 1)} rad/s
            </text>
            <text className="value" x={x} y="290">
              토크 {torqueText(motor[i]!)}
            </text>
          </g>
        )
      })}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .table {
          fill: color-mix(in srgb, currentColor 5%, transparent);
          stroke: var(--fr-border);
        }
        .view {
          fill: var(--fr-muted);
        }
        .name {
          font-weight: 600;
        }
        .gravity line {
          stroke: var(--fr-weight);
          stroke-width: 3px;
        }
        .gravity polygon {
          fill: var(--fr-weight);
        }
        .path {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 2 4;
        }
        .path-head {
          fill: var(--fr-muted);
        }
        .action {
          stroke: var(--fr-force);
          stroke-width: 1.5px;
          stroke-dasharray: 7 5;
        }
        .lever line {
          stroke: currentColor;
          stroke-width: 2px;
        }
        .lever polyline {
          fill: none;
          stroke: currentColor;
          stroke-width: 1px;
        }
        .distance {
          text-anchor: middle;
          font-weight: 600;
        }
        .force line {
          stroke: var(--fr-force);
          stroke-width: 4px;
        }
        .force .break line {
          stroke: var(--fr-gap);
          stroke-width: 2.5px;
        }
        .force polygon,
        .force text {
          fill: var(--fr-force);
        }
        .force text {
          font-size: 14px;
          font-weight: 600;
          text-anchor: middle;
        }
        .value {
          fill: var(--fr-accent);
          font-size: 15px;
          font-weight: 700;
        }
      `}</style>
    </svg>
  )
}

/** Where the torque of each motor comes from. */
function Parts({ state }: { state: ReturnType<typeof analyse> }) {
  const { lines, turning, holding, motor } = state
  const rows: [string, readonly string[]][] = [
    [
      "힘의 선까지 거리",
      lines.map((line) => (line ? `${fmt(line.distance)} m` : "힘 없음")),
    ],
    ["돌리는 데 드는 토크", turning.map(torqueText)],
    ["중력을 버티는 토크", holding.map(torqueText)],
    ["모터의 토크", motor.map(torqueText)],
  ]
  return (
    <table>
      <thead>
        <tr>
          <td />
          <th scope="col">joint 1</th>
          <th scope="col">joint 2</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, values]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {values.map((value, i) => (
              <td key={i}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
      <style jsx>{`
        table {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.35;
        }
        thead,
        tr {
          border: 0;
          background: none;
        }
        th,
        td {
          padding: 0.28rem 0.1rem;
          border: 0;
          border-top: 1px solid var(--fr-border);
          background: none;
          color: inherit;
          text-align: right;
          white-space: nowrap;
        }
        thead th,
        thead td {
          border-top: 0;
        }
        tbody th {
          color: var(--fr-muted);
          font-weight: normal;
          text-align: left;
          white-space: normal;
        }
        tbody tr:last-child > * {
          color: inherit;
          font-weight: 700;
        }
      `}</style>
    </table>
  )
}

/** Speeds in rad/s that a tap on the first row sets. Joint 2 turns with 1 rad/s or not. */
const presets: Record<"first" | "second" | "both", Pair> = {
  first: [1, 0],
  second: [0, 1],
  both: [1, 1],
}

export function ArmTorque() {
  const id = useId()
  const [speed, setSpeed] = useState<Pair>(presets.first)
  const [elbow, setElbow] = useState(90)
  const [plane, setPlane] = useState<"flat" | "upright">("flat")
  const upright = plane === "upright"
  const state = analyse(elbow, speed, upright)
  const { size, motor } = state
  const works = motor.map((value) => Math.abs(value) >= 0.005)
  const verdict =
    works[0] && works[1]
      ? "두 모터가 모두 토크를 냅니다."
      : works[0]
        ? "joint 1의 모터만 토크를 냅니다."
        : works[1]
          ? "joint 2의 모터만 토크를 냅니다."
          : "두 모터 모두 토크를 내지 않습니다."
  const turning =
    speed[1] === 0
      ? speed[0] === 0
        ? null
        : "first"
      : speed[0] === 0
        ? "second"
        : "both"
  return (
    <FrictionFigure label="어느 모터가 토크를 낼까요? 실습">
      <Choices
        label="도는 joint"
        value={turning}
        options={[
          { value: "first", label: "joint 1만" },
          { value: "second", label: "joint 2만" },
          { value: "both", label: "둘 다" },
        ]}
        onChange={(value) => setSpeed(presets[value])}
      />
      <RangeField
        id={`${id}-speed`}
        label="joint 1의 속도"
        value={speed[0]}
        min={0}
        max={2}
        step={0.5}
        display={`${fmt(speed[0], 1)} rad/s`}
        onChange={(value) => setSpeed([value, speed[1]])}
      />
      <RangeField
        id={`${id}-elbow`}
        label="팔꿈치 각도"
        value={elbow}
        min={0}
        max={150}
        step={15}
        display={`${elbow}°`}
        onChange={setElbow}
      />
      <RadioChoices
        name={`${id}-plane`}
        label="팔"
        value={plane}
        options={[
          { value: "flat", label: "책상에 눕힘" },
          { value: "upright", label: "수직으로 세움" },
        ]}
        onChange={setPlane}
      />
      <div className="layout">
        <Picture
          state={state}
          speed={speed}
          upright={upright}
          label={`${upright ? "세운" : "책상 위에 누운"} 팔. 팔꿈치 각도 ${elbow}도, 추 2를 돌리는 힘 ${fmt(size)} N. joint 1의 모터 ${torqueText(motor[0])}, joint 2의 모터 ${torqueText(motor[1])}.`}
        />
        <div>
          <Verdict tone="neutral">{verdict}</Verdict>
          <Parts state={state} />
          <Legend
            items={[
              { tone: "force", shape: "line", label: "추 2를 돌리는 힘" },
              { tone: "force", shape: "dash", label: "힘의 선" },
              { tone: "accent", shape: "line", label: "모터의 토크" },
              { tone: "muted", shape: "dash", label: "0.5초 동안 지나갈 길" },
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
            grid-template-columns: minmax(0, 7fr) minmax(0, 6fr);
            align-items: center;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
