"use client"

import { useId, useState } from "react"
import { trigCircle } from "@workspace/kinematics/trig-circle"
import { Choices, RangeField, Values, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const xy = (x: number, y: number): [number, number] => [
  163 + 61 * x,
  163 - 61 * y,
]
const origin = xy(0, 0)
const choices = [30, 90, 150, 210, 330].map((deg) => ({
  value: String(deg),
  label: deg + "°",
}))

// Step through counterclockwise angles, including both ends at 360°.
const arc = Array.from({ length: 121 }, (_, i) => {
  const a = (i * Math.PI) / 60
  return xy(Math.cos(a), Math.sin(a))
})

export function TrigCircleLab() {
  const id = useId()
  const [degrees, setDegrees] = useState(30)
  const [radius, setRadius] = useState(2)
  const q = trigCircle(degrees, radius)
  const tip = xy(q.x, q.y),
    foot = xy(q.x, 0),
    unit = xy(q.cos, q.sin)
  const mirror = xy(q.cos, -q.sin)
  const bearing =
    q.bearingDeg === null ? "방향 없음" : fmt(q.bearingDeg, 0) + "°"
  const coordinates = "(" + fmt(q.x, 3) + ", " + fmt(q.y, 3) + ") m"
  const atThirty = degrees === 30 || degrees === 330
  const sx = Math.sign(q.x),
    sy = Math.sign(q.y)
  return (
    <RebuiltFigure
      label="단위원과 로봇 팔의 직각삼각형"
      title="각도가 달라도 높이가 같을까요?"
      source={{
        name: "OpenStax Precalculus 2e 5.2절 그림 2, 3, 11, 12",
        href: "https://openstax.org/books/precalculus-2e/pages/5-2-unit-circle-sine-and-cosine-functions#Figure_05_02_002",
      }}
      note="단위원의 호와 좌표, 위아래 30° 삼각형을 계산해 그렸습니다. 팔의 길이는 수업에서 정했습니다."
    >
      <Choices
        label="각도"
        value={String(degrees)}
        options={choices}
        onChange={(value) => setDegrees(Number(value))}
      />
      <svg
        role="img"
        aria-label={
          degrees +
          "°로 돌린 길이 " +
          radius +
          " m인 팔의 끝점 " +
          coordinates +
          ", 좌표로 읽은 방향 " +
          bearing
        }
        viewBox="0 0 326 326"
        style={{
          width: "100%",
          maxWidth: 420,
          display: "block",
          margin: "auto",
        }}
      >
        <rect width="326" height="326" rx="14" fill="var(--study-panel)" />
        <circle
          {...svgCircle(origin, 122)}
          fill="var(--study-panel)"
          stroke="var(--study-grid)"
        />
        <circle
          {...svgCircle(origin, 61)}
          fill="var(--study-bg)"
          stroke="var(--study-violet)"
          strokeWidth="1.5"
        />
        <g textAnchor="middle" fill="var(--study-muted)" fontSize={14}>
          <text x="270" y="42">
            Ⅰ
          </text>
          <text x="56" y="42">
            Ⅱ
          </text>
          <text x="56" y="295">
            Ⅲ
          </text>
          <text x="270" y="295">
            Ⅳ
          </text>
          <text x="306" y="155">
            +x
          </text>
          <text x="178" y="21">
            +y
          </text>
        </g>
        <g stroke="var(--study-line)">
          <line {...svgLine(xy(-2.35, 0), xy(2.35, 0))} />
          <line {...svgLine(xy(0, -2.35), xy(0, 2.35))} />
          {[-2, -1, 1, 2].map((i) => (
            <g key={i}>
              <line {...svgLine(xy(i, -0.07), xy(i, 0.07))} />
              <line {...svgLine(xy(-0.07, i), xy(0.07, i))} />
            </g>
          ))}
        </g>
        <polygon
          points={svgPoints([origin, foot, tip])}
          fill="var(--study-cyan)"
          fillOpacity="0.18"
        />
        {atThirty && (
          <polygon
            points={svgPoints([origin, unit, mirror])}
            stroke="var(--study-line)"
            strokeDasharray="4 3"
            strokeWidth="1.5"
            fill="var(--study-violet)"
            fillOpacity=".13"
          />
        )}
        <line
          {...svgLine(origin, unit)}
          stroke="var(--study-violet)"
          strokeDasharray="4 3"
        />
        <polyline
          points={svgPoints(arc.slice(0, 1 + degrees / 3))}
          strokeWidth={4}
          stroke="var(--study-violet)"
          fill="none"
        />
        <line
          {...svgLine(origin, foot)}
          stroke="var(--study-blue)"
          strokeWidth={5}
        />
        <line
          {...svgLine(foot, tip)}
          stroke="var(--study-orange)"
          strokeWidth={5}
        />
        {sx !== 0 && sy !== 0 && (
          <polyline
            points={svgPoints([
              xy(q.x - 0.1 * sx, 0),
              xy(q.x - 0.1 * sx, 0.1 * sy),
              xy(q.x, 0.1 * sy),
            ])}
            stroke="var(--study-muted)"
            fill="none"
          />
        )}
        <line
          {...svgLine(origin, tip)}
          stroke="var(--study-ink)"
          strokeWidth={sx && sy ? 4 : 2}
          strokeLinecap="round"
        />
        <circle {...svgCircle(origin, 4.5)} fill="var(--study-ink)" />
        <circle
          {...svgCircle(unit, 4)}
          fill="var(--study-violet)"
          stroke="var(--study-bg)"
        />
        <circle
          {...svgCircle(tip, 7)}
          fill="none"
          stroke="var(--study-cyan)"
          strokeWidth="3"
        />
        <g fontSize={13} fill="var(--study-muted)">
          <text x={12} y={315}>
            한 칸 1 m
          </text>
          <text x={314} y={315} textAnchor="end">
            {degrees}°
          </text>
        </g>
      </svg>
      <p>
        파란 선은 가로, 주황 선은 세로입니다. 보라 점은 반지름 1인 원 위의
        방향을, 초록 고리는 팔 끝을 표시합니다. 보라색 호는 +x축에서 출발합니다.
      </p>
      <RangeField
        id={id + "-angle"}
        label="회전각 θ"
        min={0}
        max={360}
        step={15}
        value={degrees}
        display={degrees + "°"}
        onChange={setDegrees}
      />
      <RangeField
        id={id + "-length"}
        label="팔 길이 r"
        min={0}
        max={2}
        step={0.5}
        value={radius}
        display={radius + " m"}
        onChange={setRadius}
      />
      <div aria-live="polite">
        <Values
          items={[
            [
              "회전각과 팔 끝의 이동 거리",
              fmt(q.angle, 3) + " rad · " + fmt(q.arc, 3) + " m",
            ],
            [
              "단위원 (cos θ, sin θ)",
              "(" + fmt(q.cos, 3) + ", " + fmt(q.sin, 3) + ")",
            ],
            ["팔 끝 (x, y)", coordinates],
            ["tan θ", q.tan === null ? "정의되지 않음" : fmt(q.tan, 3)],
            ["arcsin(sin θ)", fmt(q.asinDeg, 0) + "°"],
            ["atan2(y, x)", bearing],
          ]}
        />
        {radius === 0 ? (
          <p>
            팔 끝이 원점에 있습니다. 보라 점은 설정한 각도를 보여 주지만, 원점의
            좌표만으로는 방향을 알 수 없습니다.
          </p>
        ) : (
          atThirty && (
            <p>
              보라색 점선을 따라 반대편 높이까지 이어 보세요. 위아래 두
              직각삼각형을 붙이면 정삼각형이 됩니다.
            </p>
          )
        )}
      </div>
    </RebuiltFigure>
  )
}
