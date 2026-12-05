"use client"

import { useId, useState } from "react"

import {
  cameraMatrix,
  degToRad,
  floorCameraPose,
  intrinsicInverse,
  projectPoint,
  transformPoint,
  transInv,
  type Vec3,
} from "@workspace/kinematics"

import { fmt, fmtVec, SliderRow } from "./exp-shared"
import expStyles from "./exp-widgets.module.css"
import {
  CAMERA_HEIGHT,
  clipNear,
  CX,
  CY,
  floorFootprint,
  fmtInt,
  fmtPair,
  IMAGE_FONT,
  IMAGE_H,
  IMAGE_W,
  ImageFrame,
  inImage,
  lessonK,
  MatrixBox,
  pixelOf,
  polygonAttr,
  rayDirection,
  svgId,
  top,
} from "./vision-shared"
import styles from "./vision-widgets.module.css"

/** Edge length of the cube in metres. */
const SIDE = 0.5

/** Corner index bits: 1 = far face, 2 = right side (seen from the camera), 4 = top. */
const CORNER_NAMES = [
  "가까운 쪽, 왼쪽, 아래",
  "먼 쪽, 왼쪽, 아래",
  "가까운 쪽, 오른쪽, 아래",
  "먼 쪽, 오른쪽, 아래",
  "가까운 쪽, 왼쪽, 위",
  "먼 쪽, 왼쪽, 위",
  "가까운 쪽, 오른쪽, 위",
  "먼 쪽, 오른쪽, 위",
] as const

/** The lesson's worked example: corner (2, 0.25, 0.5) seen with f = 500. */
const EXAMPLE = {
  f: 500,
  panDeg: 0,
  tiltDeg: 0,
  nearX: 2,
  centerY: 0,
  corner: 4,
}

function cubeCorners(nearX: number, centerY: number): Vec3[] {
  return CORNER_NAMES.map((_, i) => [
    nearX + (i & 1 ? SIDE : 0),
    centerY + (i & 2 ? -SIDE / 2 : SIDE / 2),
    i & 4 ? SIDE : 0,
  ])
}

/** Pairs of corners that differ in one bit. */
const EDGES: [number, number][] = []
for (let i = 0; i < 8; i++) {
  for (const bit of [1, 2, 4]) if (!(i & bit)) EDGES.push([i, i | bit])
}

/** Top view window in metres: x_s from -0.5 to 6.5 and y_s from -3.5 to 3.5. */
const TOP_VIEWBOX = "-3.5 -6.5 7 7"
const TOP_FONT = 0.24
const R_MAX = 9

