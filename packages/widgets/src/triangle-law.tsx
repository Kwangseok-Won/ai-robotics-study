"use client"

import { useState } from "react"
import {
  cosineExamples,
  sineExamples,
  triangleCandidates,
} from "@workspace/kinematics/triangle-law"
import { Choices, fmt, fmtDeg, Values, DEG } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgLine, svgNum, svgPoints } from "./svg-number"

type Point = readonly [number, number]
type Mode = "sines" | "ssa" | "cosines"
type Triangle = typeof sineExamples.stage
const ink = "var(--study-ink)",
  blue = "var(--study-blue)",
  green = "var(--study-green)",
  rust = "var(--study-orange)"
const halo = {
  paintOrder: "stroke",
  stroke: "var(--study-panel)",
  strokeWidth: 3,
} as const
const paper = {
  display: "block",
  width: "100%",
  maxWidth: 410,
  margin: "0.6rem auto",
  background: "var(--study-panel)",
  borderRadius: 10,
}

function altitudeMarker(x: number, y: number, dx: number, dy: number) {
  return (
    <polyline
      points={svgPoints([
        [x + dx, y],
        [x + dx, y + dy],
        [x, y + dy],
      ])}
      stroke={green}
      strokeWidth={1.6}
      fill="none"
    />
  )
}

// The stage light hangs below AB. Reflecting the other examples above the
// baseline preserves side lengths, angles and the unsigned height.
function Projection({
  triangle,
  stage,
  showProjection = false,
}: {
  triangle: Triangle
  stage?: boolean
  showProjection?: boolean
}) {
  const { A, B, a, b, c, d, h } = triangle
  const right = Math.abs(d) < 1e-10
  const left = Math.min(d, 0),
    rightEdge = Math.max(c, d)
  const scale = Math.min(248 / (rightEdge - left), 150 / h)
  const dir = stage ? 1 : -1
  const xA = svgNum(160 - ((left + rightEdge) / 2) * scale)
  const xB = svgNum(xA + c * scale),
    xH = svgNum(xA + d * scale)
  const baseY = stage ? 42 : 190
  const topY = svgNum(baseY + dir * h * scale)
  const arc = Array.from({ length: 51 }, (_, i): Point => [
    xA + 22 * Math.cos((A * i) / 50),
    baseY + dir * 22 * Math.sin((A * i) / 50),
  ])
  const labelY = baseY - dir * 20
  const centerY = svgNum((baseY + topY) / 2)
  return (
    <svg
      viewBox={showProjection ? "0 0 320 262" : "0 0 320 224"}
      style={paper}
      role="img"
      aria-label={
        `A ` +
        fmtDeg(A) +
        ", B " +
        fmtDeg(B) +
        ". 높이 " +
        fmt(h) +
        ". 수선의 발은 " +
        (right
          ? "A와 같습니다."
          : d < 0
            ? "A의 왼쪽입니다."
            : d > c
              ? "B의 오른쪽입니다."
              : "A와 B 사이입니다.")
      }
    >
      <polygon
        points={svgPoints([
          [xA, baseY],
          [xB, baseY],
          [xH, topY],
        ])}
        fill="var(--study-blue-soft)"
      />
      {!right && (
        <polyline
          points={svgPoints(arc)}
          fill="none"
          stroke={blue}
          strokeWidth={2}
        />
      )}
      <line
        x1={xA}
        y1={baseY}
        x2={xH}
        y2={baseY}
        stroke={ink}
        strokeWidth={1.8}
        strokeDasharray="4 4"
      />
      <line
        x1={xA}
        y1={baseY}
        x2={xB}
        y2={baseY}
        stroke={ink}
        strokeWidth={2.5}
      />
      <line
        x1={xA}
        y1={baseY}
        x2={xH}
        y2={topY}
        stroke={blue}
        strokeWidth={3}
      />
      <line
        x1={xB}
        y1={baseY}
        x2={xH}
        y2={topY}
        stroke={rust}
        strokeWidth={3}
      />
      <line
        x1={xH}
        y1={topY}
        x2={xH}
        y2={baseY}
        stroke={green}
        strokeDasharray="5 4"
        strokeWidth={2}
      />
      {altitudeMarker(xH, baseY, d > 0 && !right ? -9 : 9, dir * 9)}
      <g
        textAnchor="middle"
        fontSize={14}
        fontWeight={600}
        fill={ink}
        style={halo}
      >
        <text x={xA} y={labelY}>
          {right ? "A = H" : "A"}
        </text>
        <text x={xB} y={labelY}>
          B
        </text>
        <text x={xH} y={topY + dir * 18}>
          C
        </text>
        {!right && (
          <text x={xH} y={labelY} fill={green}>
            H
          </text>
        )}
        <text x={svgNum((xA + xB) / 2)} y={labelY}>
          c
        </text>
        <text
          x={svgNum((xH + xB) / 2 + 12)}
          y={d < 0 ? centerY - 10 : centerY}
          fill={rust}
        >
          a
        </text>
        {!right && (
          <text
            x={d < 0 ? xH - 13 : svgNum((xH + xA) / 2 - 12)}
            y={d < 0 ? centerY - 5 : centerY}
            fill={blue}
          >
            b
          </text>
        )}
        <text
          x={xH + (right ? -25 : d < 0 ? 14 : -12)}
          y={svgNum(topY + (baseY - topY) * 0.73)}
          fill={green}
        >
          {right ? "b = h" : "h"}
        </text>
      </g>
      {showProjection && (
        <g fill={green} fontSize={13} textAnchor="middle">
          <path
            d={`M` + xA + " 222 v10 M" + xH + " 222 v10 M" + xA + " 227 H" + xH}
            stroke={green}
            strokeWidth={2}
          />
          <text x={svgNum((xA + xH) / 2)} y={250}>
            d = {fmt(d)}
          </text>
        </g>
      )}
      <title>{`a = ` + fmt(a) + ", b = " + fmt(b) + ", c = " + fmt(c)}</title>
    </svg>
  )
}

