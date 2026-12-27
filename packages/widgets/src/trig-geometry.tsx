"use client"

import { useId, useState } from "react"
import type { Vec2 } from "@workspace/kinematics"
import { DEG, fmt, RadioChoices, RangeField, Values } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const background = {
  display: "block",
  width: "100%",
  maxWidth: 435,
  margin: "0.7rem auto",
  background: "var(--study-panel)",
  borderRadius: 10,
}
const ink = "var(--study-ink)"
const blue = "var(--study-blue)"
const red = "var(--study-orange)"
const green = "var(--study-green)"

type Vertex = "A" | "B" | "C"
const vertices: Vertex[] = ["A", "B", "C"]
// Metres in the 3-4-5 workspace, with the origin at the right angle.
// I=(1,1) projects onto the hypotenuse 3x+4y=12 at (1.6,1.8).
const point = (x: number, y: number): Vec2 => [55 + 55 * x, 193 - 55 * y]
const center = point(1, 1)
const footAB = point(1.6, 1.8)
const footBC = point(0, 1)
const footCA = point(1, 0)
const corners = {
  A: { at: point(4, 0), feet: [footCA, footAB], side: 3, color: blue },
  B: { at: point(0, 3), feet: [footAB, footBC], side: 4, color: red },
  C: { at: point(0, 0), feet: [footBC, footCA], side: 5, color: green },
} as const

export function tangentPair(vertex: Vertex) {
  const { at, feet, side, color } = corners[vertex]
  const s = (corners.A.side + corners.B.side + corners.C.side) / 2
  const radius = (3 * 4) / 2 / s
  const segment = s - side
  const cot = segment / radius
  return {
    at,
    feet,
    color,
    segment,
    cot,
    angle: (2 * Math.atan2(radius, segment)) / DEG,
  }
}

