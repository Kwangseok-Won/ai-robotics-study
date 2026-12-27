"use client"

import { useId, useState } from "react"
import { velocityEllipse } from "@workspace/kinematics/velocity-ellipse"
import { Choices, DEG, fmt, RangeField } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Pair = [number, number]
type Shape = ReturnType<typeof velocityEllipse>
const poses = [0, 30, 45, 90, 135, 180].map((b) => ({
  value: String(b),
  label: b + "°",
}))
const corners: Pair[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
]
const pair = ([x, y]: Pair) => `(${fmt(x, 3)}, ${fmt(y, 3)})`
const curve = "var(--fr-normal)"
const sample = "var(--fr-stick)"

function Plot({
  vector,
  shape,
  square,
}: {
  vector: Pair
  shape?: Shape
  square: boolean
}) {
  // One metre per second always takes the same screen distance, even at rank one.
  const scale = shape ? 38 : 94
  const project = ([x, y]: Pair): Pair => [
    svgNum(120 + x * scale),
    svgNum(120 - y * scale),
  ]
  const map = (p: Pair): Pair => {
    if (!shape) return p
    const [[a, b], [c, d]] = shape.point
    return [a * p[0] + b * p[1], c * p[0] + d * p[1]]
  }
  const radius = svgNum(scale * (shape?.major ?? 1))
  const minor = svgNum(scale * (shape?.minor ?? 1))
  const angle = svgNum(-(shape?.angle ?? 0) / DEG)
  const title = shape ? "끝점 속도 (ẋ, ẏ)" : "joint 속도 (u, v)"
  const unit = shape ? "m/s" : "rad/s"
  return (
    <div className="plot">
      <b>{title}</b>
      <svg
        viewBox="0 0 240 240"
        role="img"
        aria-label={`${title} ${pair(vector)} ${unit}. ${!shape ? "단위원" : shape.rank === 1 ? "선분" : "타원"} 위의 점입니다.`}
      >
        <path
          d="M6 120H234M120 6V234"
          stroke="var(--fr-muted)"
          strokeWidth="1.8"
        />
        {(shape ? [-2, -1, 1, 2] : [-1, 1]).map((n) => (
          <path
            key={n}
            d={`M${120 + n * scale} 114v12 M114 ${120 - n * scale}h12`}
            stroke="var(--fr-muted)"
            strokeWidth="2"
          />
        ))}
        {square && (
          <polygon
            points={svgPoints(corners.map((p) => project(map(p))))}
            fill="none"
            stroke="var(--fr-tangent)"
            strokeWidth="3.5"
            strokeDasharray="7 5"
          />
        )}
        <g transform={`translate(120 120) rotate(${angle})`}>
          {shape?.rank === 1 ? (
            <line x1={-radius} x2={radius} stroke={curve} strokeWidth="5" />
          ) : (
            <ellipse
              rx={radius}
              ry={minor}
              fill={curve}
              fillOpacity=".09"
              stroke={curve}
              strokeWidth="3"
            />
          )}
          {shape?.rank === 2 && (
            <path
              d={`M${-radius} 0H${radius} M0 ${-minor}V${minor}`}
              stroke={curve}
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          )}
        </g>
        <line
          {...svgLine([120, 120], project(vector))}
          stroke={sample}
          strokeWidth="4"
        />
        <circle
          {...svgCircle(project(vector), 8)}
          fill={sample}
          stroke="var(--fr-surface)"
          strokeWidth="2"
        />
      </svg>
      <strong>{pair(vector)}</strong>
      <div>한 눈금 1 {unit}</div>
      <style jsx>{`
        .plot {
          text-align: center;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 17rem;
          margin: auto;
        }
        strong {
          color: var(--fr-stick);
          font-size: 0.87rem;
          word-break: normal;
        }
      `}</style>
    </div>
  )
}

