"use client"

/**
 * Lesson 3, where parallel edges meet in the image. Lecture 12 of Illinois CS 445 shows it
 * on a photo of a railway (slide 17) and derives it as K R d (slide 44). The slides may not
 * be copied, so this figure extends the edges of the cube from the lesson's first exercise.
 *
 * The view from above and the image share one camera. The line from the camera along the
 * edges crosses the image plane at the vanishing point, so turning the camera moves the
 * point and moving the camera does not. The math is vanishing-point.ts, tested against
 * Octave, which intersects the projected edges.
 */

import { useId, useState } from "react"

import { degToRad, type Vec2 } from "@workspace/kinematics"
import {
  DEPTH_EDGES,
  VANISHING_LIMITS,
  VANISHING_ROWS,
  VANISHING_SCENE,
  edgePixel,
  levelCamera,
  vanishingPoint,
  type LevelCamera,
} from "@workspace/kinematics/vanishing-point"

import { RangeField, Verdict, arrow, fmt, svgId } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

const { f, cx, cy, near, side } = VANISHING_SCENE
const FAR = near + side
/** The edge that the table follows. */
const UPPER_LEFT = DEPTH_EDGES[2]

const signed = (value: number, digits: number) =>
  fmt(value, digits).replace("-", "\u2212")
const pixelText = (p: Vec2) => `(${signed(p[0], 1)}, ${signed(p[1], 1)})`
/** "왼쪽 10" for a positive value, "오른쪽 10" for a negative one, and "0". */
const toSide = (value: number, digits: number) =>
  value === 0
    ? "0"
    : `${value > 0 ? "왼쪽" : "오른쪽"} ${fmt(Math.abs(value), digits)}`

/** SVG units: about one CSS pixel when a drawing is 326 px wide. */
const WIDTH = 326
const FONT = 12.5
const RING = 6

/* --------------------------------- Top view --------------------------------- */

const FLOOR = { height: 196, unit: 42, bottom: 14, top: 6 }
/** The enlarged image plane stands this many metres in front of the camera. */
const PLANE = 1.3

/** x_s up the screen and y_s to the left, as in the lesson's first exercise. */
const floor = (x: number, y: number): Vec2 => [
  WIDTH / 2 - FLOOR.unit * y,
  FLOOR.height - FLOOR.bottom - FLOOR.unit * x,
]