const crc =
  "https://math.libretexts.org/Courses/Cosumnes_River_College/Math_375%3A_Pre-Calculus/13%3A_Non-Right_Triangle_Trigonometry/13.01%3A_The_Law_of_Sines"
function SineProof() {
  const [value, select] = useState<keyof typeof sineExamples>("stage")
  const t = sineExamples[value],
    stage = value === "stage"
  const measure = (x: number) => fmt(x) + (stage ? " ft" : "")
  return (
    <RebuiltFigure
      label="두 직각삼각형이 공유하는 높이"
      title="어느 변을 빗변으로 잡아도 높이는 같습니다"
      source={{
        name: stage
          ? "Cosumnes River College 13.1절 예제 1과 그림 1"
          : "Cosumnes River College 13.1절 예제 2와 그림 3",
        href: crc,
      }}
      note="예제의 길이와 각도로 위치를 다시 계산하고 수선의 발 H를 표시했습니다."
    >
      <Choices
        label="삼각형"
        value={value}
        onChange={select}
        options={[
          { value: "stage", label: "무대 조명" },
          { value: "exterior", label: "B가 둔각" },
        ]}
      />
      <Projection triangle={t} stage={stage} />
      <div aria-live="polite">
        <Values
          items={[
            ["A, B, C", [t.A, t.B, t.C].map((x) => fmtDeg(x, 0)).join(", ")],
            [
              "a, b, c",
              [t.a, t.b, t.c].map((x) => fmt(x)).join(", ") +
                (stage ? " ft" : ""),
            ],
            ["파란 변 b × sin A", measure(t.b * Math.sin(t.A))],
            ["갈색 변 a × sin B", measure(t.a * Math.sin(t.B))],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

const corral =
  "https://math.libretexts.org/Bookshelves/Precalculus/Elementary_Trigonometry_(Corral)/02%3A_General_Triangles/2.01%3A_The_Law_of_Sines"
function Ambiguous() {
  const [choice, select] = useState("5")
  const { d, h, a, solutions } = triangleCandidates(
    30 * DEG,
    12,
    Number(choice)
  )
  const cx = 160,
    cy = 154,
    scale = 10
  const xA = svgNum(cx - scale * d),
    base = svgNum(cy + scale * h)
  const center: Point = [cx, cy]
  return (
    <RebuiltFigure
      label="두 변과 그중 한 변의 맞은편 각으로 삼각형 찾기"
      title="반직선 위의 교점을 세어 보세요"
      source={{ name: "Corral 2.1절 예제 3과 그림 3", href: corral }}
      note="예제의 A = 30°, b = 12, a = 5에서 시작합니다. 다른 네 반지름은 해의 개수가 변하는 경계를 보여 주기 위해 넣었습니다."
    >
      <Choices
        label="반지름 a"
        value={choice}
        onChange={select}
        options={["5", "6", "8", "12", "14"].map((value) => ({
          value,
          label: value,
        }))}
      />
      <svg
        viewBox="0 0 320 308"
        role="img"
        aria-label={
          `반지름 ` +
          choice +
          "인 원과 A 오른쪽 반직선의 교점은 " +
          solutions.length +
          "개입니다."
        }
        style={paper}
      >
        <circle
          cx={cx}
          cy={cy}
          r={scale * a}
          stroke="var(--study-line)"
          strokeWidth={2}
          fill="none"
        />
        <line
          x1="10"
          y1={base}
          x2={xA}
          y2={base}
          stroke="var(--study-line)"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
        <line
          x1={xA}
          y1={base}
          x2="310"
          y2={base}
          stroke={ink}
          strokeWidth={2.5}
        />
        <path d={`M302 ` + (base - 5) + " l9 5 -9 5"} fill={ink} />
        <line {...svgLine([xA, base], center)} stroke={blue} strokeWidth={3} />
        <line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={base}
          stroke={green}
          strokeWidth={2}
          strokeDasharray="5 3"
        />
        {altitudeMarker(cx, base, 8, -8)}
        <line
          {...svgLine(center, [cx, cy - scale * a])}
          stroke={rust}
          strokeWidth={1.5}
          strokeDasharray="3 3"
        />
        <g
          fontSize={14}
          fontWeight={600}
          textAnchor="middle"
          fill={ink}
          style={halo}
        >
          <text x="70" y="174" fill={blue}>
            b = 12
          </text>
          <text x={cx + 14} y={cy + 2}>
            C
          </text>
          <text x={cx + 23} y={cy - a * 5} fill={rust}>
            a = {a}
          </text>
          <text x={xA} y={base + 20}>
            A
          </text>
          <text x="38" y="195">
            A = 30°
          </text>
          {a !== 6 && (
            <text x={cx} y={base + 21} fill={green}>
              H
            </text>
          )}
          <text x={cx} y={base + 43} fill={green}>
            h = 6
          </text>
        </g>
        <circle cx={cx} cy={cy} r={4} fill={ink} />
        <circle cx={xA} cy={base} r={4} fill={ink} />
        {solutions.map(({ c }, i) => {
          const x = svgNum(xA + scale * c)
          return (
            <g key={i}>
              <line
                {...svgLine(center, [x, base])}
                stroke={rust}
                strokeWidth={2.8}
              />
              <circle cx={x} cy={base} r={5} fill={rust} />
              <text
                x={x}
                y={base + 21}
                textAnchor="middle"
                fill={rust}
                fontWeight={700}
                style={halo}
                fontSize={14}
              >
                {solutions.length === 1 ? "B" : i === 0 ? "B₁" : "B₂"}
              </text>
            </g>
          )
        })}
      </svg>
      <div aria-live="polite">
        <Values
          items={[
            ["삼각형 수", solutions.length + "개"],
            ["sin B에 필요한 값", fmt(h / a, 3)],
            ...solutions.map(
              ({ B, c }, i) =>
                [
                  solutions.length === 1
                    ? "B, c"
                    : i === 0
                      ? "B₁, c₁"
                      : "B₂, c₂",
                  fmtDeg(B) + ", " + fmt(c),
                ] as const
            ),
          ]}
        />
        <p>
          {a < 6
            ? "원이 선에 닿지 않습니다."
            : a === 6
              ? "수선의 발과 B가 일치합니다."
              : a < 12
                ? "A 오른쪽에 두 점이 있습니다."
                : a === 12
                  ? "왼쪽 교점은 A와 겹쳐서 제외합니다."
                  : "A 왼쪽에 있는 교점은 반직선 밖입니다."}
        </p>
      </div>
    </RebuiltFigure>
  )
}

const cosSources = {
  openstax: {
    name: "OpenStax Precalculus 2e 8.2절 예제 2와 그림 5",
    href: "https://openstax.org/books/precalculus-2e/pages/8-2-non-right-triangles-law-of-cosines",
  },
  k12: {
    name: "K12 LibreTexts 4.1.8절 예제 1과 2",
    href: "https://k12.libretexts.org/Bookshelves/Mathematics/Trigonometry/04%3A_Non-Right_Triangle_Trigonometry/4.01%3A_Law_of_Sines_and_Law_of_Cosines/4.1.08%3A_Determination_of_Unknown_Angles_Using_Law_of_Cosines",
  },
  supplement: {
    name: "K12 LibreTexts 4.8절 예제 1",
    href: "https://k12.libretexts.org/Bookshelves/Mathematics/Precalculus/04:_Basic_Triangle_Trigonometry/4.08:_Applications_of_Basic_Triangle_Trigonometry",
  },
}
function CosineProof() {
  const [value, select] = useState<keyof typeof cosineExamples>("openstax")
  const t = cosineExamples[value]
  return (
    <RebuiltFigure
      label="세 변과 각 A의 관계"
      title="수선의 발이 A 왼쪽에 오면 어떻게 될까요?"
      source={
        cosSources[value === "right" || value === "obtuse" ? "k12" : value]
      }
      note="세 길이는 원문과 같습니다. 찾는 각이 항상 A가 되도록 꼭짓점 이름을 맞추고 가로 성분 d를 덧붙였습니다."
    >
      <Choices
        label="a, b, c"
        value={value}
        onChange={select}
        options={[
          { value: "openstax", label: "20, 25, 18" },
          { value: "right", label: "5, 3, 4" },
          { value: "obtuse", label: "19, 14, 8" },
          { value: "supplement", label: "14, 3, 12" },
        ]}
      />
      <Projection triangle={t} showProjection />
      <div aria-live="polite">
        <Values
          items={[
            ["높이 h", fmt(t.h)],
            ["가로 차이 c − d", fmt(t.c - t.d)],
            ["cos A", fmt(Math.cos(t.A), 3)],
            ["각 A", fmtDeg(t.A)],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

export function TriangleLawLab({ mode = "sines" }: { mode?: Mode }) {
  if (mode === "ssa") return <Ambiguous />
  if (mode === "cosines") return <CosineProof />
  return <SineProof />
}
