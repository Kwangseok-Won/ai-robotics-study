"use client"

import { useId, useState, type KeyboardEvent } from "react"

import {
  boxCenter,
  boxIoU,
  intersectPlaneZ,
  intrinsicInverse,
  pixelRay,
  rrrpFK,
  rrrpIK,
  type Box,
  type RrrpJoints,
  type Vec3,
} from "@workspace/kinematics"

import styles from "./detect-and-reach.module.css"
import { fmt, fmtVec, SliderRow } from "./exp-shared"
import expStyles from "./exp-widgets.module.css"
import {
  floorFootprint,
  fmtResidual,
  IMAGE_H,
  IMAGE_W,
  polygonAttr,
  top,
} from "./vision-shared"
import {
  ARM,
  K,
  OVERVIEWS,
  scene,
  SCENE_IMAGE,
  TSC,
  type SceneDetection,
} from "./yolo-arm-data"

const DEG = Math.PI / 180
const K_INV = intrinsicInverse(K)
const [L1, L2, L3] = ARM.lengths
const CAMERA: Vec3 = [TSC[0][3], TSC[1][3], TSC[2][3]]
const DETECTIONS = scene.detections

/** Ultralytics' default confidence threshold in predict mode. */
const DEFAULT_THRESHOLD = 0.25

/** The known height of a detected class; 0 (the table) for a class the robot does not know. */
const heightOf = (d: SceneDetection) => d.height ?? 0

const labelOf = (d: SceneDetection) => `${d.name} ${d.conf.toFixed(2)}`

const clamp = (x: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, x))

const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((x, i) => x - b[i]!))

/* ------------------------------ Image overlay ------------------------------ */

const CHIP_FONT = 20
const CHIP_H = 26
const CHIP_PAD = 6

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

const boxRect = (b: Box): Rect => ({
  x: b[0],
  y: b[1],
  w: b[2] - b[0],
  h: b[3] - b[1],
})

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/** A generous estimate; textLength then fits the label to the chip exactly. */
const chipWidth = (label: string) =>
  label.length * CHIP_FONT * 0.58 + 2 * CHIP_PAD

/**
 * Label chips above or below each box, at the first place that covers no other box
 * and no chip placed before it (boxes in order of confidence, as YOLO returns them).
 */
function placeChips(items: readonly { box: Box; label: string }[]): Rect[] {
  const placed: Rect[] = []
  return items.map((item, i) => {
    const w = chipWidth(item.label)
    const [x1, y1, x2, y2] = item.box
    const candidates = [
      [x1, y1 - CHIP_H],
      [x2 - w, y1 - CHIP_H],
      [x1, y2],
      [x2 - w, y2],
      [x1, y1],
    ].map(([x, y]) => ({
      x: clamp(x!, 0, IMAGE_W - w),
      y: clamp(y!, 0, IMAGE_H - CHIP_H),
      w,
      h: CHIP_H,
    }))
    const others = items.filter((_, j) => j !== i).map((o) => boxRect(o.box))
    const chosen =
      candidates.find(
        (r) =>
          !others.some((o) => overlaps(r, o)) &&
          !placed.some((p) => overlaps(r, p))
      ) ?? candidates[0]!
    placed.push(chosen)
    return chosen
  })
}

/* --------------------------------- Top view -------------------------------- */

/** Top view window in metres: x_s from -0.35 to 0.95 (up), y_s from -0.55 to 0.55 (left). */
const VIEW = { xMin: -0.35, xMax: 0.95, yMin: -0.55, yMax: 0.55 }
const TOP_VIEWBOX = `${-VIEW.yMax} ${-VIEW.xMax} ${VIEW.yMax - VIEW.yMin} ${VIEW.xMax - VIEW.xMin}`
const TOP_FONT = 0.038
/** The table top of apps/yolo-arm/src/yolo_arm/scene.py (a box 0.9 m x 0.8 m centred at x_s = 0.4 m). */
const TABLE = { xMin: -0.05, xMax: 0.85, yMin: -0.4, yMax: 0.4 }
const FOOTPRINT = floorFootprint(K, TSC, 1.6).map((q) => top(q[0], q[1]))

