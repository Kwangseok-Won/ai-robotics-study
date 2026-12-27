"use client"
import { useId, useState } from "react"
import {
  elbowLoads,
  truckLoad,
} from "@workspace/kinematics/engineering-dynamics"
import { RebuiltFigure } from "./rebuilt-figure"
import { Choices } from "./friction-shared"
import { svgNum } from "./svg-number"

const frame = { display: "block", width: "100%", maxWidth: 440, margin: "auto" }
const blue = "var(--study-blue)",
  pink = "var(--study-red)",
  teal = "var(--study-cyan)"
const options = (values: number[]) =>
  values.map((n) => ({ value: String(n), label: String(n) }))
function Head({ id }: { id: string }) {
  return (
    <defs>
      <marker
        id={id}
        markerWidth="7"
        markerHeight="7"
        refX="6"
        refY="3"
        orient="auto"
      >
        <path d="M0 0L6 3 0 6Z" fill="currentColor" />
      </marker>
    </defs>
  )
}

export function TruckLab() {
  const [speed, setSpeed] = useState("2")
  const [height, setHeight] = useState("0.6")
  const id = useId()
  const a = Number(speed),
    h = Number(height)
  const { left, right, friction, limit, tip, slip } = truckLoad(a, h)
  const y = 186 - 160 * h
  const label = "A " + svgNum(left) + " N · B " + svgNum(right) + " N"
  const arrow = "url(#" + id + ")"
  return (
    <RebuiltFigure
      label="트럭 위 탁자의 두 받침"
      title="왼쪽 받침 A는 언제 뜰까요?"
      source={{
        name: "Cal Poly Humboldt, Dynamics and Vibrations, Truck Carrying Load 그림 1, 2, 3",
        href: "https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Introduction_to_Mechanical_Engineering/Chapter_3%3A_Dynamics_and_Vibrations",
      }}
      note="원문의 질량과 다리 간격을 유지했습니다. 중력가속도는 10 m/s²로 두었고 낮은 탁자를 추가했습니다. 화살표는 힘마다 보기 좋은 배율을 썼습니다."
    >
      <Choices
        label="왼쪽 가속도 (m/s²)"
        options={options([0, 1, 2, 2.5, 3])}
        value={speed}
        onChange={setSpeed}
      />
      <Choices
        label="높이 (m)"
        options={options([0.6, 0.3])}
        value={height}
        onChange={setHeight}
      />
      <svg
        viewBox="0 0 308 244"
        style={frame}
        role="img"
        aria-label={label + " · 마찰력 " + friction + " N"}
        fill="currentColor"
        fontSize={14}
        textAnchor="middle"
      >
        <Head id={id} />
        <rect
          x="16"
          y="187"
          width="276"
          height="9"
          rx="3"
          fill="currentColor"
          opacity=".16"
        />
        <path
          d={"M130 186V" + y + "H178V186"}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          opacity=".42"
        />
        <rect
          x="99"
          y={y - 6}
          width="110"
          height="12"
          rx="3"
          fill="currentColor"
          opacity=".38"
        />
        {a > 0 && (
          <path
            d={`M193 34h-${a * 29}`}
            stroke={teal}
            strokeWidth="2"
            markerEnd={arrow}
          />
        )}
        <text x="155" y="19">
          가속도 {speed} m/s²
        </text>
        <circle cx="154" cy={y} r="5" fill={pink} />
        <text x="154" y={y - 14}>
          G
        </text>
        <path
          d={`M154 ${y}v46`}
          stroke={pink}
          strokeWidth="2"
          markerEnd={arrow}
        />
        <text x="68" y={y + 33}>
          무게
        </text>
        {[
          [130, left],
          [178, right],
        ].map(([x, n], i) => (
          <g key={i}>
            {n !== 0 && (
              <path
                d={`M${x} 186v${-n! * 0.125}`}
                stroke={n! > 0 ? blue : pink}
                strokeWidth="2"
                strokeDasharray={n! < 0 ? "3 2" : undefined}
                markerEnd={arrow}
              />
            )}
            <text x={i ? 239 : 63} y="66">
              {i ? "B" : "A"} {svgNum(n!)} N
            </text>
          </g>
        ))}
        {a > 0 && (
          <path
            d={`M154 186h-${friction * 0.4}`}
            stroke={teal}
            strokeWidth="2"
            markerEnd={arrow}
          />
        )}
        <text x="154" y="220">
          왼쪽 마찰력 합계 {friction} N
        </text>
      </svg>
      <div role="status">
        {label}
        <br />
        들림 한계 {svgNum(tip)} · 미끄럼 한계 {slip} m/s²
        <br />
        {a > limit
          ? "두 발로 버틸 수 없습니다. 점선은 필요한 힘이 아래로 향한다는 뜻입니다."
          : a === limit
            ? tip < slip
              ? "A가 막 뜨기 시작합니다."
              : "미끄러지기 직전입니다."
            : "두 발이 바닥을 누릅니다."}
      </div>
    </RebuiltFigure>
  )
}

