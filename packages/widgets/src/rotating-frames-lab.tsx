"use client"

import { useId, useState } from "react"
import { railMotion } from "@workspace/kinematics/rotating-frames"
import { Choices } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum } from "./svg-number"

const options = ["-1", "0", "1"].map((value) => ({ value, label: value }))

function RailDiagram() {
  const [speed, setSpeed] = useState("1")
  const [rate, setRate] = useState("1")
  const marker = useId()
  const motion = railMotion(Number(speed), Number(rate))
  const label = `월드 속도 (${motion.radialSpeed}, ${motion.transverseSpeed}) m/s · 월드 가속도 (${motion.radial}, ${motion.transverse}) m/s²`
  const arrows = [
    {
      name: "velocity",
      y: 72,
      u: motion.radialSpeed,
      v: motion.transverseSpeed,
      color: "var(--fr-accent)",
    },
    {
      name: "acceleration",
      y: 222,
      u: motion.radial,
      v: motion.transverse,
      color: "var(--fr-force)",
    },
  ]
  return (
    <RebuiltFigure
      label="회전 레일의 가속도"
      title="레일이 미는 방향은 언제 뒤집힐까요?"
      source={{
        name: "MIT 2.003SC 강의 4, 사탕 발사기 예제 녹취록 12쪽부터 15쪽",
        href: "https://ocw.mit.edu/courses/2-003sc-engineering-dynamics-fall-2011/009aa15348fd7fa7c277418e7e9ec93e_iMz0LiqjFmE.pdf#page=12",
      }}
      note="강의에서는 사탕이 관 속에서 자유롭게 미끄러집니다. 여기서는 모터가 슬라이더의 속도를 제어합니다. 회전축에서 2 m 떨어진 순간의 값으로 그렸습니다."
    >
      <Choices
        label="상대 속도 (m/s)"
        value={speed}
        onChange={setSpeed}
        options={options}
      />
      <Choices
        label="각속도 (rad/s)"
        value={rate}
        onChange={setRate}
        options={options}
      />
      <svg
        viewBox="0 0 312 292"
        fill="currentColor"
        fontSize="14"
        role="img"
        aria-label={label}
        style={{
          display: "block",
          width: "100%",
          maxWidth: 420,
          margin: "auto",
        }}
      >
        <path d="M6 146H306" stroke="var(--fr-border)" />
        {arrows.map(({ name, y, u, v, color }) => {
          const x2 = svgNum(200 + 27 * u),
            y2 = svgNum(y - 27 * v)
          const id = marker + name
          return (
            <g key={name}>
              <defs>
                <marker
                  id={id}
                  markerWidth="9"
                  markerHeight="9"
                  markerUnits="userSpaceOnUse"
                  refX="8"
                  refY="4.5"
                  orient="auto"
                >
                  <path d="M0 0L9 4.5L0 9Z" fill={color} />
                </marker>
              </defs>
              <text x="12" y={y - 42} fill={color} fontWeight="600">
                {name === "velocity" ? "속도 (m/s)" : "가속도 (m/s²)"}
              </text>
              <rect
                x="38"
                y={y - 6}
                width="246"
                height="12"
                fill="var(--fr-muted)"
                opacity=".19"
                rx="5"
              />
              <circle cx="38" cy={y} r="5" />
              <text x="29" y={y + 27}>
                O
              </text>
              <text x="96" y={y + 27}>
                2 m
              </text>
              <text x="267" y={y + 27}>
                +x
              </text>
              <rect
                x="192"
                y={y - 8}
                width="16"
                height="16"
                rx="3"
                fill={color}
                opacity=".32"
              />
              <circle cx="200" cy={y} r="3.5" fill={color} />
              <text x="238" y={y - 18}>
                P
              </text>
              {u !== 0 && v !== 0 && (
                <path
                  d={`M200 ${y}H${x2}V${y2}`}
                  stroke={color}
                  strokeDasharray="4 3"
                  fill="none"
                  strokeWidth="1.5"
                />
              )}
              {u === 0 && v === 0 ? (
                <text x="188" y={y - 18}>
                  0
                </text>
              ) : (
                <line
                  x1="200"
                  y1={y}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth="3"
                  markerEnd={`url(#${id})`}
                />
              )}
            </g>
          )
        })}
      </svg>
      <div role="status">
        {label}
        <br />
        구심 성분 {motion.centripetal} m/s² · 코리올리 성분 {motion.coriolis}{" "}
        m/s²
      </div>
      <p>
        위쪽이 +y입니다. 점선은 화살표의 가로와 세로 성분입니다. 레일을 따라
        바깥쪽으로 움직이면 상대 속도가 양수입니다.
      </p>
    </RebuiltFigure>
  )
}
function BasisDiagram() {
  const [theta, setTheta] = useState("0")
  const q = (Number(theta) * Math.PI) / 180
  const c = svgNum(Math.cos(q)),
    s = svgNum(Math.sin(q))
  const label = `반지름 방향 (${c}, ${s}) · 접선 방향 (${-s}, ${c})`
  const tip = useId()
  return (
    <RebuiltFigure
      label="회전축과 두 단위벡터"
      title="회전하는 축의 화살표 끝은 어느 쪽으로 움직일까요?"
      source={{
        name: "MIT 2.032 강의 7, 강의 노트 3쪽의 이동 좌표계",
        href: "https://ocw.mit.edu/courses/2-032-dynamics-fall-2004/f448dbceb480502ba767ba96937f4f33_session_7.pdf#page=3",
      }}
      note="강체에 붙은 축을 평면 위에 그리고 회전축의 위치를 고정했습니다. 각도는 수업에서 정했습니다."
    >
      <Choices
        label="레일의 각도"
        value={theta}
        onChange={setTheta}
        options={["0", "45", "90"].map((value) => ({
          value,
          label: value + "°",
        }))}
      />
      <svg
        role="img"
        aria-label={label}
        viewBox="0 0 310 196"
        fill="currentColor"
        fontSize="15"
        style={{
          display: "block",
          width: "100%",
          maxWidth: 430,
          margin: "auto",
        }}
      >
        <defs>
          <marker
            id={tip}
            markerWidth="9"
            markerHeight="9"
            refX="8"
            refY="4.5"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M0 0L9 4.5L0 9Z" fill="currentColor" />
          </marker>
        </defs>
        <path
          d="M12 150H298 M155 178V10 M55 150A100 100 0 0 1 255 150"
          stroke="var(--fr-muted)"
          strokeDasharray="3 3"
          fill="none"
        />
        <text x="282" y="171">
          x
        </text>
        <text x="166" y="18">
          y
        </text>
        <text x="148" y="173">
          O
        </text>
        {[
          [c, s],
          [-s, c],
        ].map(([x, y], i) => (
          <g key={i}>
            <line
              x1="155"
              y1="150"
              x2={svgNum(155 + 100 * x!)}
              y2={svgNum(150 - 100 * y!)}
              stroke={i ? "var(--fr-force)" : "var(--fr-accent)"}
              strokeWidth="3"
              markerEnd={`url(#${tip})`}
            />
            <text
              x={svgNum(155 + 119 * x!)}
              y={svgNum(155 - 119 * y!)}
              textAnchor="middle"
            >
              {i ? "eθ" : "er"}
            </text>
          </g>
        ))}
        <circle cx="155" cy="150" r="4" />
      </svg>
      <div role="status">{label}</div>
    </RebuiltFigure>
  )
}

export function RotatingFramesLab({ basis = false }: { basis?: boolean }) {
  return basis ? <BasisDiagram /> : <RailDiagram />
}
