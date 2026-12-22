"use client"

/**
 * Lesson 3, depth from disparity. Section 40.3.1 of Foundations of Computer Vision derives
 * Eq. (40.1) from the similar triangles of its Figure 40.5. The book is published under
 * CC BY-NC-ND and its figure has no numbers, so this widget computes a picture of its own
 * from the lesson's camera and corner.
 *
 * It compares other triangles than the book does. The ray of camera 2 is moved to camera 1,
 * so the disparity itself is the base of the small triangle, and each ratio stays in one
 * unit: pixels to pixels, metres to metres. The math is stereo-triangles.ts, tested against
 * a linear triangulation in Octave.
 */

import { useId, useState } from "react"

import type { Vec2 } from "@workspace/kinematics"
import {
  STEREO_CAMERA,
  STEREO_LIMITS,
  STEREO_START,
  depthFromDisparity,
  stereoColumns,
  stereoPlan,
  type StereoColumns,
  type StereoPlan,
} from "@workspace/kinematics/stereo-triangles"

import { Facts, RangeField, Verdict, arrow, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

/** Two decimals at most, without trailing zeros and with a real minus sign. */
const num = (value: number) =>
  String(Number(fmt(value, 2))).replace("-", "\u2212")

/* --------------------------------- Top view --------------------------------- */

/** The enlarged image plane stands this many metres in front of the cameras. */
const PLANE = 1

/** The window in metres and the scale of each axis in SVG units per metre. */
const VIEW = { left: -0.8, right: 1.53, bottom: -0.48, top: 4.45 }
const SCALE = { x: 146, z: 82 }
const WIDTH = (VIEW.right - VIEW.left) * SCALE.x
const HEIGHT = (VIEW.top - VIEW.bottom) * SCALE.z
/** About 12 px on screen when the drawing is 326 px wide. */
const FONT = 12.5
/** The marks of the depth scale, metres. */
const DEPTHS = [0, 1, 2, 3, 4]

/** (x, z) in metres to SVG units, with z up the screen. */
const at = ([x, z]: Vec2): Vec2 => [
  (x - VIEW.left) * SCALE.x,
  (VIEW.top - z) * SCALE.z,
]

/** A dimension line with a head at each end. */
function Dimension({ from, to }: { from: Vec2; to: Vec2 }) {
  const middle: Vec2 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
  return (
    <g className="dimension">
      {[from, to].map((end, i) => {
        const shape = arrow(middle, end, 7)
        return (
          shape && (
            <g key={i}>
              <line {...shape.line} />
              <polygon points={shape.head} />
            </g>
          )
        )
      })}
      <style jsx>{`
        line {
          stroke: currentColor;
          stroke-width: 1.25px;
        }
        polygon {
          fill: currentColor;
        }
      `}</style>
    </g>
  )
}

/** The mark of camera 1 is a circle and that of camera 2 a square. */
function Mark({
  camera,
  center,
  size,
  hollow = false,
}: {
  camera: 1 | 2
  center: Vec2
  size: number
  hollow?: boolean
}) {
  const className = `mark c${camera}${hollow ? " hollow" : ""}`
  return (
    <>
      {camera === 1 ? (
        <circle className={className} {...svgCircle(center, size)} />
      ) : (
        <rect
          className={className}
          x={svgNum(center[0] - 0.9 * size)}
          y={svgNum(center[1] - 0.9 * size)}
          width={svgNum(1.8 * size)}
          height={svgNum(1.8 * size)}
        />
      )}
      <style jsx>{`
        .mark {
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .c1 {
          fill: var(--cam1);
        }
        .c2 {
          fill: var(--cam2);
        }
        .hollow {
          fill: var(--fr-gap);
          stroke: var(--cam2);
          stroke-width: 2px;
        }
      `}</style>
    </>
  )
}

function TopView({
  plan,
  baseline,
  depth,
  disparity,
  label,
}: {
  plan: StereoPlan
  baseline: number
  depth: number
  disparity: number
  label: string
}) {
  const { point } = plan
  const [c1, c2] = plan.cameras.map(at) as [Vec2, Vec2]
  const [h1, h2] = plan.hits.map(at) as [Vec2, Vec2]
  const copy = at(plan.copy)
  const x = at(point)
  const top = at([point[0], STEREO_LIMITS.depth.max])
  const scaleX = at([1.42, 0])[0]
  const planeY = h1[1]
  // The label of the disparity ends where the ray of camera 1 passes its upper edge.
  const labelTop = PLANE + 22 / SCALE.z
  const labelEnd = at([(point[0] * labelTop) / depth, 0])[0] - 5
  return (
    <svg
      className="top-view"
      viewBox={svgViewBox(0, 0, WIDTH, HEIGHT)}
      role="img"
      aria-label={label}
      fontSize={FONT}
    >
      <line className="hair" {...svgLine([scaleX, c2[1]], [scaleX, top[1]])} />
      {DEPTHS.map((z) => (
        <g key={z}>
          <line
            className="hair"
            {...svgLine([scaleX, at([0, z])[1]], [scaleX + 4, at([0, z])[1]])}
          />
          <text x={svgNum(scaleX + 7)} y={svgNum(at([0, z])[1])} dy="0.35em">
            {z}
          </text>
        </g>
      ))}
      <text x={svgNum(WIDTH - 1)} y={svgNum(top[1] - 23)} textAnchor="end">
        깊이 (m)
      </text>
      {/* The point moves straight ahead along this line. */}
      <line className="hair" {...svgLine(x, top)} />
      <polygon className="large" points={svgPoints([c1, c2, x])} />
      <polygon className="small" points={svgPoints([c1, h1, copy])} />

      <line className="hair" {...svgLine(c2, [scaleX, c2[1]])} />
      <line className="hair" {...svgLine(x, [scaleX, x[1]])} />
      <line className="hair" {...svgLine(c1, [c1[0], planeY])} />
      <line className="hair" {...svgLine(c2, [c2[0], planeY])} />
      <line
        className="plane"
        {...svgLine(at([-0.76, PLANE]), at([1.36, PLANE]))}
      />

      <line className="ray c1" {...svgLine(c1, x)} />
      <line className="ray c2" {...svgLine(c2, x)} />
      <line className="ray c2 moved" {...svgLine(c1, copy)} />
      <line className="baseline" {...svgLine(c1, c2)} />

      <line className="offset c1" {...svgLine([c1[0], planeY], h1)} />
      <line className="offset c2" {...svgLine([c2[0], planeY], h2)} />
      <line className="offset both" {...svgLine(copy, h1)} />

      <Mark camera={2} center={copy} size={4} hollow />
      <Mark camera={1} center={h1} size={4.5} />
      <Mark camera={2} center={h2} size={4.5} />
      <Mark camera={1} center={c1} size={6} />
      <Mark camera={2} center={c2} size={6} />
      <circle className="point" {...svgCircle(x, 5.5)} />

      <Dimension from={[c1[0], c1[1] + 17]} to={[c2[0], c2[1] + 17]} />
      <Dimension from={[scaleX, c2[1]]} to={[scaleX, x[1]]} />
      <Dimension from={[c2[0] + 9, c2[1]]} to={[c2[0] + 9, planeY]} />

      <text x={svgNum(x[0])} y={svgNum(x[1] - 11)} textAnchor="middle">
        X
      </text>
      <text x={svgNum(labelEnd)} y={svgNum(planeY - 9)} textAnchor="end">
        {num(disparity)} pixel
      </text>
      <text x={svgNum(c2[0] + 15)} y={svgNum((c2[1] + planeY) / 2)} dy="0.6em">
        f = {STEREO_CAMERA.fx} pixel
      </text>
      <text x={svgNum(scaleX - 6)} y={svgNum(x[1] - 6)} textAnchor="end">
        z = {num(depth)} m
      </text>
      <text x={svgNum(scaleX - 6)} y={svgNum(planeY + 15)} textAnchor="end">
        영상면
      </text>
      <text x={svgNum(c1[0] - 9)} y={svgNum(c1[1] + 14)} textAnchor="end">
        카메라 1
      </text>
      <text x={svgNum(c2[0] + 9)} y={svgNum(c2[1] + 14)}>
        카메라 2
      </text>
      <text
        x={svgNum((c1[0] + c2[0]) / 2)}
        y={svgNum(c1[1] + 33)}
        textAnchor="middle"
      >
        b = {num(baseline)} m
      </text>
      <style jsx>{`
        .top-view {
          display: block;
          width: 100%;
          height: auto;
          max-width: 26rem;
          margin: 0 auto;
        }
        .c1 {
          --tone: var(--cam1);
        }
        .c2 {
          --tone: var(--cam2);
        }
        .both {
          --tone: var(--tri);
        }
        .hair {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .plane {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .large {
          fill: var(--tri);
          fill-opacity: 0.14;
        }
        .small {
          fill: var(--tri);
          fill-opacity: 0.45;
        }
        .ray {
          stroke: var(--tone);
          stroke-width: 2px;
          stroke-linecap: round;
        }
        .moved {
          stroke-dasharray: 5 4;
        }
        .baseline {
          stroke: var(--fr-muted);
          stroke-width: 2px;
        }
        .offset {
          stroke: var(--tone);
          stroke-width: 4px;
        }
        .point {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        text {
          fill: currentColor;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

/* -------------------------------- Image rows -------------------------------- */

/** One pixel of the 640 pixel wide rows is half a unit. */
const ROW = { left: 10, unit: 0.5, height: 12, y: [18, 56] as const }
const ROWS_WIDTH = 2 * ROW.left + ROW.unit * STEREO_CAMERA.width
const rowX = (u: number) => ROW.left + ROW.unit * u

function ImageRows({ columns }: { columns: StereoColumns }) {
  const { u, disparity } = columns
  const center = rowX(STEREO_CAMERA.cx)
  const x = u.map(rowX) as Vec2
  const line = ROW.y[1] + ROW.height + 14
  const middle = (x[0] + x[1]) / 2
  return (
    <svg
      className="rows"
      viewBox={svgViewBox(0, 0, ROWS_WIDTH, line + 24)}
      role="img"
      aria-label={`두 image에서 점 X가 찍힌 가로 좌표입니다. u₁은 ${num(u[0])}, u₂는 ${num(u[1])}이고 차이는 ${num(disparity)} pixel입니다.`}
      fontSize={FONT}
    >
      {ROW.y.map((y, i) => {
        const camera = (i + 1) as 1 | 2
        const mid = y + ROW.height / 2
        return (
          <g key={camera} className={`c${camera}`}>
            <rect
              className="image"
              x={ROW.left}
              y={y}
              width={ROW.unit * STEREO_CAMERA.width}
              height={ROW.height}
            />
            <line
              className="center"
              {...svgLine([center, y], [center, y + ROW.height])}
            />
            <line
              className="offset"
              {...svgLine([center, mid], [x[i]!, mid])}
            />
          </g>
        )
      })}
      <line className="drop" {...svgLine([x[0], ROW.y[0] + 6], [x[0], line])} />
      <line className="drop" {...svgLine([x[1], ROW.y[1] + 6], [x[1], line])} />
      <line className="gap" {...svgLine([x[1], line], [x[0], line])} />
      {ROW.y.map((y, i) => (
        <Mark
          key={i}
          camera={(i + 1) as 1 | 2}
          center={[x[i]!, y + ROW.height / 2]}
          size={5}
        />
      ))}
      <text x={svgNum(x[0])} y={ROW.y[0] - 5} textAnchor="middle">
        u₁ = {num(u[0])}
      </text>
      <text
        x={svgNum(Math.max(68, x[1] + 6))}
        y={ROW.y[1] - 5}
        textAnchor="end"
      >
        u₂ = {num(u[1])}
      </text>
      <text x={rowX(STEREO_CAMERA.width)} y={ROW.y[0] - 5} textAnchor="end">
        image 1
      </text>
      <text x={rowX(STEREO_CAMERA.width)} y={ROW.y[1] - 5} textAnchor="end">
        image 2
      </text>
      <text x={center} y={ROW.y[1] + ROW.height + 14} textAnchor="middle">
        {STEREO_CAMERA.cx}
      </text>
      <text
        x={svgNum(Math.max(70, middle))}
        y={svgNum(line + 17)}
        textAnchor="middle"
      >
        u₁ − u₂ = {num(disparity)} pixel
      </text>
      <style jsx>{`
        .rows {
          display: block;
          width: 100%;
          height: auto;
          max-width: 26rem;
          margin: 0 auto;
        }
        .c1 {
          --tone: var(--cam1);
        }
        .c2 {
          --tone: var(--cam2);
        }
        .image {
          fill: var(--fr-body);
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .center {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .offset {
          stroke: var(--tone);
          stroke-width: 4px;
        }
        .drop {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .gap {
          stroke: var(--tri);
          stroke-width: 4px;
        }
        text {
          fill: currentColor;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Widget ---------------------------------- */

export function StereoTriangles() {
  const id = useId()
  const [baseline, setBaseline] = useState(STEREO_START.baseline)
  const [depth, setDepth] = useState(STEREO_START.depth)
  const columns = stereoColumns(baseline, depth)
  const { offset, u, disparity } = columns
  const plan = stereoPlan(baseline, depth, PLANE)
  const f = STEREO_CAMERA.fx

  return (
    <RebuiltFigure
      label="두 카메라의 disparity와 깊이를 잇는 닮은 삼각형"
      title="disparity와 깊이를 잇는 닮은 삼각형"
      source={{
        name: "Foundations of Computer Vision 40.3.1절의 그림 40.5와 식 (40.1)",
        href: "https://visionbook.mit.edu/3d_scene_understanding_stereo.html#fig-stereo",
      }}
      note={
        <>
          교재의 그림은 점 X가 꼭짓점인 두 삼각형을 비교하고 수치는 없습니다.
          여기서는 disparity가 밑변이 되도록 카메라 1에 작은 삼각형을
          그렸습니다. 값은 이 수업의 계산 예입니다. 영상면은 {STEREO_CAMERA.fx}{" "}
          pixel이 {PLANE} m가 되도록 확대했고, 세로는 가로보다 줄였습니다.
        </>
      }
    >
      <div className="stereo">
        <div className="scene">
          <TopView
            plan={plan}
            baseline={baseline}
            depth={depth}
            disparity={disparity}
            label={`두 카메라를 위에서 본 그림입니다. 카메라 사이의 거리는 ${num(baseline)} m, 점 X의 깊이는 ${num(depth)} m입니다. 점은 카메라 1의 영상면에서 가운데의 왼쪽 ${num(-offset[0])} pixel, 카메라 2의 영상면에서 왼쪽 ${num(-offset[1])} pixel에 찍힙니다. 두 값의 차이는 ${num(disparity)} pixel입니다.`}
          />
          <p className="caption">
            점선은 카메라 2의 광선을 카메라 1로 평행하게 옮긴 선입니다. 파란
            선과 주황 선의 길이는 영상의 가운데{" "}
            {`u\u00a0=\u00a0${STEREO_CAMERA.cx}`}
            에서 점까지의 거리입니다.
          </p>
        </div>
        <div className="side">
          <div className="controls">
            <RangeField
              id={`${id}-depth`}
              label="깊이 z"
              value={depth}
              {...STEREO_LIMITS.depth}
              display={`${num(depth)} m`}
              onChange={setDepth}
            />
            <RangeField
              id={`${id}-baseline`}
              label="baseline b"
              value={baseline}
              {...STEREO_LIMITS.baseline}
              display={`${num(baseline)} m`}
              onChange={setBaseline}
            />
          </div>
          <ImageRows columns={columns} />
          <Verdict tone="neutral">
            두 삼각형의 밑변과 높이의 비는 모두{" "}
            {`1\u00a0:\u00a0${num(depth / baseline)}`}입니다.
          </Verdict>
          <Facts
            items={[
              {
                term: "진한 삼각형의 (u₁ − u₂) : f",
                value: `${num(disparity)} pixel : ${f} pixel`,
              },
              {
                term: "옅은 삼각형의 b : z",
                value: `${num(baseline)} m : ${num(depth)} m`,
              },
              {
                term: "깊이 f b / (u₁ − u₂)",
                value: `${f} × ${num(baseline)} / ${num(disparity)} = ${num(depthFromDisparity(f, baseline, u[0] - u[1]))} m`,
              },
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .stereo {
          --cam1: #2563eb;
          --cam2: #ea580c;
          --tri: #0d9488;
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.75rem 1.25rem;
        }
        :global(.dark) .stereo,
        :global([data-theme="dark"]) .stereo {
          --cam1: #3b82f6;
        }
        @container (min-width: 640px) {
          .stereo {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: start;
          }
        }
        .scene,
        .side {
          min-width: 0;
        }
        .side {
          display: grid;
          gap: 0.75rem;
          container-type: inline-size;
        }
        .caption {
          margin: 0.5rem 0 0;
          font-size: 0.85rem;
          line-height: 1.55;
        }
      `}</style>
    </RebuiltFigure>
  )
}