export function ElbowLab() {
  const [angle, setAngle] = useState("0")
  const [alpha, setAlpha] = useState("2")
  const id = useId()
  const { c, s, fx, fy, t1, t2 } = elbowLoads(Number(angle), Number(alpha))
  const label = "τ₁ " + t1.toFixed(2) + " · τ₂ " + t2.toFixed(2) + " N·m"
  const arrow = "url(#" + id + ")"
  const x = 144 + 51 * c,
    y = 190 - 51 * s
  return (
    <RebuiltFigure
      label="두 링크에 필요한 토크"
      title="팔을 굽히면 어깨의 부담은 어떻게 바뀔까요?"
      source={{
        name: "Lynch와 Park, Modern Robotics 8.3절 순방향과 역방향 계산",
        href: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-3-newton-euler-inverse-dynamics/",
      }}
      note="일반적인 열린 사슬을 수평면에 놓인 두 막대로 줄였습니다. 각 막대의 길이, 질량과 가속도는 이 수업의 값입니다."
    >
      <Choices
        label="팔꿈치 각도 (°)"
        options={options([0, 30, 60, 90])}
        value={angle}
        onChange={setAngle}
      />
      <Choices
        label="상대 각가속도 (rad/s²)"
        options={options([-2, 0, 2])}
        value={alpha}
        onChange={setAlpha}
      />
      <svg
        viewBox="0 0 308 250"
        style={frame}
        role="img"
        aria-label={label}
        fill="currentColor"
        fontSize={14}
        textAnchor="middle"
      >
        <Head id={id} />
        <text x="154" y="19">
          질량중심에 그린 알짜힘 (N)
        </text>
        <path
          d="M42 190H144"
          stroke={blue}
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d={`M144 190L${svgNum(144 + 102 * c)} ${svgNum(190 - 102 * s)}`}
          stroke={teal}
          strokeWidth="11"
          strokeLinecap="round"
        />
        <circle cx="42" cy="190" r="8" />
        <circle cx="144" cy="190" r="8" />
        <path
          d="M93 190v-24"
          stroke={pink}
          strokeWidth="2.5"
          markerEnd={arrow}
        />
        <text x="74" y="155">
          1.5
        </text>
        <path
          d={`M${svgNum(x)} ${svgNum(y)}l${svgNum(fx * 16)} ${svgNum(-fy * 16)}`}
          stroke={pink}
          strokeWidth="2.5"
          markerEnd={arrow}
        />
        <text x="43" y="218">
          어깨
        </text>
        <text x="144" y="218">
          팔꿈치
        </text>
        <text x="154" y="242">
          둘째 힘 ({fx === 0 ? "0" : fx.toFixed(2)}, {fy.toFixed(2)}) N
        </text>
      </svg>
      <div role="status">{label}</div>
    </RebuiltFigure>
  )
}
