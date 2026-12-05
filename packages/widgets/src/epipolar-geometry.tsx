"use client"

import { useId, useRef, useState, type PointerEvent } from "react"

import {
  backProject,
  clipLineToRect,
  degToRad,
  dehomogenize,
  epipolarLine,
  epipolarLineInFirst,
  epipolarResidual,
  epipoles,
  essentialMatrix,
  floorCameraPose,
  fundamentalMatrix,
  intrinsicInverse,
  mul4,
  pointLineDistance,
  transformPoint,
  transInv,
  type Vec2,
  type Vec3,
} from "@workspace/kinematics"

import { fmt, fmtVec, SliderRow } from "./exp-shared"
import expStyles from "./exp-widgets.module.css"
import {
  CAMERA_HEIGHT,
  fmtEntry,
  fmtPair,
  fmtResidual,
  IMAGE_FONT,
  IMAGE_H,
  IMAGE_W,
  ImageFrame,
  inImage,
  lessonK,
  MatrixBox,
  pixelOf,
  polygonAttr,
  svgId,
  svgPoint,
  top,
} from "./vision-shared"
import styles from "./vision-widgets.module.css"

const F_PIXELS = 500

/** The lesson's stereo pair: camera 2 is 0.5 m to the right, the point is 2 m away. */
const EXAMPLE = {
  baseline: 0.5,
  forward: 0,
  panDeg: 0,
  u1: 257.5,
  v1: 315,
  depth: 2,
}

const TOP_VIEWBOX = "-3.5 -6.5 7 7"
const TOP_FONT = 0.24
const MAX_DEPTH = 12

/** Depths for the trace of x2: from close to the camera to MAX_DEPTH. */
const TRACE_DEPTHS = Array.from(
  { length: 80 },
  (_, i) => 0.2 * (MAX_DEPTH / 0.2) ** (i / 79)
)

function lineLabel(l: Vec3): string {
  return `(${l.map((x) => fmtEntry(x, 4)).join(", ")})`
}

