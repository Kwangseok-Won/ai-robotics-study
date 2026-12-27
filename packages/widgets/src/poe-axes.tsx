"use client"

import { useState } from "react"
import { RebuiltFigure } from "./rebuilt-figure"

// Side view of the home axes. In the x-z view, positive y points away.
export function PoeAxes() {
  const [depth, setDepth] = useState(0.6)
  const z = 42 + 110 * depth
  return (
    <RebuiltFigure
      title="축 위에 있는 두 점은 함께 멈춰 있습니다"
      label="공간 3R 팔의 셋째 축과 잘못된 부호의 영향"
      source={{
        name: "Modern Robotics 예제 4.1, 그림 4.3과 144쪽의 계산",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=161",
      }}
      note="x, z 방향만 그렸습니다. 수업에서는 첫 길이를 1.4 m로 두고 아래로 내려가는 길이를 바꿉니다."
    >
      <svg
        viewBox="0 0 312 206"
        width="100%"
        role="img"
        aria-label={`joint 3의 축은 높이 −${depth.toFixed(1)} m에서 x 방향입니다. 두 점은 같은 축 위에 있습니다.`}
        fontSize="13"
        fill="currentColor"
      >
        <path
          d="M48 175V14l-4 8m4-8 4 8M30 42H288l-8-4m8 4-8 4"
          stroke="var(--fr-muted)"
          fill="none"
        />
        <text x="29" y="22">
          z
        </text>
        <text x="294" y="46">
          x
        </text>
        <path
          d={`M48 42H202V${z}`}
          stroke="var(--fr-normal)"
          strokeWidth="7"
          fill="none"
          strokeLinejoin="round"
        />
        <path
          d={`M20 ${z}H287l-8-4m8 4-8 4`}
          stroke="var(--fr-tangent)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="6 2"
        />
        <g fill="var(--fr-surface)" stroke="var(--fr-normal)" strokeWidth="3">
          <circle cx="48" cy="42" r="6" />
          <circle cx="202" cy="42" r="6" />
          <circle cx="202" cy={z} r="6" />
        </g>
        <circle cx="48" cy={z} r="5" fill="var(--fr-tangent)" />
        <text x="63" y="33">
          J1
        </text>
        <text x="119" y="33">
          1.4 m
        </text>
        <text x="212" y="34">
          J2
        </text>
        <text x="214" y={(42 + z) / 2 + 4}>
          {depth.toFixed(1)} m
        </text>
        <text x="30" y={z + 22}>
          Q
        </text>
        <text x="191" y={z + 22}>
          J3
        </text>
        <text x="84" y={z - 8} fill="var(--fr-tangent)">
          셋째 축
        </text>
        <text x="43" y="198">
          화면 안쪽이 +y, 바깥쪽이 −y입니다.
        </text>
      </svg>
      <label>
        내려간 길이 L₂ · {depth.toFixed(1)} m
        <input
          type="range"
          style={{ width: "100%", accentColor: "var(--fr-accent)" }}
          min={0.4}
          max={1}
          step={0.1}
          value={depth}
          onChange={(e) => setDepth(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div>각속도 1 rad/s에서 Q의 y 방향 속도</div>
      <div>
        본문의 부호 · {depth.toFixed(1)} − {depth.toFixed(1)} = 0 m/s
      </div>
      <div>
        표의 부호 · {depth.toFixed(1)} + {depth.toFixed(1)} ={" "}
        {(2 * depth).toFixed(1)} m/s
      </div>
    </RebuiltFigure>
  )
}

export function PoeRail() {
  return (
    <RebuiltFigure
      title="회전, 직동, 회전 순서로 연결한 팔"
      label="RPR 홈 자세에서 본 두 회전축과 직동 방향"
      source={{
        name: "Modern Robotics 영상 4.1.2, End-effector 좌표계의 지수 곱",
        href: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/4-1-2-product-of-exponentials-formula-in-the-end-effector-frame/",
      }}
      note="대본에 나오는 손끝까지의 거리 3과 1을 같은 눈금으로 나타냈습니다. 직동 레일의 길이는 도식용입니다."
    >
      <svg
        width="100%"
        viewBox="0 0 312 157"
        fill="currentColor"
        fontSize="13"
        role="img"
        aria-label="첫 축의 위치는 손끝에서 왼쪽으로 3, 셋째 축은 왼쪽으로 1입니다. 직동 방향은 오른쪽입니다."
      >
        <path d="M24 71H264" stroke="var(--fr-normal)" strokeWidth="6" />
        <rect
          x="82"
          y="61"
          width="60"
          height="20"
          rx="3"
          fill="var(--fr-surface)"
          stroke="var(--fr-normal)"
          strokeWidth="2"
        />
        <path
          d="M86 48H138l-7-4m7 4-7 4 M264 71H298l-7-4m7 4-7 4M264 71V22l-4 7m4-7 4 7"
          stroke="var(--fr-tangent)"
          fill="none"
          strokeWidth="2"
        />
        <text x="279" y="90">
          xᵦ
        </text>
        <text x="275" y="27">
          yᵦ
        </text>
        <text x="15" y="47">
          J1
        </text>
        <text x="89" y="34">
          J2 직동
        </text>
        <text x="177" y="47">
          J3
        </text>
        {[24, 184].map((x) => (
          <g key={x}>
            <circle
              cx={x}
              cy="71"
              r="10"
              stroke="var(--fr-normal)"
              strokeWidth="2"
              fill="var(--fr-surface)"
            />
            <circle cx={x} cy="71" r="3" fill="var(--fr-normal)" />
          </g>
        ))}
        <circle cx="264" cy="71" r="4" fill="var(--fr-tangent)" />
        <path
          d="M24 91v11H264V91M184 91v11"
          stroke="var(--fr-muted)"
          fill="none"
        />
        <text x="24" y="119" textAnchor="middle">
          −3
        </text>
        <text x="184" y="119" textAnchor="middle">
          −1
        </text>
        <text x="264" y="119" textAnchor="middle">
          0
        </text>
        <text x="156" y="147" textAnchor="middle">
          홈 자세의 손끝에서 읽은 x 좌표
        </text>
      </svg>
    </RebuiltFigure>
  )
}