/** Joint 1, joint 2, joint 3 and the tool center point seen from above. */
function armPoints(j: RrrpJoints): [number, number][] {
  const a1 = j[0]
  const a2 = a1 + j[1]
  const a3 = a2 + j[2]
  const p1: [number, number] = [L1 * Math.cos(a1), L1 * Math.sin(a1)]
  const p2: [number, number] = [
    p1[0] + L2 * Math.cos(a2),
    p1[1] + L2 * Math.sin(a2),
  ]
  const p3: [number, number] = [
    p2[0] + L3 * Math.cos(a3),
    p2[1] + L3 * Math.sin(a3),
  ]
  return [[0, 0], p1, p2, p3]
}

function Cross({
  at,
  size,
  className,
}: {
  at: [number, number]
  size: number
  className?: string
}) {
  return (
    <g className={className}>
      <line
        x1={at[0] - size}
        y1={at[1] - size}
        x2={at[0] + size}
        y2={at[1] + size}
      />
      <line
        x1={at[0] - size}
        y1={at[1] + size}
        x2={at[0] + size}
        y2={at[1] - size}
      />
    </g>
  )
}

/* --------------------------------- Widget --------------------------------- */

export function DetectAndReach() {
  const id = useId()
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD)
  const [picked, setPicked] = useState(0)
  const [height, setHeight] = useState(heightOf(DETECTIONS[0]!))
  const [phiDeg, setPhiDeg] = useState<number | null>(null)
  const [elbow, setElbow] = useState<"righty" | "lefty">("righty")
  const [showTruth, setShowTruth] = useState(false)

  const pick = (i: number) => {
    setPicked(i)
    setHeight(heightOf(DETECTIONS[i]!))
    setPhiDeg(null)
  }
  const reset = () => {
    setThreshold(DEFAULT_THRESHOLD)
    pick(0)
    setElbow("righty")
    setShowTruth(false)
  }

  const det = DETECTIONS[picked]!
  const kept = det.conf > threshold
  const visible = DETECTIONS.map((d, i) => ({ d, i })).filter(
    ({ d }) => d.conf > threshold
  )
  const chips = placeChips(
    visible.map(({ d }) => ({ box: d.box, label: labelOf(d) }))
  )

  // Back-projection: the ray through the box centre meets the plane z_s = h.
  const center = boxCenter(det.box)
  const ray = pixelRay(K_INV, TSC, center)
  const hit = intersectPlaneZ(ray, height)
  const onTable = intersectPlaneZ(ray, 0)
  const autoPhi = hit ? Math.atan2(hit.point[1], hit.point[0]) : 0
  const phi = phiDeg === null ? autoPhi : phiDeg * DEG
  const ik = hit ? rrrpIK(ARM, hit.point, phi) : null
  const solution = ik?.solutions.find((s) => s.elbow === elbow) ?? null
  const reached = kept && solution !== null
  const joints: RrrpJoints = reached ? solution.joints : scene.arm.parked
  const fk = rrrpFK(ARM, joints)
  const tool: Vec3 = [fk[0][3], fk[1][3], fk[2][3]]
  const wristDistance = ik ? Math.hypot(ik.wrist[0], ik.wrist[1]) : 0

  const truth = scene.objects.find((o) => o.name === det.match) ?? null
  const iou = truth ? boxIoU(det.box, truth.box) : null
  const error = truth && hit ? distance(hit.point, truth.graspPoint) : null

  const armTop = armPoints(joints).map((q) => top(q[0], q[1]))
  const pointTop = hit ? top(hit.point[0], hit.point[1]) : null
  const tableTop = onTable ? top(onTable.point[0], onTable.point[1]) : null
  const reachCenter = top(L3 * Math.cos(phi), L3 * Math.sin(phi))
  const wristTop = ik ? top(ik.wrist[0], ik.wrist[1]) : null
  const origin = top(CAMERA[0], CAMERA[1])

  const onBoxKey = (i: number) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return
    e.preventDefault()
    pick(i)
  }

  const shownPhi = Number((phi / DEG).toFixed(1))
  const reachNote = !kept
    ? `conf ${det.conf.toFixed(4)} ≤ threshold ${threshold.toFixed(2)}. 이 box는 버려지므로 로봇은 이 물체를 모릅니다.`
    : !hit
      ? "ray가 높이 h의 평면과 만나지 않습니다."
      : !solution
        ? wristDistance > L1 + L2
          ? `|w| = ${fmt(wristDistance, 4)} m가 L1 + L2 = ${fmt(L1 + L2, 2)} m보다 커서 닿지 않습니다.`
          : `|w| = ${fmt(wristDistance, 4)} m가 |L1 − L2| = ${fmt(Math.abs(L1 - L2), 2)} m보다 작아서 닿지 않습니다.`
        : null

  return (
    <figure
      className={`${expStyles.root} ${styles.root}`}
      aria-label="YOLO box에서 로봇 팔의 joint 값까지 계산하는 실습"
    >
      <div className={`${expStyles.layout} ${styles.layout}`}>
        <div className={styles.views}>
          <figure className={styles.view}>
            <svg
              className={styles.image}
              viewBox={`-4 -4 ${IMAGE_W + 8} ${IMAGE_H + 8}`}
              role="group"
              aria-label={`카메라 image와 YOLO box ${visible.length}개. 고른 box는 ${labelOf(det)}입니다.`}
            >
              <image
                href={SCENE_IMAGE}
                x={0}
                y={0}
                width={IMAGE_W}
                height={IMAGE_H}
                preserveAspectRatio="none"
              />
              {showTruth && truth && (
                <g className={styles.truthLayer}>
                  <rect
                    className={styles.truthBox}
                    x={truth.box[0]}
                    y={truth.box[1]}
                    width={truth.box[2] - truth.box[0]}
                    height={truth.box[3] - truth.box[1]}
                  />
                  <circle
                    className={styles.truthDot}
                    cx={truth.graspPixel[0]}
                    cy={truth.graspPixel[1]}
                    r={6}
                  />
                </g>
              )}
              {!kept && (
                <rect
                  className={styles.boxDropped}
                  x={det.box[0]}
                  y={det.box[1]}
                  width={det.box[2] - det.box[0]}
                  height={det.box[3] - det.box[1]}
                />
              )}
              {visible
                .map(({ d, i }, n) => ({ d, i, chip: chips[n]! }))
                // The picked box last, so that it is drawn on top.
                .sort((a, b) => Number(a.i === picked) - Number(b.i === picked))
                .map(({ d, i, chip }) => {
                  const isPicked = i === picked
                  const r = boxRect(d.box)
                  return (
                    <g
                      key={i}
                      className={styles.boxGroup}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isPicked}
                      aria-label={`${d.name}, conf ${d.conf.toFixed(2)}`}
                      onClick={() => pick(i)}
                      onKeyDown={onBoxKey(i)}
                    >
                      <rect
                        className={styles.boxHalo}
                        x={r.x}
                        y={r.y}
                        width={r.w}
                        height={r.h}
                      />
                      <rect
                        className={isPicked ? styles.boxPicked : styles.box}
                        x={r.x}
                        y={r.y}
                        width={r.w}
                        height={r.h}
                      />
                      <rect
                        className={isPicked ? styles.chipPicked : styles.chip}
                        x={chip.x}
                        y={chip.y}
                        width={chip.w}
                        height={chip.h}
                        rx={3}
                      />
                      <text
                        className={styles.chipText}
                        x={chip.x + CHIP_PAD}
                        y={chip.y + CHIP_H - 7}
                        fontSize={CHIP_FONT}
                        textLength={chip.w - 2 * CHIP_PAD}
                        lengthAdjust="spacingAndGlyphs"
                      >
                        {labelOf(d)}
                      </text>
                    </g>
                  )
                })}
              <g className={styles.centerLayer}>
                {(
                  [
                    [-11, 0, 11, 0],
                    [0, -11, 0, 11],
                  ] as const
                ).map(([ax, ay, bx, by], n) => (
                  <g key={n}>
                    <line
                      className={styles.centerHalo}
                      x1={center[0] + ax}
                      y1={center[1] + ay}
                      x2={center[0] + bx}
                      y2={center[1] + by}
                    />
                    <line
                      className={styles.centerMark}
                      x1={center[0] + ax}
                      y1={center[1] + ay}
                      x2={center[0] + bx}
                      y2={center[1] + by}
                    />
                  </g>
                ))}
              </g>
            </svg>
            <figcaption>
              MuJoCo가 그린 카메라 image(640 × 480 pixel)와 YOLO26s의 box. box를
              누르면 그 box를 고릅니다. 십자는 고른 box의 중심입니다.
              {showTruth &&
                " 초록 점선은 정답 box, 초록 점은 정답 점을 투영한 pixel입니다."}
            </figcaption>
          </figure>

          <figure className={styles.view}>
            <svg
              className={styles.topView}
              viewBox={TOP_VIEWBOX}
              role="img"
              aria-label={`탁자를 위에서 본 모습. ${
                pointTop && hit
                  ? `추정한 점은 (${fmt(hit.point[0], 3)}, ${fmt(hit.point[1], 3)}) m입니다.`
                  : ""
              } ${reached ? "팔이 그 점에 닿습니다." : "팔은 접은 자세에 있습니다."}`}
            >
              {Array.from({ length: 13 }, (_, n) => -0.3 + 0.1 * n).map((x) => {
                const a = top(x, VIEW.yMin)
                const b = top(x, VIEW.yMax)
                return (
                  <line
                    key={`x${gridKey(x)}`}
                    className={styles.grid}
                    x1={a[0]}
                    y1={a[1]}
                    x2={b[0]}
                    y2={b[1]}
                  />
                )
              })}
              {Array.from({ length: 11 }, (_, n) => -0.5 + 0.1 * n).map((y) => {
                const a = top(VIEW.xMin, y)
                const b = top(VIEW.xMax, y)
                return (
                  <line
                    key={`y${gridKey(y)}`}
                    className={styles.grid}
                    x1={a[0]}
                    y1={a[1]}
                    x2={b[0]}
                    y2={b[1]}
                  />
                )
              })}
              <rect
                className={styles.table}
                x={-TABLE.yMax}
                y={-TABLE.xMax}
                width={TABLE.yMax - TABLE.yMin}
                height={TABLE.xMax - TABLE.xMin}
              />
              <polygon
                className={styles.seen}
                points={polygonAttr(FOOTPRINT)}
              />
              <circle
                className={styles.reach}
                cx={reachCenter[0]}
                cy={reachCenter[1]}
                r={L1 + L2}
              />
              <circle
                className={styles.reach}
                cx={reachCenter[0]}
                cy={reachCenter[1]}
                r={Math.abs(L1 - L2)}
              />
              {tableTop && (
                <line
                  className={styles.rayTop}
                  x1={origin[0]}
                  y1={origin[1]}
                  x2={tableTop[0]}
                  y2={tableTop[1]}
                />
              )}
              {showTruth &&
                scene.objects.map((o) => {
                  const q = top(o.graspPoint[0], o.graspPoint[1])
                  const isMatch = o.name === det.match
                  return (
                    <g key={o.name}>
                      <circle
                        className={isMatch ? styles.truthPicked : styles.truth}
                        cx={q[0]}
                        cy={q[1]}
                        r={0.012}
                      />
                      <text
                        className={styles.labelMuted}
                        x={q[0] + 0.02}
                        y={q[1] - 0.018}
                        fontSize={TOP_FONT * 0.85}
                      >
                        {o.coco}
                      </text>
                    </g>
                  )
                })}
              <polyline
                className={styles.link}
                points={polygonAttr(armTop)}
                fill="none"
              />
              {armTop.slice(0, 3).map((q, k) => (
                <circle
                  key={k}
                  className={styles.joint}
                  cx={q[0]}
                  cy={q[1]}
                  r={0.016}
                />
              ))}
              {reached && wristTop && (
                <circle
                  className={styles.wrist}
                  cx={wristTop[0]}
                  cy={wristTop[1]}
                  r={0.024}
                />
              )}
              {kept && pointTop && (
                <>
                  <Cross
                    at={pointTop}
                    size={0.018}
                    className={styles.estimate}
                  />
                  <text
                    className={styles.labelEstimate}
                    x={pointTop[0] + (pointTop[0] > 0.3 ? -0.03 : 0.03)}
                    y={pointTop[1] + 0.05}
                    fontSize={TOP_FONT}
                    textAnchor={pointTop[0] > 0.3 ? "end" : "start"}
                  >
                    {reached ? "p" : "p (닿지 않음)"}
                  </text>
                </>
              )}
              <text
                className={styles.label}
                x={origin[0] - 0.03}
                y={origin[1] + 0.06}
                fontSize={TOP_FONT}
                textAnchor="end"
              >
                카메라 · joint 1
              </text>
              <text
                className={styles.labelMuted}
                x={-VIEW.yMax + 0.02}
                y={-VIEW.xMax + 0.05}
                fontSize={TOP_FONT}
              >
                x_s ↑, y_s ←
              </text>
            </svg>
            <figcaption>
              위에서 본 탁자. 옅은 영역은 카메라에 보이는 탁자, 점선 고리는 지금
              φ에서 End-effector가 닿는 범위입니다. 보라 점선이 box 중심의
              ray입니다.
            </figcaption>
          </figure>
        </div>

        <div className={expStyles.panel}>
          <fieldset className={expStyles.controls}>
            <legend>YOLO 출력</legend>
            <div className={expStyles.control}>
              <label htmlFor={`${id}-box`}>고른 box</label>
              <select
                id={`${id}-box`}
                className={styles.select}
                value={picked}
                onChange={(e) => pick(Number(e.target.value))}
                style={{ gridColumn: "2 / 4" }}
              >
                {DETECTIONS.map((d, i) => (
                  <option key={i} value={i}>
                    {labelOf(d)}
                    {d.conf > threshold ? "" : " (버려짐)"}
                  </option>
                ))}
              </select>
            </div>
            <SliderRow
              id={`${id}-conf`}
              label="conf threshold"
              value={threshold}
              min={0.05}
              max={0.95}
              step={0.05}
              onChange={(v) => setThreshold(Number(v.toFixed(2)))}
            />
            <p className={styles.note}>
              conf가 threshold보다 큰 box {visible.length}개가 남습니다.
            </p>
          </fieldset>

          <fieldset className={expStyles.controls}>
            <legend>back-projection과 역기구학</legend>
            <SliderRow
              id={`${id}-h`}
              label="물체 높이 h (m)"
              value={height}
              min={0}
              max={0.12}
              step={0.001}
              onChange={setHeight}
            />
            <SliderRow
              id={`${id}-phi`}
              label="End-effector 방향 φ (°)"
              value={shownPhi}
              min={-180}
              max={180}
              step={1}
              onChange={setPhiDeg}
            />
            <div className={expStyles.control}>
              <span id={`${id}-elbow`}>elbow</span>
              <div
                className={styles.choice}
                role="radiogroup"
                aria-labelledby={`${id}-elbow`}
                style={{ gridColumn: "2 / 4" }}
              >
                {(["righty", "lefty"] as const).map((name) => (
                  <label key={name}>
                    <input
                      type="radio"
                      name={`${id}-elbow`}
                      value={name}
                      checked={elbow === name}
                      onChange={() => setElbow(name)}
                    />
                    {name}
                  </label>
                ))}
              </div>
            </div>
            <div className={expStyles.buttons}>
              <button
                type="button"
                aria-pressed={phiDeg === null}
                onClick={() => setPhiDeg(null)}
              >
                φ = atan2(y, x)
              </button>
              <button
                type="button"
                aria-pressed={showTruth}
                onClick={() => setShowTruth((v) => !v)}
              >
                정답 보기
              </button>
              <button type="button" onClick={reset}>
                처음 상태로
              </button>
            </div>
            {reachNote && <p className={styles.warn}>{reachNote}</p>}
          </fieldset>

          <table className={expStyles.readout}>
            <caption>
              고른 box: {det.name} (class {det.cls}, conf {det.conf.toFixed(4)})
            </caption>
            <tbody>
              <tr>
                <th scope="row">box (x1, y1, x2, y2)</th>
                <td>{fmtVec(det.box, 2)}</td>
              </tr>
              <tr>
                <th scope="row">중심 (u, v)</th>
                <td>{fmtVec(center, 3)}</td>
              </tr>
              <tr>
                <th scope="row">
                  K<sup>−1</sup>(u, v, 1)
                </th>
                <td>{fmtVec(ray.directionCamera, 5)}</td>
              </tr>
              <tr>
                <th scope="row">
                  d = R<sub>sc</sub>K<sup>−1</sup>(u, v, 1)
                </th>
                <td>{fmtVec(ray.direction, 4)}</td>
              </tr>
              <tr>
                <th scope="row">t = z_c (m)</th>
                <td>{hit ? fmt(hit.t, 4) : "없음"}</td>
              </tr>
              <tr>
                <th scope="row">p = p_sc + t d (m)</th>
                <td>{hit ? fmtVec(hit.point, 4) : "없음"}</td>
              </tr>
              <tr>
                <th scope="row">φ (°)</th>
                <td>{fmt(phi / DEG, 2)}</td>
              </tr>
              <tr>
                <th scope="row">w = p − L3(cos φ, sin φ) (m)</th>
                <td>
                  {ik
                    ? `${fmtVec(ik.wrist, 4)}, |w| = ${fmt(wristDistance, 4)}`
                    : "없음"}
                </td>
              </tr>
              <tr>
                <th scope="row">β, α, γ (°)</th>
                <td>
                  {ik?.planar
                    ? fmtVec(
                        [ik.planar.beta, ik.planar.alpha, ik.planar.gamma].map(
                          (a) => a / DEG
                        ),
                        2
                      )
                    : "해 없음"}
                </td>
              </tr>
              <tr>
                <th scope="row">θ1, θ2, θ3 (°)</th>
                <td>
                  {reached
                    ? fmtVec(
                        joints.slice(0, 3).map((a) => a / DEG),
                        2
                      )
                    : "해 없음"}
                </td>
              </tr>
              <tr>
                <th scope="row">θ4 (m)</th>
                <td>{reached ? fmt(joints[3], 4) : "해 없음"}</td>
              </tr>
              <tr>
                <th scope="row">정기구학 검산 |T(θ)의 위치 − p| (m)</th>
                <td>
                  {reached && hit
                    ? fmtResidual(distance(tool, hit.point))
                    : "해 없음"}
                </td>
              </tr>
              {showTruth && truth && (
                <>
                  <tr>
                    <th scope="row">정답 box와의 IoU</th>
                    <td>{fmt(iou!, 3)}</td>
                  </tr>
                  <tr>
                    <th scope="row">정답 점 (m)</th>
                    <td>{fmtVec(truth.graspPoint, 3)}</td>
                  </tr>
                  <tr>
                    <th scope="row">추정 오차 |p − 정답| (mm)</th>
                    <td>{error === null ? "없음" : fmt(error * 1000, 1)}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
          <p className={expStyles.formula}>
            {hit
              ? `t = (h − p_z)/d_z = (${fmt(height, 3)} − ${fmt(CAMERA[2], 3)})/(${fmt(ray.direction[2], 4)}) = ${fmt(hit.t, 4)} m`
              : "d_z ≥ 0이면 ray가 아래 평면과 만나지 않습니다."}
          </p>
        </div>
      </div>
    </figure>
  )
}