export function PinholeCamera() {
  const id = useId()
  const clipId = svgId(id, "image")
  const [f, setF] = useState(EXAMPLE.f)
  const [panDeg, setPanDeg] = useState(EXAMPLE.panDeg)
  const [tiltDeg, setTiltDeg] = useState(EXAMPLE.tiltDeg)
  const [nearX, setNearX] = useState(EXAMPLE.nearX)
  const [centerY, setCenterY] = useState(EXAMPLE.centerY)
  const [corner, setCorner] = useState(EXAMPLE.corner)

  const k = lessonK(f)
  const kInv = intrinsicInverse(k)
  const tsc = floorCameraPose(
    [0, 0, CAMERA_HEIGHT],
    degToRad(panDeg),
    degToRad(tiltDeg)
  )
  const tcs = transInv(tsc)
  const pm = cameraMatrix(k, tsc)
  const corners = cubeCorners(nearX, centerY)
  const cornersC = corners.map((x) => transformPoint(tcs, x))
  const selected = projectPoint(k, tsc, corners[corner]!)
  const selectedPixel = selected.inFront ? selected.pixel : null
  const visible = selected.inFront && inImage(selectedPixel)

  const edges = EDGES.flatMap(([a, b]) => {
    const seg = clipNear(cornersC[a]!, cornersC[b]!)
    if (!seg) return []
    return [
      { key: `${a}-${b}`, from: pixelOf(k, seg[0]), to: pixelOf(k, seg[1]) },
    ]
  })

  const footprint = floorFootprint(k, tsc, R_MAX)
  // Rays through the left and right ends of the principal row, drawn to R_MAX.
  const edgeRays = ([0, IMAGE_W] as const).map((u) => {
    const d = rayDirection(kInv, tsc, [u, CY])
    const h = Math.hypot(d[0], d[1])
    return top((d[0] / h) * R_MAX, (d[1] / h) * R_MAX)
  })
  const axisTip = top(
    Math.cos(degToRad(panDeg)) * 0.9,
    Math.sin(degToRad(panDeg)) * 0.9
  )
  const camera = top(0, 0)
  const cornerTop = top(corners[corner]![0], corners[corner]![1])
  const floorSquare = [0, 1, 3, 2].map((i) =>
    top(corners[i]![0], corners[i]![1])
  )

  const reset = () => {
    setF(EXAMPLE.f)
    setPanDeg(EXAMPLE.panDeg)
    setTiltDeg(EXAMPLE.tiltDeg)
    setNearX(EXAMPLE.nearX)
    setCenterY(EXAMPLE.centerY)
    setCorner(EXAMPLE.corner)
  }

  const xc = selected.xc
  const xn = selected.normalized

  return (
    <figure
      className={`${expStyles.root} ${styles.root}`}
      aria-label="pinhole camera 투영 실습"
    >
      <div className={expStyles.layout}>
        <div className={styles.views}>
          <figure className={styles.view}>
            <svg
              className={styles.topView}
              viewBox={TOP_VIEWBOX}
              role="img"
              aria-label={`바닥을 위에서 본 모습. 카메라는 원점에서 높이 ${CAMERA_HEIGHT} m에 있고, 정육면체의 가까운 면은 x = ${fmt(nearX, 2)} m에 있습니다.`}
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
              <polygon
                className={styles.floor}
                points={polygonAttr(footprint.map((q) => top(q[0], q[1])))}
              />
              {edgeRays.map((q, i) => (
                <line
                  key={i}
                  className={styles.edgeRay}
                  x1={camera[0]}
                  y1={camera[1]}
                  x2={q[0]}
                  y2={q[1]}
                />
              ))}
              <polygon
                className={styles.cubeFloor}
                points={polygonAttr(floorSquare)}
              />
              <line
                className={styles.ray1}
                x1={camera[0]}
                y1={camera[1]}
                x2={cornerTop[0]}
                y2={cornerTop[1]}
              />
              <circle
                className={styles.point}
                cx={cornerTop[0]}
                cy={cornerTop[1]}
                r={0.09}
              />
              <line
                className={styles.axisCam1}
                x1={camera[0]}
                y1={camera[1]}
                x2={axisTip[0]}
                y2={axisTip[1]}
              />
              <circle
                className={styles.cam1}
                cx={camera[0]}
                cy={camera[1]}
                r={0.12}
              />
              <text
                className={styles.label}
                x={camera[0] + 0.2}
                y={camera[1] + 0.35}
                fontSize={TOP_FONT}
              >
                카메라
              </text>
              <text
                className={styles.labelMuted}
                x={top(6.2, 3.3)[0]}
                y={top(6.2, 3.3)[1]}
                fontSize={TOP_FONT}
              >
                x_s ↑, y_s ←
              </text>
            </svg>
            <figcaption>
              위에서 본 바닥. 파란 영역이 image에 담기는 바닥입니다.
            </figcaption>
          </figure>
          <figure className={styles.view}>
            <svg
              className={styles.image}
              viewBox={`-4 -4 ${IMAGE_W + 8} ${IMAGE_H + 8}`}
              role="img"
              aria-label={`카메라가 찍은 image. 고른 꼭짓점은 ${visible ? `pixel ${fmtPair(selectedPixel)}에 있습니다` : "image 밖에 있습니다"}.`}
            >
              <ImageFrame clipId={clipId}>
                {edges.map((e) => (
                  <line
                    key={e.key}
                    className={styles.edge}
                    x1={e.from[0]}
                    y1={e.from[1]}
                    x2={e.to[0]}
                    y2={e.to[1]}
                  />
                ))}
                {visible && selectedPixel && (
                  <>
                    <circle
                      className={styles.point}
                      cx={selectedPixel[0]}
                      cy={selectedPixel[1]}
                      r={7}
                    />
                    <text
                      className={styles.label}
                      x={
                        selectedPixel[0] +
                        (selectedPixel[0] > IMAGE_W - 200 ? -12 : 12)
                      }
                      y={selectedPixel[1] + (selectedPixel[1] < 40 ? 30 : -12)}
                      fontSize={IMAGE_FONT}
                      textAnchor={
                        selectedPixel[0] > IMAGE_W - 200 ? "end" : "start"
                      }
                    >
                      {fmtPair(selectedPixel)}
                    </text>
                  </>
                )}
              </ImageFrame>
            </svg>
            <figcaption>
              image (640 × 480 pixel). 십자는 principal point ({CX}, {CY}
              )입니다.
            </figcaption>
          </figure>
        </div>

        <div className={expStyles.panel}>
          <fieldset className={expStyles.controls}>
            <legend>카메라</legend>
            <SliderRow
              id={`${id}-f`}
              label="focal length f (pixel)"
              value={f}
              min={200}
              max={1200}
              step={10}
              onChange={setF}
            />
            <SliderRow
              id={`${id}-pan`}
              label="좌우로 돌리기 (°)"
              value={panDeg}
              min={-40}
              max={40}
              step={1}
              onChange={setPanDeg}
            />
            <SliderRow
              id={`${id}-tilt`}
              label="아래로 숙이기 (°)"
              value={tiltDeg}
              min={-20}
              max={40}
              step={1}
              onChange={setTiltDeg}
            />
          </fieldset>
          <fieldset className={expStyles.controls}>
            <legend>정육면체 (한 변 {SIDE} m)</legend>
            <SliderRow
              id={`${id}-x`}
              label="가까운 면까지 x (m)"
              value={nearX}
              min={-2}
              max={6}
              step={0.1}
              onChange={setNearX}
            />
            <SliderRow
              id={`${id}-y`}
              label="가운데의 y (m)"
              value={centerY}
              min={-2}
              max={2}
              step={0.05}
              onChange={setCenterY}
            />
            <div className={expStyles.control}>
              <label htmlFor={`${id}-corner`}>고른 꼭짓점</label>
              <select
                id={`${id}-corner`}
                className={styles.select}
                value={corner}
                onChange={(e) => setCorner(Number(e.target.value))}
                style={{ gridColumn: "2 / 4" }}
              >
                {CORNER_NAMES.map((name, i) => (
                  <option key={i} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div className={expStyles.buttons}>
              <button type="button" onClick={reset}>
                수업 예제로 되돌리기
              </button>
            </div>
          </fieldset>

          <table className={expStyles.readout}>
            <caption>고른 꼭짓점의 투영</caption>
            <tbody>
              <tr>
                <th scope="row">
                  x<sub>s</sub> ({"{s}"}에서 본 좌표)
                </th>
                <td>{fmtVec(corners[corner]!, 3)}</td>
              </tr>
              <tr>
                <th scope="row">
                  x<sub>c</sub> = T<sub>cs</sub> x<sub>s</sub>
                </th>
                <td>{fmtVec(xc, 3)}</td>
              </tr>
              <tr>
                <th scope="row">
                  (x<sub>c</sub>/z<sub>c</sub>, y<sub>c</sub>/z<sub>c</sub>)
                </th>
                <td>{selected.inFront ? fmtVec(xn, 3) : "카메라 뒤"}</td>
              </tr>
              <tr>
                <th scope="row">(u, v)</th>
                <td>
                  {selected.inFront ? fmtPair(selected.pixel) : "카메라 뒤"}
                  {selected.inFront && !visible ? " (image 밖)" : ""}
                </td>
              </tr>
            </tbody>
          </table>
          <p className={expStyles.formula}>
            {selected.inFront
              ? `u = f·x_c/z_c + c_x = ${f} × ${fmt(xn[0], 3)} + ${CX} = ${fmt(selected.pixel[0], 1)}, v = f·y_c/z_c + c_y = ${f} × ${fmt(xn[1], 3)} + ${CY} = ${fmt(selected.pixel[1], 1)}`
              : "z_c ≤ 0이면 점이 카메라 뒤에 있어 image에 찍히지 않습니다."}
          </p>
          <div className={expStyles.matrices}>
            <MatrixBox
              name="K ="
              m={k}
              label="intrinsic matrix K"
              format={(x) => fmtInt(x)}
            />
            <MatrixBox
              name="P = K[R_cs | p_cs] ="
              m={pm}
              label="camera matrix P"
              format={(x) => fmtInt(x)}
            />
          </div>
        </div>
      </div>
    </figure>
  )
}