function TopView({
  pan,
  move,
  meet,
  label,
}: {
  pan: number
  move: number
  meet: Vec2
  label: string
}) {
  const a = degToRad(pan)
  /** The point of the image plane in column u. */
  const onPlane = (u: number): Vec2 => {
    const right = ((u - cx) / f) * PLANE
    return floor(
      PLANE * Math.cos(a) + right * Math.sin(a),
      move + PLANE * Math.sin(a) - right * Math.cos(a)
    )
  }
  const camera = floor(0, move)
  const left = onPlane(0)
  const right = onPlane(VANISHING_SCENE.width)
  const corner = floor(FAR, side / 2)
  return (
    <svg
      className="view"
      viewBox={svgViewBox(0, 0, WIDTH, FLOOR.height)}
      role="img"
      aria-label={label}
      fontSize={FONT}
    >
      <polygon className="sight" points={svgPoints([camera, left, right])} />
      <line className="axis" {...svgLine(camera, onPlane(cx))} />
      <rect
        className="cube"
        x={svgNum(corner[0])}
        y={svgNum(corner[1])}
        width={svgNum(FLOOR.unit * side)}
        height={svgNum(FLOOR.unit * side)}
      />
      {[side / 2, -side / 2].map((y) => {
        const end = floor(FAR, y)
        const shape = arrow(end, [end[0], FLOOR.top], 7)
        return (
          <g key={y}>
            {shape && (
              <>
                <line className="edge beyond" {...shape.line} />
                <polygon className="head" points={shape.head} />
              </>
            )}
            <line className="edge" {...svgLine(floor(near, y), end)} />
          </g>
        )
      })}
      <line className="along" {...svgLine(camera, [camera[0], FLOOR.top])} />
      <line className="plane" {...svgLine(left, right)} />
      <circle className="ring" {...svgCircle(onPlane(meet[0]), RING - 1)} />
      <circle className="camera" {...svgCircle(camera, 5)} />
      <text x={6} y={16}>
        위에서 본 모습
      </text>
      {/* On the side of the cube that the line from the camera leaves free. */}
      <text
        x={svgNum(corner[0] + (move > 0 ? FLOOR.unit * side + 7 : -7))}
        y={svgNum(corner[1] + 15)}
        textAnchor={move > 0 ? "start" : "end"}
      >
        정육면체
      </text>
      <text x={svgNum(camera[0] + 10)} y={svgNum(camera[1] + 5)}>
        카메라
      </text>
      <text x={svgNum(right[0] + 6)} y={svgNum(right[1] + 4)}>
        image plane
      </text>
      <style jsx>{`
        .view {
          display: block;
          width: 100%;
          height: auto;
          max-width: 26rem;
          margin: 0 auto;
        }
        .sight {
          fill: var(--fr-body);
        }
        .axis {
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 2 3;
        }
        .cube {
          fill: var(--fr-body);
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .edge {
          stroke: var(--vp-edge);
          stroke-width: 3px;
        }
        .beyond {
          stroke-width: 1.75px;
          stroke-dasharray: 5 4;
        }
        .head {
          fill: var(--vp-edge);
        }
        .along {
          stroke: var(--vp-point);
          stroke-width: 1.75px;
        }
        .plane {
          stroke: currentColor;
          stroke-width: 2px;
        }
        .ring {
          fill: var(--fr-gap);
          stroke: var(--vp-point);
          stroke-width: 2.5px;
        }
        .camera {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        text {
          fill: currentColor;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

/* ----------------------------------- Image ----------------------------------- */

/** One pixel of the image is half a unit. */
const FRAME = { margin: 3, unit: 0.5 }
const onImage = ([u, v]: Vec2): Vec2 => [
  FRAME.margin + FRAME.unit * u,
  FRAME.margin + FRAME.unit * v,
]

function ImageView({
  camera,
  meet,
  clipId,
  label,
}: {
  camera: LevelCamera
  meet: Vec2
  clipId: string
  label: string
}) {
  const width = FRAME.unit * VANISHING_SCENE.width
  const height = FRAME.unit * VANISHING_SCENE.height
  const corner = (i: number, x: number) =>
    onImage(edgePixel(camera, DEPTH_EDGES[i]!, x))
  /** Around a face: lower left, lower right, upper right, upper left. */
  const face = (x: number) => [0, 1, 3, 2].map((i) => corner(i, x))
  const point = onImage(meet)
  const center = onImage([cx, cy])
  // The label of v stands on the side that the vanishing point leaves free.
  const atLeft = meet[0] >= cx - 1e-6
  return (
    <svg
      className="view"
      viewBox={svgViewBox(
        0,
        0,
        width + 2 * FRAME.margin,
        height + 2 * FRAME.margin
      )}
      role="img"
      aria-label={label}
      fontSize={FONT}
    >
      <defs>
        <clipPath id={clipId}>
          <rect
            x={FRAME.margin}
            y={FRAME.margin}
            width={width}
            height={height}
          />
        </clipPath>
      </defs>
      <rect
        className="frame"
        x={FRAME.margin}
        y={FRAME.margin}
        width={width}
        height={height}
      />
      <g clipPath={`url(#${clipId})`}>
        <line
          className="hair"
          {...svgLine([center[0], 0], [center[0], height + 2 * FRAME.margin])}
        />
        <line
          className="hair"
          {...svgLine([0, center[1]], [width + 2 * FRAME.margin, center[1]])}
        />
        <polygon className="face back" points={svgPoints(face(FAR))} />
        <polygon className="face front" points={svgPoints(face(near))} />
        {DEPTH_EDGES.map((edge, i) => (
          <g key={`${edge.side}-${edge.level}`}>
            <line className="edge beyond" {...svgLine(corner(i, FAR), point)} />
            <line
              className="edge"
              {...svgLine(corner(i, near), corner(i, FAR))}
            />
          </g>
        ))}
        <circle className="ring" {...svgCircle(point, RING)} />
        {VANISHING_ROWS.map((x) => (
          <circle
            key={x}
            className="dot"
            {...svgCircle(onImage(edgePixel(camera, UPPER_LEFT, x)), 3.25)}
          />
        ))}
      </g>
      <text x={9} y={19}>
        카메라가 찍은 image
      </text>
      <text x={svgNum(center[0] + 5)} y={19}>
        u = {cx}
      </text>
      <text
        x={svgNum(atLeft ? FRAME.margin + 5 : FRAME.margin + width - 5)}
        y={svgNum(center[1] - 5)}
        textAnchor={atLeft ? "start" : "end"}
      >
        v = {cy}
      </text>
      <text x={svgNum(point[0])} y={svgNum(point[1] - 14)} textAnchor="middle">
        소실점 {pixelText(meet)}
      </text>
      <style jsx>{`
        .view {
          display: block;
          width: 100%;
          height: auto;
          max-width: 26rem;
          margin: 0 auto;
        }
        .frame {
          fill: var(--fr-gap);
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .hair {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .face {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .front {
          fill: var(--fr-body);
        }
        .edge {
          stroke: var(--vp-edge);
          stroke-width: 3px;
        }
        .beyond {
          stroke-width: 1.5px;
          stroke-dasharray: 5 4;
        }
        .ring {
          fill: var(--fr-gap);
          stroke: var(--vp-point);
          stroke-width: 2.5px;
        }
        .dot {
          fill: var(--vp-edge);
          stroke: var(--fr-gap);
          stroke-width: 1px;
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

/* ----------------------------------- Table ----------------------------------- */

function FarPoints({ camera, meet }: { camera: LevelCamera; meet: Vec2 }) {
  return (
    <table className="far">
      <caption>왼쪽 위 모서리를 따라 멀어지는 점</caption>
      <thead>
        <tr>
          <th scope="col">x</th>
          <th scope="col">(u, v)</th>
        </tr>
      </thead>
      <tbody>
        {VANISHING_ROWS.map((x) => (
          <tr key={x}>
            <th scope="row">
              <i className="mark dot" /> {x} m
            </th>
            <td>{pixelText(edgePixel(camera, UPPER_LEFT, x))}</td>
          </tr>
        ))}
        <tr className="limit">
          <th scope="row">
            <i className="mark ring" /> 끝없이 멀리
          </th>
          <td>{pixelText(meet)}</td>
        </tr>
      </tbody>
      <style jsx>{`
        .far {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
        }
        caption {
          caption-side: top;
          margin: 0;
          padding: 0 0.4rem 0.2rem;
          color: inherit;
          font-size: 0.85rem;
          text-align: left;
        }
        /* The class comes first to outrank the table styles of both sites. */
        .far thead,
        .far tr,
        .far th,
        .far td {
          border: 0;
          background: none;
        }
        .far th,
        .far td {
          padding: 0.2rem 0.4rem;
          text-align: right;
        }
        .far th:first-child {
          text-align: left;
        }
        .far tbody th {
          font-weight: 400;
        }
        .far thead th {
          border-bottom: 1px solid var(--fr-border);
          color: var(--fr-muted);
          font-size: 0.8rem;
          font-weight: 600;
        }
        .far .limit th,
        .far .limit td {
          border-top: 1px solid var(--fr-border);
          font-weight: 700;
        }
        .mark {
          display: inline-block;
          box-sizing: border-box;
          width: 0.7rem;
          height: 0.7rem;
          margin-right: 0.25rem;
          border-radius: 50%;
          vertical-align: -0.05rem;
        }
        .dot {
          border: 0.12rem solid transparent;
          background: var(--vp-edge) padding-box;
        }
        .ring {
          border: 0.15rem solid var(--vp-point);
        }
      `}</style>
    </table>
  )
}

/* ----------------------------------- Widget ---------------------------------- */

export function VanishingPoint() {
  const id = useId()
  const [pan, setPan] = useState(0)
  const [move, setMove] = useState(0)
  const camera = levelCamera(degToRad(pan), move)
  // The camera turns by at most 20 degrees, so the edges are never parallel to its plane.
  const meet = vanishingPoint(camera, [1, 0, 0])!
  const angle = pan < 0 ? `(\u2212${-pan}°)` : ` ${pan}°`
  const turned = toSide(pan, 0)
  const moved = toSide(move, 1)

  return (
    <RebuiltFigure
      label="평행한 모서리의 연장선과 소실점"
      title="평행한 모서리는 image의 어디에서 만날까요?"
      source={{
        name: "Illinois CS 445 12강 17쪽과 44쪽",
        href: "https://courses.grainger.illinois.edu/cs445/sp2025/lectures/Lecture%2012%20-%20Pinhole%20Camera%20Model%20-%20Online.pdf#page=44",
      }}
      note={
        <>
          17쪽은 철로 사진으로 보여 주고, 여기서는 실습 1의 카메라와 정육면체로
          계산했습니다. 위쪽 그림의 image plane은 보기 쉽게 카메라 앞 {PLANE}{" "}
          m에 그렸습니다.
        </>
      }
    >
      <div className="vanish">
        <div className="drawing">
          <TopView
            pan={pan}
            move={move}
            meet={meet}
            label={`바닥을 위에서 본 모습입니다. 카메라를 돌린 각도는 ${turned}°, 옮긴 거리는 ${moved} m입니다. 정육면체의 두 모서리와 연장선은 끝까지 평행합니다.`}
          />
          <ImageView
            camera={camera}
            meet={meet}
            clipId={svgId(id, "image")}
            label={`카메라가 찍은 image입니다. 정육면체의 평행한 네 모서리를 연장하면 소실점 ${pixelText(meet)}에서 만납니다.`}
          />
        </div>
        <div className="side">
          <div className="controls">
            <RangeField
              id={`${id}-pan`}
              label="좌우로 돌리기 (°)"
              value={pan}
              {...VANISHING_LIMITS.pan}
              display={turned}
              onChange={setPan}
            />
            <RangeField
              id={`${id}-move`}
              label="좌우로 옮기기 (m)"
              value={move}
              {...VANISHING_LIMITS.move}
              display={moved}
              onChange={setMove}
            />
          </div>
          <Verdict tone="neutral">
            소실점의 u = {cx} + {f} × tan{angle} = {signed(meet[0], 1)}
            <br />
            소실점의 v = {signed(meet[1], 1)}
          </Verdict>
          <FarPoints camera={camera} meet={meet} />
        </div>
        <p className="caption">
          주황색 선은 카메라에서 모서리와 평행하게 그은 선입니다. 이 선이 image
          plane을 지나는 자리가 소실점입니다. 카메라 앞의 가는 점선은 optical
          axis이고, 주황색 선과 이루는 각이 카메라를 돌린 각도입니다.
        </p>
      </div>
      <style jsx>{`
        .vanish {
          --vp-edge: #2563eb;
          --vp-point: #ea580c;
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas: "drawing" "side" "caption";
          gap: 0.75rem 1.25rem;
        }
        :global(.dark) .vanish,
        :global([data-theme="dark"]) .vanish {
          --vp-edge: #3b82f6;
        }
        @container (min-width: 640px) {
          .vanish {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            grid-template-areas: "drawing side" "drawing caption";
            grid-template-rows: auto 1fr;
          }
        }
        .drawing {
          grid-area: drawing;
          display: grid;
          align-content: start;
          gap: 0.5rem;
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
      `}</style>
    </RebuiltFigure>
  )
}