/** Stable keys for the grid lines (0.1 m steps). */
function gridKey(x: number): string {
  return x.toFixed(1)
}

/* ------------------------------ MuJoCo views ------------------------------ */

const SHOTS = [
  { key: "parked", label: "접은 자세" },
  ...scene.reaches.map((name) => ({
    key: name,
    label: scene.objects.find((o) => o.name === name)?.coco ?? name,
  })),
]

/** The righty solution of each reached object in the published run. */
function shotJoints(key: string): RrrpJoints {
  if (key === "parked") return scene.arm.parked
  const d = DETECTIONS.find((x) => x.match === key)
  const s = d?.solutions?.find((x) => x.elbow === "righty")
  return s ? s.theta : scene.arm.parked
}

export function YoloArmScenes() {
  const [shot, setShot] = useState("parked")
  const joints = shotJoints(shot)
  const d = DETECTIONS.find((x) => x.match === shot)
  const label = SHOTS.find((s) => s.key === shot)?.label ?? shot

  return (
    <figure
      className={`${expStyles.root} ${styles.root}`}
      aria-label="MuJoCo에서 계산한 joint 값으로 팔을 움직인 결과"
    >
      <div
        className={expStyles.buttons}
        role="group"
        aria-label="MuJoCo 화면 고르기"
      >
        {SHOTS.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={shot === s.key}
            onClick={() => setShot(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className={styles.shots}>
        {/* Plain img: the file is already a small WebP and both sites serve it as is. */}
        <img
          className={styles.shot}
          src={OVERVIEWS[shot]}
          width={960}
          height={720}
          alt={
            shot === "parked"
              ? "MuJoCo가 그린 탁자, 물체 여섯 개, 카메라와 접은 자세의 팔"
              : `MuJoCo가 그린 탁자와 팔. 팔의 End-effector가 ${label}의 추정 위치에 닿아 있습니다.`
          }
        />
        <table className={expStyles.readout}>
          <caption>
            {shot === "parked"
              ? "카메라를 가리지 않도록 접은 자세"
              : `${label}: righty 해, 기본 높이 h와 φ = atan2(y, x)`}
          </caption>
          <tbody>
            <tr>
              <th scope="row">θ1, θ2, θ3 (°)</th>
              <td>
                {fmtVec(
                  joints.slice(0, 3).map((a) => a / DEG),
                  2
                )}
              </td>
            </tr>
            <tr>
              <th scope="row">θ4 (m)</th>
              <td>{fmt(joints[3], 4)}</td>
            </tr>
            {d?.point && (
              <tr>
                <th scope="row">p (m)</th>
                <td>{fmtVec(d.point, 4)}</td>
              </tr>
            )}
            {d?.error !== undefined && (
              <tr>
                <th scope="row">정답 점까지 (mm)</th>
                <td>{fmt(d.error * 1000, 1)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