export function EpipolarGeometry() {
  const id = useId()
  const clip1 = svgId(id, "image1")
  const clip2 = svgId(id, "image2")
  const [baseline, setBaseline] = useState(EXAMPLE.baseline)
  const [forward, setForward] = useState(EXAMPLE.forward)
  const [panDeg, setPanDeg] = useState(EXAMPLE.panDeg)
  const [u1, setU1] = useState(EXAMPLE.u1)
  const [v1, setV1] = useState(EXAMPLE.v1)
  const [depth, setDepth] = useState(EXAMPLE.depth)
  const dragging = useRef(false)

  const k = lessonK(F_PIXELS)
  const kInv = intrinsicInverse(k)
  const tsc1 = floorCameraPose([0, 0, CAMERA_HEIGHT], 0, 0)
  const tsc2 = floorCameraPose(
    [forward, -baseline, CAMERA_HEIGHT],
    degToRad(panDeg),
    0
  )
  const t21 = transInv(mul4(transInv(tsc1), tsc2))
  const e = essentialMatrix(t21)
  const f = fundamentalMatrix(k, k, e)
  const x1: Vec2 = [u1, v1]
  const l2 = epipolarLine(f, x1)
  const lineVisible2 =
    Math.hypot(l2[0], l2[1]) > 1e-15
      ? clipLineToRect(l2, IMAGE_W, IMAGE_H)
      : null

  const xc1 = backProject(kInv, x1, depth)
  const xs = transformPoint(tsc1, xc1)
  const xc2 = transformPoint(t21, xc1)
  const x2 = xc2[2] > 0.05 ? pixelOf(k, xc2) : null
  const residual = x2 ? epipolarResidual(f, x1, x2) : null
  const distance = x2 && lineVisible2 ? pointLineDistance(l2, x2) : null
  const l1 = x2 ? epipolarLineInFirst(f, x2) : null
  const lineVisible1 =
    l1 && Math.hypot(l1[0], l1[1]) > 1e-15
      ? clipLineToRect(l1, IMAGE_W, IMAGE_H)
      : null
  const ep = epipoles(k, k, t21)
  const e1 = dehomogenize(ep.e1)
  const e2 = dehomogenize(ep.e2)
  const rectified = forward === 0 && panDeg === 0
  const disparity = x2 ? u1 - x2[0] : null

  // Where the point could be: every depth along the ray of x1, seen by camera 2.
  const trace = TRACE_DEPTHS.flatMap((d) => {
    const q = transformPoint(t21, backProject(kInv, x1, d))
    return q[2] > 0.05 ? [pixelOf(k, q)] : []
  })

  // Top view of both cameras, the ray of x1 and the point.
  const cam1 = top(0, 0)
  const cam2 = top(forward, -baseline)
  const ray1End = transformPoint(tsc1, backProject(kInv, x1, MAX_DEPTH))
  const ray1Tip = top(ray1End[0], ray1End[1])
  const pointTop = top(xs[0], xs[1])
  const axis1 = top(0.9, 0)
  const pan = degToRad(panDeg)
  const axis2 = top(
    forward + 0.9 * Math.cos(pan),
    -baseline + 0.9 * Math.sin(pan)
  )

  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const q = svgPoint(event.currentTarget, event.clientX, event.clientY)
    if (!q) return
    setU1(Math.round(Math.min(IMAGE_W, Math.max(0, q[0])) * 2) / 2)
    setV1(Math.round(Math.min(IMAGE_H, Math.max(0, q[1])) * 2) / 2)
  }

  const reset = () => {
    setBaseline(EXAMPLE.baseline)
    setForward(EXAMPLE.forward)
    setPanDeg(EXAMPLE.panDeg)
    setU1(EXAMPLE.u1)
    setV1(EXAMPLE.v1)
    setDepth(EXAMPLE.depth)
  }

  return (
    <figure
      className={`${expStyles.root} ${styles.root}`}
      aria-label="두 카메라의 epipolar geometry 실습"
    >
      <div className={expStyles.layout}>
        <div className={styles.views}>
          <figure className={styles.view}>
            <svg
              className={styles.topView}
              viewBox={TOP_VIEWBOX}
              role="img"
              aria-label={`바닥을 위에서 본 모습. 카메라 1은 원점에, 카메라 2는 (${fmt(forward, 2)}, ${fmt(-baseline, 2)})에 있습니다.`}
            >
              {Array.from({ length: 7 }, (_, i) => i).map((x) => {
                const a = top(x, -3.5)
                const b = top(x, 3.5)
                return (
                  <line
                    key={`x${x}`}
                    className={styles.grid}
                    x1={a[0]}
                    y1={a[1]}
                    x2={b[0]}
                    y2={b[1]}
                  />
                )
              })}
              {[-3, -2, -1, 0, 1, 2, 3].map((y) => {
                const a = top(-0.5, y)
                const b = top(6.5, y)
                return (
                  <line
                    key={`y${y}`}
                    className={styles.grid}
                    x1={a[0]}
                    y1={a[1]}
                    x2={b[0]}
                    y2={b[1]}
                  />
                )
              })}
              <line
                className={styles.ray1}
                x1={cam1[0]}
                y1={cam1[1]}
                x2={ray1Tip[0]}
                y2={ray1Tip[1]}
              />
              <line
                className={styles.ray2}
                x1={cam2[0]}
                y1={cam2[1]}
                x2={pointTop[0]}
                y2={pointTop[1]}
              />
              <line
                className={styles.baseline}
                x1={cam1[0]}
                y1={cam1[1]}
                x2={cam2[0]}
                y2={cam2[1]}
              />
              <circle
                className={styles.point}
                cx={pointTop[0]}
                cy={pointTop[1]}
                r={0.1}
              />
              <line
                className={styles.axisCam1}
                x1={cam1[0]}
                y1={cam1[1]}
                x2={axis1[0]}
                y2={axis1[1]}
              />
              <line
                className={styles.axisCam2}
                x1={cam2[0]}
                y1={cam2[1]}
                x2={axis2[0]}
                y2={axis2[1]}
              />
              <circle
                className={styles.cam1}
                cx={cam1[0]}
                cy={cam1[1]}
                r={0.12}
              />
              <circle
                className={styles.cam2}
                cx={cam2[0]}
                cy={cam2[1]}
                r={0.12}
              />
              <text
                className={styles.label}
                x={cam1[0] - 0.2}
                y={cam1[1] + 0.4}
                fontSize={TOP_FONT}
                textAnchor="end"
              >
                카메라 1
              </text>
              <text
                className={styles.label}
                x={cam2[0] + 0.2}
                y={cam2[1] + 0.4}
                fontSize={TOP_FONT}
              >
                카메라 2
              </text>
              <text
                className={styles.label}
                x={pointTop[0] + 0.18}
                y={pointTop[1] - 0.12}
                fontSize={TOP_FONT}
              >
                X
              </text>
            </svg>
            <figcaption>
              위에서 본 바닥. 파란 선은 x₁을 지나는 카메라 1의 ray입니다.
            </figcaption>
          </figure>

          <figure className={styles.view}>
            <svg
              className={`${styles.image} ${styles.draggable}`}
              viewBox={`-4 -4 ${IMAGE_W + 8} ${IMAGE_H + 8}`}
              role="img"
              aria-label={`카메라 1의 image. x₁은 ${fmtPair(x1)}입니다. 끌어서 옮길 수 있습니다.`}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId)
                dragging.current = true
                pick(event)
              }}
              onPointerMove={(event) => {
                if (dragging.current) pick(event)
              }}
              onPointerUp={() => {
                dragging.current = false
              }}
              onPointerCancel={() => {
                dragging.current = false
              }}
            >
              <ImageFrame clipId={clip1}>
                {lineVisible1 && (
                  <line
                    className={styles.epiLine}
                    x1={lineVisible1[0][0]}
                    y1={lineVisible1[0][1]}
                    x2={lineVisible1[1][0]}
                    y2={lineVisible1[1][1]}
                  />
                )}
                {inImage(e1) && e1 && (
                  <circle
                    className={styles.epipole}
                    cx={e1[0]}
                    cy={e1[1]}
                    r={11}
                  />
                )}
                <circle className={styles.point} cx={u1} cy={v1} r={8} />
                <text
                  className={styles.label}
                  x={u1 + (u1 > IMAGE_W - 200 ? -14 : 14)}
                  y={v1 + (v1 < 40 ? 30 : -14)}
                  fontSize={IMAGE_FONT}
                  textAnchor={u1 > IMAGE_W - 200 ? "end" : "start"}
                >
                  x₁ {fmtPair(x1)}
                </text>
              </ImageFrame>
            </svg>
            <figcaption>카메라 1의 image. 점 x₁을 끌어서 옮깁니다.</figcaption>
          </figure>

          <figure className={styles.view}>
            <svg
              className={styles.image}
              viewBox={`-4 -4 ${IMAGE_W + 8} ${IMAGE_H + 8}`}
              role="img"
              aria-label={`카메라 2의 image. epipolar line ${lineVisible2 ? "이 보입니다" : "이 image 밖에 있습니다"}. x₂는 ${x2 ? fmtPair(x2) : "카메라 뒤"}입니다.`}
            >
              <ImageFrame clipId={clip2}>
                {lineVisible2 && (
                  <line
                    className={styles.epiLine}
                    x1={lineVisible2[0][0]}
                    y1={lineVisible2[0][1]}
                    x2={lineVisible2[1][0]}
                    y2={lineVisible2[1][1]}
                  />
                )}
                {trace.length > 1 && (
                  <polyline
                    className={styles.epiTrace}
                    points={polygonAttr(trace)}
                  />
                )}
                {inImage(e2) && e2 && (
                  <circle
                    className={styles.epipole}
                    cx={e2[0]}
                    cy={e2[1]}
                    r={11}
                  />
                )}
                {x2 && inImage(x2, 40) && (
                  <>
                    <circle
                      className={styles.point}
                      cx={x2[0]}
                      cy={x2[1]}
                      r={8}
                    />
                    <text
                      className={styles.label}
                      x={x2[0] + (x2[0] > IMAGE_W - 200 ? -14 : 14)}
                      y={x2[1] + (x2[1] < 40 ? 30 : -14)}
                      fontSize={IMAGE_FONT}
                      textAnchor={x2[0] > IMAGE_W - 200 ? "end" : "start"}
                    >
                      x₂ {fmtPair(x2)}
                    </text>
                  </>
                )}
              </ImageFrame>
            </svg>
            <figcaption>
              카메라 2의 image. 보라색 선이 epipolar line l₂ = F x₁이고, 옅은
              빨간 띠는 깊이를 바꿀 때 x₂가 지나는 자리입니다.
            </figcaption>
          </figure>
        </div>

        <div className={expStyles.panel}>
          <fieldset className={expStyles.controls}>
            <legend>점 X</legend>
            <SliderRow
              id={`${id}-u1`}
              label="x₁의 u (pixel)"
              value={u1}
              min={0}
              max={IMAGE_W}
              step={0.5}
              onChange={setU1}
            />
            <SliderRow
              id={`${id}-v1`}
              label="x₁의 v (pixel)"
              value={v1}
              min={0}
              max={IMAGE_H}
              step={0.5}
              onChange={setV1}
            />
            <SliderRow
              id={`${id}-depth`}
              label="깊이 z₁ (m)"
              value={depth}
              min={0.5}
              max={MAX_DEPTH}
              step={0.1}
              onChange={setDepth}
            />
          </fieldset>
          <fieldset className={expStyles.controls}>
            <legend>카메라 2</legend>
            <SliderRow
              id={`${id}-b`}
              label="오른쪽으로 b (m)"
              value={baseline}
              min={0.1}
              max={1.5}
              step={0.05}
              onChange={setBaseline}
            />
            <SliderRow
              id={`${id}-fwd`}
              label="앞으로 (m)"
              value={forward}
              min={-1}
              max={2}
              step={0.1}
              onChange={setForward}
            />
            <SliderRow
              id={`${id}-pan`}
              label="좌우로 돌리기 (°)"
              value={panDeg}
              min={-30}
              max={30}
              step={1}
              onChange={setPanDeg}
            />
            <div className={expStyles.buttons}>
              <button type="button" onClick={reset}>
                수업 예제로 되돌리기
              </button>
            </div>
          </fieldset>

          <table className={expStyles.readout}>
            <caption>대응하는 두 점과 epipolar 조건</caption>
            <tbody>
              <tr>
                <th scope="row">
                  X<sub>c₁</sub> (카메라 1 좌표계)
                </th>
                <td>{fmtVec(xc1, 3)}</td>
              </tr>
              <tr>
                <th scope="row">
                  X<sub>c₂</sub> = R X<sub>c₁</sub> + p
                </th>
                <td>{fmtVec(xc2, 3)}</td>
              </tr>
              <tr>
                <th scope="row">x₂ (pixel)</th>
                <td>
                  {x2 ? fmtPair(x2) : "카메라 2 뒤"}
                  {x2 && !inImage(x2) ? " (image 밖)" : ""}
                </td>
              </tr>
              <tr>
                <th scope="row">l₂ = F x₁</th>
                <td>{lineLabel(l2)}</td>
              </tr>
              <tr>
                <th scope="row">x₂ᵀ F x₁</th>
                <td>{residual === null ? "없음" : fmtResidual(residual)}</td>
              </tr>
              <tr>
                <th scope="row">x₂에서 l₂까지</th>
                <td>
                  {distance === null
                    ? "없음"
                    : `${fmtResidual(distance)} pixel`}
                </td>
              </tr>
              <tr>
                <th scope="row">epipole e₁, e₂</th>
                <td>
                  {e1 ? fmtPair(e1) : "무한히 먼 점"},{" "}
                  {e2 ? fmtPair(e2) : "무한히 먼 점"}
                </td>
              </tr>
              {rectified && disparity !== null && (
                <tr>
                  <th scope="row">u₁ − u₂, f b / (u₁ − u₂)</th>
                  <td>
                    {fmt(disparity, 2)} pixel,{" "}
                    {fmt((F_PIXELS * baseline) / disparity, 3)} m
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <div className={expStyles.matrices}>
            <MatrixBox
              name="E = [p]R ="
              m={e}
              label="essential matrix E"
              format={(x) => fmtEntry(x, 4)}
            />
            <MatrixBox
              name="F ="
              m={f}
              label="fundamental matrix F"
              format={(x) => fmtEntry(x, 6)}
            />
          </div>
        </div>
      </div>
    </figure>
  )
}
