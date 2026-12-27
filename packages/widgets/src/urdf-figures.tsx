"use client"

import { useState } from "react"
import { RebuiltFigure } from "./rebuilt-figure"

const pdf = "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page="

export function UrdfTree() {
  const nodes = [
    [26, 79],
    [97, 79],
    [168, 79],
    [235, 37],
    [302, 37],
    [235, 121],
  ] as const
  return (
    <RebuiltFigure
      label="교재의 URDF 트리에서 갈라지는 두 경로"
      title="L2에서 두 갈래로 나뉩니다"
      source={{ name: "Modern Robotics 154쪽 그림 4.10", href: pdf + "172" }}
      note="원은 링크이고 선은 joint입니다. 선 길이는 링크의 실제 길이와 무관합니다."
    >
      <svg
        viewBox="0 0 330 154"
        width="100%"
        fontSize="14"
        role="img"
        aria-label="L0, L1, L2를 거쳐 L3, L4로 가는 경로와 L5로 가는 경로가 있습니다."
      >
        {([0, 1, 2, 3, 2] as const).map((parent, i) => {
          const [x, y] = nodes[parent],
            [a, b] = nodes[i + 1]!
          const color = i === 4 ? "var(--fr-tangent)" : "var(--fr-normal)"
          return (
            <g key={i}>
              <line
                x1={x}
                y1={y}
                x2={a}
                y2={b}
                stroke={color}
                strokeWidth="2.5"
              />
              <text
                x={(x + a) / 2}
                y={(y + b) / 2 + (i === 4 ? 23 : -13)}
                fill={color}
                textAnchor="middle"
              >
                J{i + 1}
              </text>
            </g>
          )
        })}
        {nodes.map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r="19"
              fill="var(--fr-surface)"
              stroke="currentColor"
            />
            <text
              x={x}
              y={y + 5}
              fill="currentColor"
              textAnchor="middle"
              fontWeight="600"
            >
              L{i}
            </text>
          </g>
        ))}
      </svg>
    </RebuiltFigure>
  )
}

// Joint origins (mm), resolved into the base frame using the zero-pose
// pitches in MR ch. 4. Projections show the full x and y offsets separately.
export const ur5Origins = [
  [0, 0, 0],
  [0, 0, 89.159],
  [0, 135.85, 0],
  [0, -119.7, 425],
  [0, 0, 392.25],
  [0, 93, 0],
  [0, 0, 94.65],
  [0, 82.3, 0],
] as const

export function homePath(usePitch: boolean) {
  let turns = 0,
    x = 0,
    y = 0,
    z = 0
  return ur5Origins.map(([dx, dy, dz], i) => {
    // In this model the two static pitches are quarter turns about +y.
    x += turns === 0 ? dx : turns === 1 ? dz : -dx
    y += dy
    z += turns === 0 ? dz : turns === 1 ? -dx : -dz
    if (usePitch && (i === 2 || i === 4)) turns++
    return [x, y, z] as const
  })
}

export function Ur5Home() {
  const [pitch, setPitch] = useState(true)
  const points = homePath(pitch)
  const end = points[7]!
  const scale = pitch ? 0.304 : 0.09
  const map = ([x, y, z]: readonly [number, number, number], view: number) =>
    [
      36 + x * scale,
      view ? 290 - y * 0.44 : 124 - z * (pitch ? 0.87 : scale),
    ] as const
  // Label coincident projected origins together.
  return (
    <RebuiltFigure
      label="UR5 좌표계의 정면도와 평면도"
      title="UR5의 일곱 이동량을 받침에서 보면"
      source={{
        name: "Modern Robotics 155쪽 그림 4.11과 156쪽 URDF",
        href: pdf + "173",
      }}
      note="홈 자세에서 joint 원점과 도구 원점을 이었습니다. 세로는 변화를 보기 위해 늘렸습니다. 모델의 두 pitch를 정확히 90°로 두었습니다."
    >
      <label>
        <input
          type="checkbox"
          checked={pitch}
          onChange={(e) => setPitch(e.currentTarget.checked)}
        />{" "}
        J2와 J4의 고정 pitch 적용
      </label>
      <svg
        viewBox="0 0 320 331"
        width="100%"
        role="img"
        aria-label={
          pitch
            ? "도구는 오른쪽으로 817.25 mm, 받침보다 5.491 mm 아래에 있습니다."
            : "이동량을 바로 더하면 수직으로 쌓입니다."
        }
        fontSize="12.5"
        fill="currentColor"
      >
        {[0, 1].map((view) => {
          const projected = points.map((p) => map(p, view))
          const [x, y] = projected[7]!
          return (
            <g key={view}>
              <text x="10" y={view ? 171 : 17}>
                {view ? "위에서 · x, y" : "앞에서 · x, z"}
              </text>
              <path
                d={view ? "M20 290H310" : "M20 124H310"}
                stroke="var(--fr-faint)"
                strokeDasharray="4 3"
              />
              <polyline
                points={projected
                  .map(([a, b]) => a.toFixed(2) + "," + b.toFixed(2))
                  .join(" ")}
                stroke="var(--fr-normal)"
                strokeWidth="3.5"
                fill="none"
                strokeLinejoin="round"
              />
              {projected.map(([a, b], i) => (
                <circle
                  key={i}
                  cx={a.toFixed(2)}
                  cy={b.toFixed(2)}
                  r={i === 7 ? 5 : 3.5}
                  fill={i === 7 ? "var(--fr-tangent)" : "var(--fr-normal)"}
                />
              ))}
              {pitch && (
                <g>
                  <text x="42" y={view ? 284 : 119}>
                    {view ? "0, 1" : "0"}
                  </text>
                  <text x="43" y={view ? 219 : 39}>
                    {view ? "2" : "1, 2"}
                  </text>
                  <text x="165" y={view ? 274 : 36} textAnchor="middle">
                    3
                  </text>
                  <text x="276" y={view ? 286 : 36} textAnchor="end">
                    {view ? "4" : "4, 5"}
                  </text>
                  {view && (
                    <text x="276" y="246" textAnchor="end">
                      5, 6
                    </text>
                  )}
                </g>
              )}
              <text
                x={(x + (pitch ? -11 : 14)).toFixed(2)}
                y={(y + (pitch && !view ? -9 : 4)).toFixed(2)}
                textAnchor={pitch ? "end" : "start"}
                fill="var(--fr-tangent)"
              >
                {pitch ? (view ? "도구" : "6, 도구") : "이동량의 단순 합"}
              </text>
            </g>
          )
        })}
        <text x="160" y="318" textAnchor="middle">
          0은 받침, 1부터 6은 joint 원점
        </text>
      </svg>
      <div>도구 위치 (mm)</div>
      <strong>
        {end
          .map((n, i) => ["x", "y", "z"][i] + " = " + n.toFixed(3))
          .join(" · ")}
      </strong>
    </RebuiltFigure>
  )
}
