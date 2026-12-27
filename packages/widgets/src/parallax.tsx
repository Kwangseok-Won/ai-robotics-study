"use client"

import { useId, useState } from "react"
import { parallax } from "@workspace/kinematics/parallax"
import { Choices, RangeField, Values, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum } from "./svg-number"

export function ParallaxLab() {
  const id = useId()
  const [star, setStar] = useState(false)
  const [p, setP] = useState(30)
  const [tenths, setTenths] = useState(1)
  const { depth, parsecs } = parallax(star ? tenths : p, star)
  // Enlarge the angle in the sky diagram. Never use this for the readout.
  const angle = ((star ? 10 + 3 * tenths : p) * Math.PI) / 180
  const dy = 138
  const dx = dy * Math.tan(angle)
  const x = svgNum(176 - dx),
    y = svgNum(176 + dx)
  const half = star ? fmt(tenths / 10, 1) + "″" : p + "°"
  const full = star ? fmt(tenths / 5, 1) + "″" : 2 * p + "°"
  return (
    <RebuiltFigure
      label="두 관측점과 시차"
      title="같은 기준선에서 대상이 멀어지면?"
      source={{
        href: "https://openstax.org/books/astronomy-2e/pages/19-2-surveying-the-stars",
        name: "OpenStax Astronomy 2e 19.2절 그림 19.4와 19.6",
      }}
      note="대상이 기준선의 수직이등분선 위에 있는 예로 다시 그렸습니다. 그림 높이는 화면에 맞췄습니다. 별의 각도는 차이를 보이도록 과장했습니다."
    >
      <Choices
        label="관측 대상"
        value={star ? "sky" : "river"}
        options={[
          { value: "river", label: "강 건너 나무" },
          { value: "sky", label: "가까운 별" },
        ]}
        onChange={(v) => setStar(v === "sky")}
      />
      <svg
        role="img"
        aria-label={
          (star
            ? "지구 궤도의 두 끝에서 가까운 별을"
            : "강가의 두 자리에서 나무를") +
          " 향한 두 시선 사이의 각은 " +
          full
        }
        viewBox="0 0 352 238"
        style={{
          display: "block",
          width: "100%",
          maxWidth: 460,
          margin: "auto",
        }}
      >
        <rect
          width="352"
          height="238"
          rx="12"
          fill={star ? "var(--study-blue-soft)" : "var(--study-green-soft)"}
        />
        {star ? (
          <g fill="var(--study-line)">
            {[
              [30, 25],
              [83, 47],
              [126, 16],
              [220, 12],
              [266, 43],
              [305, 16],
            ].map(([a, b]) => (
              <circle key={a} cx={a} cy={b} r="3" />
            ))}
            <ellipse
              cx="176"
              cy="182"
              rx={svgNum(dx)}
              ry="20"
              stroke="var(--study-line)"
              fill="none"
            />
          </g>
        ) : (
          <>
            <path
              d="M0 80 Q 80 60 176 79 T352 79 V143 Q250 165 176 142 T0 140Z"
              fill="var(--study-blue-soft)"
            />
            <text x="12" y="114" fill="var(--study-blue)" fontSize="15">
              강
            </text>
          </>
        )}
        <g strokeWidth="2.5" fill="none">
          <path
            d="M176 44 V182"
            stroke="var(--study-muted)"
            strokeDasharray="4 4"
          />
          <path d={`M${x} 182 L176 44 L${y} 182`} stroke="var(--study-blue)" />
          <path d={`M${x} 182 H${y}`} stroke="var(--study-green)" />
          <path
            d={`M176 44 V90 A46 46 0 0 0 ${svgNum(176 + 46 * Math.sin(angle))} ${svgNum(44 + 46 * Math.cos(angle))}Z`}
            stroke="var(--study-orange)"
            fill="var(--study-orange)"
          />
        </g>
        {star ? (
          <path
            d="M176 10 l4 10 11 1 -9 7 3 11 -9 -6 -9 6 3 -11 -9 -7 11 -1Z"
            fill="var(--study-orange)"
          />
        ) : (
          <>
            <path d="M176 24V44" stroke="var(--study-orange)" strokeWidth="6" />
            <circle cx="176" cy="19" r="14" fill="var(--study-green)" />
          </>
        )}
        <circle cx={x} cy="182" r="6" fill="var(--study-blue)" />
        <circle cx={y} cy="182" r="6" fill="var(--study-blue)" />
        <circle
          cx="176"
          cy="182"
          r={star ? 8 : 4}
          fill={star ? "var(--study-orange)" : "var(--study-green)"}
        />
        <g textAnchor="middle" fontSize="15" fill="var(--study-ink)">
          <text x="106" y="39">
            {star ? "가까운 별" : "나무 C"}
          </text>
          <text x="241" y="71" fill="var(--study-orange)">
            p = {half}
          </text>
          <text x={x} y="204">
            A
          </text>
          <text x={y} y="204">
            B
          </text>
          <text x="176" y="168">
            {star ? "태양" : "M"}
          </text>
          <text x="176" y="226">
            {star ? "지구의 두 위치 · 2 AU" : "관측점 사이 · 2 m"}
          </text>
        </g>
      </svg>
      <RangeField
        id={id}
        label={star ? "연주시차 p" : "두 시선 사이 각의 절반 p"}
        min={star ? 1 : 10}
        max={star ? 10 : 45}
        step={1}
        value={star ? tenths : p}
        display={half}
        onChange={star ? setTenths : setP}
      />
      <div aria-live="polite">
        <Values
          items={[
            ["두 시선 사이의 각", full],
            [
              star ? "태양에서 별까지" : "중점에서 나무까지",
              star ? fmt(parsecs, 2) + " pc" : fmt(depth, 2) + " m",
            ],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}