function Incircle() {
  const [vertex, setVertex] = useState<Vertex>("A")
  const { at, feet, segment, cot, angle, color } = tangentPair(vertex)
  return (
    <RebuiltFigure
      title="꼭짓점에서 양쪽 접점까지 재기"
      label="삼각형의 내접원과 세 쌍의 접선"
      source={{
        name: "영문 위키백과, Law of cotangents의 증명",
        href: "https://en.wikipedia.org/w/index.php?title=Law_of_cotangents&oldid=1364817618#Proof",
      }}
      note="원문의 두 도해를 변이 3 m, 4 m, 5 m인 작업 구역으로 옮겼습니다. 변 옆의 숫자는 접점까지의 거리입니다. 단위는 m입니다."
    >
      <RadioChoices
        name={useId()}
        label="꼭짓점"
        value={vertex}
        onChange={setVertex}
        options={vertices.map((v) => ({ value: v, label: v }))}
      />
      <svg
        style={background}
        viewBox="0 0 320 231"
        role="img"
        aria-label={
          vertex +
          "에서 두 접점까지의 거리는 각각 " +
          segment +
          " m입니다. 중심 I에서 각 접점까지는 1 m입니다."
        }
      >
        <g textAnchor="middle" fontSize="16" fill={ink} fontWeight="600">
          <circle
            {...svgCircle(center, 55)}
            fill="var(--study-bg)"
            stroke={ink}
            strokeWidth="1.6"
          />
          <polygon
            points={svgPoints([at, feet[0], center, feet[1]])}
            fill={color}
            fillOpacity=".12"
          />
          {vertices.map((v) => {
            const pair = tangentPair(v)
            return (
              <g key={v}>
                <line
                  {...svgLine(pair.at, center)}
                  stroke={v === vertex ? pair.color : "var(--study-border)"}
                  strokeWidth={v === vertex ? 2.4 : 1.3}
                  strokeDasharray="5 4"
                />
                {pair.feet.map((p, i) => (
                  <line
                    key={i}
                    {...svgLine(pair.at, p)}
                    stroke={pair.color}
                    strokeWidth={v === vertex ? 5 : 2.5}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            )
          })}
          {[footAB, footBC, footCA].map((p, i) => (
            <g key={i}>
              <line
                {...svgLine(center, p)}
                stroke={feet.includes(p) ? color : "var(--study-border)"}
                strokeWidth={feet.includes(p) ? 2.5 : 1.4}
              />
              <circle {...svgCircle(p, 4)} fill={ink} />
            </g>
          ))}
          <path
            d="M55 128H65V138 M120 193V183H110 M151 100L145 108L137 102"
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
          />
          <circle
            {...svgCircle(center, 10)}
            fill="var(--study-bg)"
            stroke={ink}
          />
          <text x={110} y={144}>
            I
          </text>
          <g fill={blue}>
            <text x={292} y={199}>
              A
            </text>
            <text x={194} y={217}>
              3
            </text>
            <text x={219} y={136}>
              3
            </text>
          </g>
          <g fill={red}>
            <text x={40} y={25}>
              B
            </text>
            <text x={38} y={88}>
              2
            </text>
            <text x={109} y={51}>
              2
            </text>
          </g>
          <g fill={green}>
            <text x={39} y={213}>
              C
            </text>
            <text x={38} y={171}>
              1
            </text>
            <text x={82} y={217}>
              1
            </text>
          </g>
        </g>
      </svg>
      <Values
        items={[
          ["두 접선의 길이", segment + " m씩"],
          ["cot(" + vertex + "/2)", segment + " ÷ 1 = " + cot],
          ["각 " + vertex, fmt(angle) + "°"],
        ]}
      />
    </RebuiltFigure>
  )
}

// P=(0,0), O=(5,0), R=3. The half-chord comes from the perpendicular
// distance between O and the secant. The UI limits the tilt to 0..30°.
export function secantDistances(tilt: number) {
  const angle = tilt * DEG
  const along = 5 * Math.cos(angle)
  const halfChord = Math.sqrt(9 - (5 * Math.sin(angle)) ** 2)
  return { near: along - halfChord, far: along + halfChord }
}

function Secant() {
  const [tilt, setTilt] = useState(0)
  const { near, far } = secantDistances(tilt)
  const P: Vec2 = [30, 123]
  const O: Vec2 = [190, 123]
  // OT is perpendicular to PT. The legs at P have ratio 3:4.
  const T: Vec2 = [132.4, 46.2]
  const along = (d: number): Vec2 => [
    P[0] + 32 * d * Math.cos(tilt * DEG),
    P[1] + 32 * d * Math.sin(tilt * DEG),
  ]
  const g1 = along(near),
    g2 = along(far)
  return (
    <RebuiltFigure
      title="secant를 기울여도 두 거리의 곱은 같습니다"
      label="원 바깥에서 그은 접선과 secant"
      source={{
        name: "영문 위키백과, 접선과 secant 정리의 닮음 증명",
        href: "https://en.wikipedia.org/w/index.php?title=Tangent%E2%80%93secant_theorem&oldid=1273846552",
      }}
      note="원의 반지름을 3 m, 중심까지의 거리를 5 m로 정했습니다. 실선은 두 거리의 출발점 P에서 뻗고 점선은 닮은 삼각형의 나머지 변입니다."
    >
      <RangeField
        id={useId()}
        label="secant의 기울기 각"
        value={tilt}
        min={0}
        max={30}
        step={1}
        display={tilt + "°"}
        onChange={setTilt}
      />
      <svg
        style={background}
        viewBox="0 0 320 252"
        role="img"
        aria-label={
          "접선의 길이 PT는 4 m입니다. P에서 G₁까지 " +
          fmt(near) +
          " m, G₂까지 " +
          fmt(far) +
          " m입니다."
        }
      >
        <g textAnchor="middle" fontSize="16" fontWeight="600" fill={ink}>
          <circle
            {...svgCircle(O, 96)}
            fill="var(--study-bg)"
            stroke={ink}
            strokeWidth="2"
          />
          <polygon
            points={svgPoints([P, T, g2])}
            fill={blue}
            fillOpacity=".06"
          />
          <polygon
            points={svgPoints([P, T, g1])}
            fill={red}
            fillOpacity=".11"
          />
          <path
            d="M30 123 H190 L132.4 46.2 M122.8 53.4 L130 63 L139.6 55.8"
            fill="none"
            stroke="var(--study-line)"
            strokeWidth="1.5"
          />
          <polyline
            points={svgPoints([g1, T, g2])}
            fill="none"
            stroke={green}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <line {...svgLine(P, T)} stroke={red} strokeWidth="3.5" />
          <line {...svgLine(P, g2)} stroke={blue} strokeWidth="3.5" />
          {[P, T, O, g1, g2].map((p, i) => (
            <circle key={i} {...svgCircle(p, 4)} />
          ))}
          <text x="16" y="128">
            P
          </text>
          <text x="120" y="35">
            T
          </text>
          <text x="203" y="115">
            O
          </text>
          <text x="61" y="81" fill={red}>
            4 m
          </text>
          <text x={svgNum(g1[0] - 18)} y={svgNum(g1[1] + 20)} fill={blue}>
            G₁
          </text>
          <text x={svgNum(g2[0] + 11)} y={svgNum(g2[1] + 21)} fill={blue}>
            G₂
          </text>
        </g>
      </svg>
      <Values
        items={[
          ["PG₁", fmt(near) + " m"],
          ["PG₂", fmt(far) + " m"],
          ["PG₁ × PG₂", fmt(near * far, 0) + " m²"],
          ["PT²", "4² = 16 m²"],
        ]}
      />
    </RebuiltFigure>
  )
}

// Use radians internally for all three angles and the opposite arc.
// This formula applies to convex, non-degenerate spherical triangles.
export function halfSide(A: number, B: number, C: number) {
  const S = (A + B + C) / 2
  const ratio =
    (-Math.cos(S) * Math.cos(S - A)) / (Math.cos(S - B) * Math.cos(S - C))
  return 2 * Math.atan(Math.sqrt(ratio))
}

// Orthographic view tilted north to see the equator and the pole together.
function project(lon: number, lat: number): Vec2 {
  const tilt = 26 * DEG
  return [
    160 + 99 * Math.sin(lon) * Math.cos(lat),
    124 +
      99 *
        (Math.sin(tilt) * Math.cos(lon) * Math.cos(lat) -
          Math.cos(tilt) * Math.sin(lat)),
  ]
}
function arc(pointAt: (s: number) => Vec2) {
  return Array.from({ length: 41 }, (_, i) => pointAt(i / 40))
}

function Sphere() {
  const [longitude, setLongitude] = useState(60)
  const A = longitude * DEG
  const a = halfSide(A, Math.PI / 2, Math.PI / 2)
  const pole = project(0, Math.PI / 2)
  const B = project(-A / 2, 0),
    C = project(A / 2, 0)
  const equator = arc((t) => project((t - 0.5) * A, 0))
  const sides = [
    ...arc((t) => project(-A / 2, (t * Math.PI) / 2)),
    ...arc((t) => project(A / 2, ((1 - t) * Math.PI) / 2)),
  ]
  return (
    <RebuiltFigure
      title="세 각을 알면 적도에서 얼마나 이동할까요?"
      label="북극과 적도 위의 두 지점으로 만든 구면삼각형"
      source={{
        name: "영문 위키백과, Half-side formula의 구면삼각형",
        href: "https://en.wikipedia.org/w/index.php?title=Half-side_formula&oldid=1363251009",
      }}
      note="원문의 구면삼각형을 두 각이 직각인 경우로 그렸습니다. 점선은 구의 중심에서 호의 양 끝으로 향합니다. 길이는 반지름 3 m인 구에서 계산했습니다."
    >
      <RangeField
        id={useId()}
        label="두 지점의 경도 차"
        value={longitude}
        min={30}
        max={120}
        step={15}
        display={longitude + "°"}
        onChange={setLongitude}
      />
      <svg
        style={background}
        viewBox="0 0 320 236"
        role="img"
        aria-label={
          "북극 A에서 두 자오선이 " +
          longitude +
          "°만큼 벌어집니다. 맞은편 적도 위의 호 BC의 중심각은 " +
          fmt(a / DEG, 0) +
          "°입니다."
        }
      >
        <g textAnchor="middle" fontSize="16" fontWeight="600" fill={ink}>
          <circle
            cx="160"
            cy="124"
            r="99"
            fill="var(--study-blue-soft)"
            stroke={ink}
            strokeWidth="1.8"
          />
          <ellipse
            cx="160"
            cy="124"
            rx="99"
            ry={svgNum(99 * Math.sin(26 * DEG))}
            fill="none"
            stroke="var(--study-line)"
            strokeDasharray="4 4"
          />
          <polygon
            points={svgPoints([...sides, ...equator.slice().reverse()])}
            fill={blue}
            fillOpacity=".1"
          />
          <polyline
            points={svgPoints([B, [160, 124], C])}
            fill="none"
            stroke={ink}
            strokeWidth="1.8"
            strokeDasharray="5 3"
          />
          <polyline
            points={svgPoints(sides)}
            fill="none"
            stroke={blue}
            strokeWidth="3"
          />
          <polyline
            points={svgPoints(equator)}
            fill="none"
            stroke={red}
            strokeWidth="5"
          />
          {[pole, B, C, [160, 124] as Vec2].map((p, i) => (
            <circle key={i} {...svgCircle(p, 4)} />
          ))}
          <text x="160" y="18">
            A
          </text>
          <text x="160" y="116">
            O
          </text>
          <text x={svgNum(B[0] - 12)} y={svgNum(B[1] + 22)}>
            B
          </text>
          <text x={svgNum(C[0] + 12)} y={svgNum(C[1] + 22)}>
            C
          </text>
          <text x="160" y="190" fill={red}>
            a
          </text>
        </g>
      </svg>
      <Values
        items={[
          ["내각의 합", longitude + 180 + "°"],
          ["중심각 a", fmt(a / DEG, 0) + "°"],
          ["호의 길이", fmt(3 * a) + " m"],
        ]}
      />
    </RebuiltFigure>
  )
}

export function TrigGeometryLab({
  mode = "incircle",
}: {
  mode?: "incircle" | "secant" | "sphere"
}) {
  if (mode === "secant") return <Secant />
  if (mode === "sphere") return <Sphere />
  return <Incircle />
}