export function Manipulability() {
  const id = useId()
  const [b, setB] = useState(90)
  const [t, setT] = useState(0)
  const [square, setSquare] = useState(false)
  const shape = velocityEllipse(b, t)
  return (
    <RebuiltFigure
      label="joint 속도와 끝점 속도의 대응"
      title="어느 자세에서 끝점 속도가 한 직선에 놓일까요?"
      source={{
        name: "Modern Robotics 2017년 5월 공개본 173쪽 그림 5.2",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=191",
      }}
      note={
        <>
          <a href="https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=192">
            174쪽 그림 5.3
          </a>
          의 타원도 비교합니다. 수업에서는 첫 joint를 0°로 두고 링크 길이를 1
          m와 0.8 m로 정했습니다.
        </>
      }
    >
      <div className="lab">
        <Choices
          label="자세"
          value={String(b)}
          options={poses}
          onChange={(v) => setB(Number(v))}
        />
        <div className="plots">
          <Plot
            vector={[Math.cos(t * DEG), Math.sin(t * DEG)]}
            square={square}
          />
          <Plot vector={shape.velocity} square={square} shape={shape} />
        </div>
        <RangeField
          id={id + "b"}
          label="팔꿈치 θ₂"
          value={b}
          min={0}
          max={180}
          step={1}
          display={b + "°"}
          onChange={setB}
        />
        <RangeField
          id={id + "t"}
          label="방향 t"
          value={t}
          min={0}
          max={360}
          step={1}
          display={t + "°"}
          onChange={setT}
        />
        <label className="switch">
          <input
            type="checkbox"
            checked={square}
            onChange={(e) => setSquare(e.target.checked)}
          />
          정사각형도 표시
        </label>
        {square && (
          <p>
            주황색 점선은 u와 v를 각각 −1 rad/s에서 1 rad/s까지 허용할 때의
            경계입니다.{" "}
            {shape.rank === 1
              ? "두 영역의 끝점 속도가 모두 한 직선 위에 놓입니다."
              : "정사각형의 네 꼭짓점은 평행사변형의 네 꼭짓점에 대응합니다."}{" "}
            joint 속도 쪽 초록색 점은 계속 단위원을 따릅니다.
          </p>
        )}
        <div className="values">
          <b>랭크(rank) {shape.rank}</b>
          <span>넓이 배율 {fmt(shape.areaFactor, 3)}</span>
          <span>긴 반축 {fmt(shape.major, 3)} m/s</span>
          <span>짧은 반축 {fmt(shape.minor, 3)} m/s</span>
        </div>
        <p>
          {shape.rank === 1
            ? "두 링크가 한 직선에 놓였습니다. t를 돌려도 끝점의 x 속도는 0입니다."
            : "팔꿈치를 그대로 두고 t를 돌리세요. 단위원의 초록색 점을 입력하면 타원 위의 초록색 점이 나옵니다. 파란 점선은 타원의 긴 축과 짧은 축입니다."}
        </p>
      </div>
      <style jsx>{`
        .lab {
          font-variant-numeric: tabular-nums;
        }
        .lab :global(.choice) {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0.35rem;
        }
        .lab :global(.field) {
          grid-template-columns: 4.5rem minmax(0, 1fr) 3rem;
        }
        .lab :global(.field label) {
          grid-column: auto;
        }
        .lab :global(input[type="range"]) {
          min-height: 2.75rem;
        }
        .plots,
        .values {
          display: grid;
          gap: 0.65rem;
          margin: 0.7rem 0;
        }
        .values {
          background: var(--fr-gap);
          padding: 0.65rem;
          border-radius: 0.4rem;
        }
        .switch {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          min-height: 2.75rem;
          cursor: pointer;
        }
        .switch input {
          accent-color: var(--fr-tangent);
          width: 1.1rem;
          height: 1.1rem;
          margin: 0;
        }
        p {
          margin: 0.4rem 0;
        }
        @container (min-width: 260px) {
          .plots {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container (min-width: 350px) {
          .values {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
