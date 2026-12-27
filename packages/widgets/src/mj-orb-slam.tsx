"use client"

import type { MainModule } from "@mujoco/mujoco"
import { ORB_CAMERA } from "@workspace/kinematics/orb-slam"
import { useMemo, useState } from "react"
import { measureStereo, stereoXml } from "./mj-orb-slam-model"
import { useMjModel } from "./mj-shared"
import { svgNum } from "./svg-number"

const blue = "var(--study-blue)"
const orange = "var(--study-orange)"
// Enlarge the same crop on each image row. One pixel spans five SVG units.
const position = (u: number) => svgNum(76 + (u - 312) * 5)

function ImageRows({
  left,
  right,
  disparity,
}: ReturnType<typeof measureStereo>) {
  const l = position(left)
  const r = position(right)
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 344 172"
      role="img"
      aria-label={`왼쪽 ${left.toFixed(0)} px, 오른쪽 ${right.toFixed(0)} px. 시차 ${disparity.toFixed(0)} px.`}
      fill="var(--study-ink)"
      fontSize="14"
    >
      <text x="12" y="22">
        가로 좌표 u (px)
      </text>
      {[312, 324, 336, 348, 360].map((u) => (
        <g key={u}>
          <path d={`M${position(u)} 44V156`} stroke="var(--study-grid)" />
          <text x={position(u)} y="39" textAnchor="middle" fontSize="13">
            {u}
          </text>
        </g>
      ))}
      <path
        d="M62 61H330 M62 145H330"
        stroke="var(--study-line)"
        strokeWidth="2"
      />
      <path
        d={`M${l} 61V103H${r}V145`}
        fill="none"
        stroke="var(--study-muted)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <text x="12" y="66" fill={blue}>
        왼쪽
      </text>
      <circle cx={l} cy="61" r="7" fill={blue} />
      <text x="12" y="150" fill={orange}>
        오른쪽
      </text>
      <rect x={r - 6} y="139" width="12" height="12" rx="2" fill={orange} />
      <text x="12" y="98" fontWeight="bold">
        시차
        <tspan x="12" dy="17">
          {disparity.toFixed(0)} px
        </tspan>
      </text>
      {disparity > 0 && (
        <path
          d={`M${r} 96v14m0 -7H${l}m0 -7v14`}
          stroke="var(--study-ink)"
          strokeWidth="2.5"
        />
      )}
    </svg>
  )
}

export default function StereoCameras({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, stereoXml)
  const [gap, setGap] = useState(ORB_CAMERA.baseline * 100)
  const [depth, setDepth] = useState(4)
  const reading = useMemo(
    () => sim && measureStereo(mj, sim, gap / 100, depth),
    [mj, sim, gap, depth]
  )
  if (!reading) return null

  return (
    <>
      <div>
        두 카메라가 같은 점을 봅니다. 깊이를 바꿀 때 점은 왼쪽 카메라의 중심과
        그 점을 이은 직선을 따라 움직입니다. 두 영상에서 세로 좌표가{" "}
        {ORB_CAMERA.cy} px인 줄을 확대해 비교합니다.
      </div>
      <div className="mj-row" role="group" aria-label="두 카메라의 간격">
        <span>간격</span>
        {[0, 6, 12, 24].map((cm) => (
          <button
            type="button"
            key={cm}
            aria-pressed={gap === cm}
            onClick={() => setGap(cm)}
          >
            {cm} cm
          </button>
        ))}
      </div>
      <div className="mj-row" role="group" aria-label="점의 깊이">
        <span>깊이</span>
        {[2, 4, 8].map((m) => (
          <button
            type="button"
            key={m}
            aria-pressed={depth === m}
            onClick={() => setDepth(m)}
          >
            {m} m
          </button>
        ))}
      </div>
      <ImageRows {...reading} />
      <div className="mj-readout" role="status">
        <div>
          왼쪽 {reading.left.toFixed(0)} px · 오른쪽 {reading.right.toFixed(0)}{" "}
          px
        </div>
        {reading.estimatedDepth === null ? (
          <strong>
            두 카메라가 같은 자리에 있어 시차로 깊이를 구할 수 없습니다.
          </strong>
        ) : (
          <strong>
            깊이 = {ORB_CAMERA.fx} px × {(gap / 100).toFixed(2)} m ÷{" "}
            {reading.disparity.toFixed(0)} px ={" "}
            {reading.estimatedDepth.toFixed(0)} m
          </strong>
        )}
      </div>
      <div>
        MuJoCo의 <code>camprojection</code> 센서로 두 좌표를 구합니다. 같은 점을
        미리 지정했으므로 ORB로 대응점을 찾는 과정은 생략합니다.
      </div>
    </>
  )
}
