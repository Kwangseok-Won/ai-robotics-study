"use client"

/**
 * Lesson 4, Newton-Raphson inverse kinematics one iteration at a time (Modern Robotics
 * Section 6.2). The video on that section animates the iterations on a four-joint RRRP
 * arm. Its pictures may not be copied and it states no joint values, so this figure runs
 * the algorithm on the lesson's own arm, from the lesson's guess to the lesson's apple.
 * Two more guesses show that the guess decides which solution comes out.
 *
 * The iterates are newton-ik.ts, tested against the book's MATLAB library in Octave.
 */

import { useId, useState } from "react"

import {
  boxCenter,
  degToRad,
  intersectPlaneZ,
  intrinsicInverse,
  pixelRay,
  rrrpIK,
  wrapToPi,
  type Vec2,
} from "@workspace/kinematics"
import {
  NEWTON_GUESSES,
  armPoints,
  NEWTON_STOP,
  millimetres,
  newtonIterates,
  type NewtonGuess,
  type NewtonIterate,
  type ToolPose,
} from "@workspace/kinematics/newton-ik"

import {
  DEG,
  RadioChoices,
  RangeField,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"
import { ARM, K, TSC, scene } from "./yolo-arm-data"

/* ---------------------------- The lesson's problem --------------------------- */

/** The apple's point p and the direction phi, computed from its box as in the lesson. */
const APPLE = scene.detections.find((d) => d.name === "apple")!
const P = intersectPlaneZ(
  pixelRay(intrinsicInverse(K), TSC, boxCenter(APPLE.box)),
  APPLE.height!
)!.point
const TARGET: ToolPose = {
  x: P[0],
  y: P[1],
  z: P[2],
  phi: Math.atan2(P[1], P[0]),
}

/** The two solutions that the lesson finds with the law of cosines. */
const SOLUTIONS = rrrpIK(ARM, P, TARGET.phi).solutions.map((solution) => ({
  ...solution,
  points: armPoints(ARM, solution.joints),
}))

const RUNS = new Map<NewtonGuess, NewtonIterate[]>(
  NEWTON_GUESSES.map((guess) => [
    guess,
    newtonIterates(ARM, TARGET, [0, degToRad(guess), 0, 0]),
  ])
)

/** The solution whose elbow the pose has, once the loop has stopped. */
const reached = ({ joints }: NewtonIterate) =>
  SOLUTIONS.find((s) => Math.abs(wrapToPi(joints[1] - s.joints[1])) < 1e-6)

const signed = (value: number, digits: number) =>
  fmt(value, digits).replace("-", "\u2212")

/* ---------------------------------- Top view --------------------------------- */

/** The window in metres, x_s to the right and y_s up, and SVG units per metre. */
const VIEW = { left: -0.36, right: 0.7, bottom: -0.44, top: 0.44 }
const SCALE = 310
/** About 12 px on screen when the drawing is 326 px wide. */
const FONT = 12.5
const GRID = 0.1

const at = ([x, y]: Vec2): Vec2 => [
  (x - VIEW.left) * SCALE,
  (VIEW.top - y) * SCALE,
]

/** Multiples of the grid spacing between two values, as whole numbers. */
const multiples = (from: number, to: number) => {
  const first = Math.ceil(from / GRID)
  return Array.from(
    { length: Math.floor(to / GRID) - first + 1 },
    (_, i) => first + i
  )
}

/** Poses nearer to the target than this get no label: it would cover the target. */
const LABEL_DISTANCE = 0.1

/** Where a label goes: above the tool, or below it when the arm points down. */
function besideTool(tip: Vec2, label: string) {
  const [x, y] = at(tip)
  // Half of the label's width; a Latin letter is about 0.55 em wide.
  const half = (label.length * FONT * 0.55) / 2
  const right = (VIEW.right - VIEW.left) * SCALE - half - 2
  return {
    x: svgNum(Math.min(x, right)),
    y: svgNum(tip[1] < -0.3 ? y + 21 : y - 12),
  }
}

function TopView({
  run,
  index,
  label,
}: {
  run: readonly NewtonIterate[]
  index: number
  label: string
}) {
  const now = run[index]!
  const [j1, j2, j3, tip] = now.points.map(at) as [Vec2, Vec2, Vec2, Vec2]
  const goal = at([TARGET.x, TARGET.y])
  const facing: Vec2 = [Math.cos(TARGET.phi), -Math.sin(TARGET.phi)]
  const ahead = arrow(
    [goal[0] + 8 * facing[0], goal[1] + 8 * facing[1]],
    [goal[0] + 30 * facing[0], goal[1] + 30 * facing[1]],
    8
  )
  const labelled =
    index === 0
      ? [{ tip: now.points[3], name: "End-effector" }]
      : run
          .slice(0, index + 1)
          .map(({ points, distance }, i) => ({
            tip: points[3],
            name: `i = ${i}`,
            distance,
          }))
          .filter(({ distance }) => distance > LABEL_DISTANCE)
  // Joint 3 stands to the lower right of the target only in poses that reach past it.
  const labelLeft = j3[0] > goal[0] && j3[1] > goal[1]
  const axes = [
    arrow(at([0, 0]), at([0.66, 0]), 8),
    arrow(at([0, 0]), at([0, 0.41]), 8),
  ]
  return (
    <svg
      className="top-view"
      viewBox={svgViewBox(
        0,
        0,
        (VIEW.right - VIEW.left) * SCALE,
        (VIEW.top - VIEW.bottom) * SCALE
      )}
      role="img"
      aria-label={label}
      fontSize={FONT}
    >
      <g className="grid">
        {multiples(VIEW.left, VIEW.right).map((n) => (
          <line
            key={n}
            {...svgLine(at([n * GRID, VIEW.bottom]), at([n * GRID, VIEW.top]))}
          />
        ))}
        {multiples(VIEW.bottom, VIEW.top).map((n) => (
          <line
            key={n}
            {...svgLine(at([VIEW.left, n * GRID]), at([VIEW.right, n * GRID]))}
          />
        ))}
      </g>
      {axes.map(
        (axis, i) =>
          axis && (
            <g key={i} className="axis">
              <line {...axis.line} />
              <polygon points={axis.head} />
            </g>
          )
      )}
      {SOLUTIONS.map(({ elbow, points }) => (
        <polyline
          key={elbow}
          className="solution"
          points={svgPoints(points.map(at))}
        />
      ))}
      {run.slice(0, index).map(({ points }, i) => (
        <polyline
          key={i}
          className="earlier"
          points={svgPoints(points.map(at))}
        />
      ))}

      {/* Around the target through the tool. A small one would hide in the mark. */}
      {now.distance > 0.035 && (
        <circle
          className="distance"
          {...svgCircle(goal, now.distance * SCALE)}
        />
      )}
      <polyline className="arm" points={svgPoints([j1, j2, j3, tip])} />
      <circle className="tool" {...svgCircle(tip, 5)} />
      <circle className="goal halo" {...svgCircle(goal, 8)} />
      <circle className="goal" {...svgCircle(goal, 8)} />
      {ahead && (
        <g className="goal">
          <line {...ahead.line} />
          <polygon points={ahead.head} />
        </g>
      )}
      {[j1, j2, j3].map((joint, i) => (
        <g key={i} className="joint">
          <circle {...svgCircle(joint, 8.5)} />
          <text
            x={svgNum(joint[0])}
            y={svgNum(joint[1])}
            dy="0.36em"
            textAnchor="middle"
          >
            {i + 1}
          </text>
        </g>
      ))}

      <g className="labels">
        <text x={svgNum(at([0.67, 0])[0])} y={svgNum(at([0, 0])[1] + 4)}>
          x
        </text>
        <text x={svgNum(at([0, 0])[0] - 7)} y={svgNum(at([0, 0.4])[1])}>
          y
        </text>
        {SOLUTIONS.map(({ elbow, points }) => {
          const [x, y] = at(points[1])
          return (
            <text
              key={elbow}
              x={svgNum(x + 14)}
              y={svgNum(elbow === "lefty" ? y - 8 : y + 10)}
            >
              {elbow} 해
            </text>
          )
        })}
        <text
          x={svgNum(goal[0] + (labelLeft ? -8 : 18))}
          y={svgNum(goal[1] + (labelLeft ? -11 : 21))}
          textAnchor={labelLeft ? "end" : "start"}
        >
          목표 p
        </text>
        {labelled.map(({ tip, name }) => (
          <text key={name} {...besideTool(tip, name)} textAnchor="middle">
            {name}
          </text>
        ))}
      </g>
      <style jsx>{`
        .top-view {
          display: block;
          width: 100%;
          height: auto;
          max-width: 27rem;
          margin: 0 auto;
        }
        .grid line {
          stroke: var(--fr-border);
          stroke-width: 1px;
          opacity: 0.55;
        }
        .axis line {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .axis polygon {
          fill: var(--fr-muted);
        }
        .solution,
        .earlier,
        .arm {
          fill: none;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .solution {
          stroke: var(--fr-muted);
          stroke-width: 2px;
          stroke-dasharray: 2 5;
        }
        .earlier {
          stroke: var(--arm);
          stroke-width: 2.5px;
          opacity: 0.4;
        }
        .arm {
          stroke: var(--arm);
          stroke-width: 7px;
        }
        .tool {
          fill: var(--arm);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .joint circle {
          fill: var(--fr-gap);
          stroke: var(--arm);
          stroke-width: 2px;
        }
        .goal,
        .goal line {
          fill: none;
          stroke: var(--goal);
          stroke-width: 2.5px;
        }
        .goal polygon {
          fill: var(--goal);
          stroke: none;
        }
        .goal.halo {
          stroke: var(--fr-gap);
          stroke-width: 5px;
        }
        .distance {
          fill: var(--goal);
          fill-opacity: 0.08;
          stroke: var(--goal);
          stroke-width: 1.5px;
          stroke-dasharray: 6 4;
        }
        text {
          fill: currentColor;
          font-variant-numeric: tabular-nums;
        }
        .labels text {
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

/* ----------------------------------- Table ----------------------------------- */

/** One row for each iteration. The values of later rows stay hidden and keep their place. */
function IterationTable({
  run,
  index,
}: {
  run: readonly NewtonIterate[]
  index: number
}) {
  return (
    <table className="iterates">
      <thead>
        <tr>
          <th scope="col">i</th>
          <th scope="col">θ₁ (°)</th>
          <th scope="col">θ₂ (°)</th>
          <th scope="col">θ₃ (°)</th>
          <th scope="col">θ₄ (m)</th>
          <th scope="col">
            수평 거리
            <br />
            (mm)
          </th>
        </tr>
      </thead>
      <tbody>
        {run.map(({ joints, distance }, i) => (
          <tr
            key={i}
            className={i === index ? "now" : i > index ? "later" : undefined}
          >
            <th scope="row">{i}</th>
            {joints.slice(0, 3).map((angle, k) => (
              <td key={k}>{signed(angle / DEG, 2)}</td>
            ))}
            <td>{signed(joints[3], 2)}</td>
            <td className="distance">{millimetres(distance)}</td>
          </tr>
        ))}
      </tbody>
      <style jsx>{`
        .iterates {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
        }
        /* The class comes first to outrank the table styles of both sites. */
        .iterates thead,
        .iterates tr,
        .iterates th,
        .iterates td {
          border: 0;
          background: none;
        }
        .iterates th,
        .iterates td {
          padding: 0.15rem 0.2rem;
          text-align: right;
          white-space: nowrap;
        }
        .iterates thead th {
          border-bottom: 1px solid var(--fr-border);
          color: var(--fr-muted);
          font-size: 0.8rem;
          font-weight: 600;
          vertical-align: bottom;
        }
        .iterates .now {
          background: color-mix(in srgb, var(--fr-accent) 14%, transparent);
        }
        .iterates .now .distance {
          font-weight: 700;
        }
        .iterates .later th {
          opacity: 0.45;
          font-weight: 400;
        }
        .iterates .later td {
          visibility: hidden;
        }
      `}</style>
    </table>
  )
}

/* ----------------------------------- Widget ---------------------------------- */

export function NewtonIkSteps() {
  const id = useId()
  const [guess, setGuess] = useState<NewtonGuess>(NEWTON_GUESSES[0])
  const [index, setIndex] = useState(0)
  const run = RUNS.get(guess)!
  const last = run.length - 1
  const now = run[index]!
  const distance = millimetres(now.distance)
  const farther = index > 0 && now.distance > run[index - 1]!.distance
  const below = `${(NEWTON_STOP * 1000).toFixed(5)} mm보다 작습니다`
  // Always two lines, so that the table below stays in place from step to step.
  const [message, detail] =
    index === 0
      ? ["처음 추정입니다.", `수평 거리가 ${distance} mm 남았습니다.`]
      : index < last
        ? [
            `${index}번 고친 뒤 수평 거리는 ${distance} mm입니다.`,
            farther ? "앞보다 멀어졌습니다." : "앞보다 가까워졌습니다.",
          ]
        : [
            `${index}번 만에 ${reached(now)?.elbow} 해에 도착했습니다.`,
            `수평 거리는 ${below}.`,
          ]

  return (
    <RebuiltFigure
      label="Newton-Raphson 역기구학의 반복 계산"
      title="반복마다 바뀌는 팔의 자세와 남은 거리"
      source={{
        name: "Modern Robotics 6.2절 영상(Part 2)의 대본",
        href: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/6-2-numerical-inverse-kinematics-part-2-of-2/",
      }}
      note={
        <>
          대본에는 영상 속 팔의 길이와 joint 값이 없습니다. 여기서는 이 수업의
          팔과 apple의 목표점으로 계산했습니다. 처음 추정은 (0, θ₂, 0, 0)이고,
          남은 거리가 0.00001 mm보다 작아지면 멈춥니다.
        </>
      }
    >
      <div className="newton">
        <div className="drawing">
          <TopView
            run={run}
            index={index}
            label={`로봇 팔을 위에서 본 그림입니다. 반복 ${index}번 뒤 θ₁은 ${signed(now.joints[0] / DEG, 2)}도, θ₂는 ${signed(now.joints[1] / DEG, 2)}도, θ₃은 ${signed(now.joints[2] / DEG, 2)}도이고, End-effector에서 목표까지 수평 거리는 ${index === last ? below : `${distance} mm입니다`}.`}
          />
        </div>
        <div className="side">
          <div className="controls">
            <RadioChoices
              name={`${id}-guess`}
              label="처음 θ₂"
              value={String(guess)}
              options={NEWTON_GUESSES.map((g) => ({
                value: String(g),
                label: `${signed(g, 0)}°`,
              }))}
              onChange={(value) => {
                setGuess(Number(value) as NewtonGuess)
                setIndex(0)
              }}
            />
            <RangeField
              id={`${id}-index`}
              label="반복 횟수 i"
              value={index}
              min={0}
              max={last}
              step={1}
              display={`${index}번`}
              onChange={setIndex}
            />
          </div>
          <Verdict tone={index === last ? "stick" : "neutral"}>
            {message}
            <br />
            {detail}
          </Verdict>
          <IterationTable run={run} index={index} />
          <p className="rest">
            목표와 높이는 {`${fmt(Math.abs(now.height) * 1000, 1)}\u00a0mm`},
            방향은 {`${fmt(Math.abs(now.turn) / DEG, 2)}°`} 차이가 납니다.
          </p>
        </div>
        <p className="caption">
          굵은 선은 지금 팔, 옅은 선은 앞 반복의 팔입니다. 점선으로 그린 두 팔은
          코사인 법칙으로 구한 해입니다. 주황 원의 반지름은 목표에서{" "}
          <span className="term">End-effector까지의</span> 수평 거리입니다. 격자
          한 칸은 {"0.1\u00a0m"}입니다.
        </p>
      </div>
      <style jsx>{`
        .newton {
          --arm: #2563eb;
          --goal: #ea580c;
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas: "drawing" "side" "caption";
          gap: 0.75rem 1.25rem;
        }
        :global(.dark) .newton,
        :global([data-theme="dark"]) .newton {
          --arm: #3b82f6;
        }
        @container (min-width: 640px) {
          .newton {
            grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
            grid-template-areas: "drawing side" "caption side";
            grid-template-rows: auto 1fr;
          }
        }
        .drawing {
          grid-area: drawing;
          min-width: 0;
        }
        .side {
          grid-area: side;
          display: grid;
          align-content: start;
          gap: 0.6rem;
          min-width: 0;
          container-type: inline-size;
        }
        .caption {
          grid-area: caption;
          margin: 0;
          font-size: 0.85rem;
          line-height: 1.55;
        }
        .term {
          white-space: nowrap;
        }
        .rest {
          margin: 0;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </RebuiltFigure>
  )
}
