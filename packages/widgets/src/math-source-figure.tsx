"use client"

import { useState, type ReactNode } from "react"
import {
  probabilityCurves,
  pixels,
  kernel,
  correlation,
  gravityTorque,
  landmarkSigma,
} from "@workspace/kinematics/math-source-models"
import { arrow, FrictionFigure } from "./friction-shared"
import { mathImages } from "./math-source-images"
import { sectionDrawings } from "./math-source-sections"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

const blue = "var(--fr-accent)"
const red = "var(--fr-force)"
const muted = "var(--fr-faint)"

function Original({ id }: { id: keyof typeof mathImages }) {
  const {
    image,
    width,
    height,
    alt,
    author,
    source,
    href,
    guide,
    converted,
    license,
  } = mathImages[id]
  const url = typeof image === "string" ? image : image.src
  return (
    <FrictionFigure label={source}>
      <a className="image" href={url} aria-label={alt + " 그림을 크게 봅니다."}>
        <img
          src={url}
          width={width}
          height={height}
          style={{
            maxWidth: Math.min(width, 610, Math.round((400 * width) / height)),
          }}
          alt={alt}
          loading="lazy"
        />
      </a>
      <figcaption>
        {guide}
        <small>
          <a href={url}>원본 그림 확대</a> · <a href={href}>{source}</a> ·{" "}
          {author} · <a href={license.href}>{license.name}</a>
          {converted && " · SVG를 PNG로 변환했습니다."}
        </small>
      </figcaption>
      <style jsx>{`
        .image {
          display: block;
          width: fit-content;
          max-width: 100%;
          margin: 0 auto;
        }
        img {
          display: block;
          width: 100%;
          height: auto;
          background: white;
          filter: brightness(var(--study-paper));
          padding: 5px;
          box-sizing: border-box;
          border-radius: 6px;
        }
        figcaption {
          margin-top: 0.8rem;
          line-height: 1.65;
          font-size: 0.94rem;
          overflow-wrap: anywhere;
        }
        small {
          display: block;
          color: var(--fr-muted);
          font-size: 0.83rem;
          margin-top: 0.35rem;
        }
        small a {
          text-decoration: underline;
        }
      `}</style>
    </FrictionFigure>
  )
}

function Diagram({
  label,
  height,
  children,
}: {
  label: string
  height: number
  children: ReactNode
}) {
  return (
    <svg
      viewBox={`0 0 340 ${height}`}
      role="img"
      aria-label={label}
      textAnchor="middle"
      fill="currentColor"
      fontSize="15"
      style={{
        display: "block",
        width: "100%",
        maxWidth: 510,
        margin: "0 auto",
      }}
    >
      {children}
    </svg>
  )
}

function deepLearning(name: string, location: string) {
  return {
    name: "Goodfellow, Bengio, Courville, Deep Learning 웹판 " + name,
    href: "https://www.deeplearningbook.org/contents/" + location,
  }
}

function Distribution({ id }: { id: keyof typeof probabilityCurves }) {
  const gaussian = id === "gaussian"
  const xMax = gaussian ? 2 : 10
  const yMax = gaussian ? 0.4 : 1
  const marks = gaussian ? [-1, 0, 1] : [-2, 0, 2]
  const name = gaussian ? "표준 정규 분포" : "로지스틱 시그모이드"
  const f = probabilityCurves[id]
  const point = (x: number): [number, number] => [
    180 + (135 * x) / xMax,
    145 - (110 * f(x)) / yMax,
  ]
  return (
    <RebuiltFigure
      label={name}
      title={
        gaussian
          ? "중심에서 표준편차 한 배씩 떨어진 두 점"
          : "점수가 0을 지날 때 확률은 어떻게 바뀔까요?"
      }
      source={
        gaussian
          ? deepLearning("62쪽 그림 3.1", "prob.html#pfc")
          : deepLearning("67쪽 그림 3.3", "prob.html#pf11")
      }
      note={
        gaussian
          ? "교재처럼 평균을 0, 표준편차를 1로 두었습니다. 양옆의 두 점은 곡선이 휘는 방향이 바뀌는 변곡점입니다."
          : "교재의 식에 점수 −2, 0, 2를 넣어 세 점을 추가했습니다. 0에서 멀어질수록 곡선이 완만해집니다."
      }
    >
      <Diagram
        height={193}
        label={
          name +
          ". " +
          marks.map((x) => x + "에서 " + f(x).toFixed(4)).join(", ")
        }
      >
        <text x="45" y="18" textAnchor="start">
          {gaussian ? "확률밀도 p(t)" : "확률 σ(z)"}
        </text>
        {[0, yMax / 2, yMax].map((y) => (
          <g
            key={y}
            transform={`translate(0 ${svgNum(145 - (110 * y) / yMax)})`}
          >
            <path d="M45 0h270" stroke={muted} />
            <text x="35" y="5" textAnchor="end">
              {y}
            </text>
          </g>
        ))}
        {[-xMax, ...marks, xMax].map((x) => (
          <text key={x} x={svgNum(point(x)[0])} y="165">
            {x}
          </text>
        ))}
        <text x="180" y="187">
          {gaussian ? "거리 좌표 t" : "점수 z"}
        </text>
        <polyline
          points={svgPoints(
            Array.from({ length: 161 }, (_, i) => point(((i - 80) * xMax) / 80))
          )}
          stroke={blue}
          strokeWidth="3"
          fill="none"
        />
        {marks.map((x) => (
          <g key={x}>
            <path
              d={`M${svgNum(point(x)[0])} 145V${svgNum(point(x)[1])}`}
              stroke={red}
              strokeDasharray="4 3"
            />
            <circle {...svgCircle(point(x), 4)} fill={red} />
          </g>
        ))}
      </Diagram>
      <div style={{ textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
        {marks
          .map((x) => `${gaussian ? "p" : "σ"}(${x}) ≈ ${f(x).toFixed(4)}`)
          .join(" · ")}
      </div>
    </RebuiltFigure>
  )
}

function Correlation() {
  const [index, setIndex] = useState(0)
  const { cells, sum } = correlation(index)
  const row = Math.floor(index / 3) + 1
  const col = (index % 3) + 1
  return (
    <RebuiltFigure
      label="커널을 뒤집지 않는 상호상관"
      title="출력 칸을 누르고 입력에서 어떤 네 칸을 쓰는지 확인하세요."
      source={deepLearning("330쪽 그림 9.1", "convnets.html#pf5")}
      note="교재와 같은 기호를 썼습니다. 커널 전체가 입력에 들어가는 여섯 곳에서만 계산합니다."
    >
      <Diagram
        label={`입력 ${cells.map((i) => pixels.charAt(i)).join(", ")}에 커널 w, x, y, z를 차례로 곱합니다.`}
        height={154}
      >
        <text x="96" y="18">
          입력
        </text>
        <text x="265" y="18">
          커널
        </text>
        {[pixels, kernel].map((letters, k) => (
          <g
            key={letters}
            transform={k ? "translate(225 50)" : "translate(16 30)"}
          >
            {Array.from(letters, (letter, i) => {
              const n = k ? 2 : 4
              return (
                <g
                  key={letter}
                  transform={`translate(${40 * (i % n)} ${40 * Math.floor(i / n)})`}
                >
                  <rect
                    width="40"
                    height="40"
                    fill={k ? red : blue}
                    fillOpacity={k || cells.includes(i) ? 0.13 : 0}
                    stroke={muted}
                  />
                  <text x="20" y="26" fontSize="20">
                    {letter}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
        <rect
          x={16 + 40 * (col - 1)}
          y={30 + 40 * (row - 1)}
          width="80"
          height="80"
          fill="none"
          stroke={blue}
          strokeWidth="3"
        />
      </Diagram>
      <div role="group" aria-label="출력 칸 선택">
        {Array.from({ length: 6 }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            {Math.floor(i / 3) + 1}행 {(i % 3) + 1}열
          </button>
        ))}
      </div>
      <output aria-live="polite">
        {row}행 {col}열 = {sum}
      </output>
      <style jsx>{`
        div {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.35rem;
          margin: 1rem auto 0.5rem;
          max-width: 25rem;
        }
        button {
          min-height: 44px;
          cursor: pointer;
          font: inherit;
          font-size: 0.95rem;
          background: var(--fr-surface);
          color: inherit;
          border: 1px solid var(--fr-faint);
          border-radius: 0.5rem;
        }
        button[aria-pressed="true"] {
          border: 2px solid var(--fr-accent);
          font-weight: 700;
          color: var(--fr-accent);
        }
        output {
          display: block;
          text-align: center;
          font-weight: 600;
        }
      `}</style>
    </RebuiltFigure>
  )
}

function Arrow({ from, to }: { from: [number, number]; to: [number, number] }) {
  const a = arrow(from, to, 10)
  return (
    a && (
      <g>
        <line {...a.line} strokeWidth="3" stroke={red} />
        <polygon points={a.head} fill={red} />
      </g>
    )
  )
}

function Cable() {
  const side = 195 + Math.sqrt(4 ** 2 + 7 ** 2) * 15
  return (
    <RebuiltFigure
      label="케이블 CB의 수평 투영과 세로 단면"
      title="위에서 본 거리와 높이 차로 케이블 길이를 구합니다."
      source={{
        name: "Purdue, Vector Definitions, PDF 6쪽 예제 1(a)",
        href: "https://www.purdue.edu/freeform/statics/wp-content/uploads/sites/13/2018/10/LectureNotes_Period_2-Posted.pdf#page=6",
      }}
      note="문제에 주어진 좌표에서 케이블 CB만 골랐습니다. 두 그림의 길이 단위는 피트입니다. 위에서 본 길이 √65와 높이 차 4를 합성하면 길이가 9입니다."
    >
      <Diagram
        label="C에서 B로 가면 가로로 4, 세로로 −7, 높이는 −4만큼 바뀝니다. 이 방향으로 81 lbf가 작용합니다."
        height={180}
      >
        <text x="84" y="18">
          위에서 보기
        </text>
        <text x="250" y="18">
          세로 단면
        </text>
        <path
          d="M50 47h60v105 M195 60v60H316"
          fill="none"
          stroke="currentColor"
          strokeDasharray="4 3"
        />
        <text x="36" y="51">
          C
        </text>
        <text x="124" y="160">
          B
        </text>
        <text x="80" y="41">
          +4
        </text>
        <text x="130" y="104">
          −7
        </text>
        <Arrow from={[50, 47]} to={[110, 152]} />
        <text x="184" y="54">
          C
        </text>
        <text x="325" y="136">
          B
        </text>
        <text x="175" y="96">
          −4
        </text>
        <text x="254" y="139">
          √65
        </text>
        <Arrow from={[195, 60]} to={[side, 120]} />
        <text x="270" y="81" fill={red}>
          9
        </text>
      </Diagram>
    </RebuiltFigure>
  )
}

function Elbow() {
  return (
    <RebuiltFigure
      label="팔꿈치에서 중력을 상쇄하는 정지 토크"
      title="중력이 축의 어느 쪽에서 작용할까요?"
      source={{
        name: "University of Illinois, ECE 470 강의 15, PDF 5쪽",
        href: "https://publish.illinois.edu/ece470-intro-robotics/files/2026/11/ECE470FA26Lec15_new.pdf#page=5",
      }}
      note="강의의 식에 수업의 막대 길이 1 m, 질량 3 kg을 넣었습니다. 점선은 가로 거리입니다. 두 경우 모두 아래로 29.4 N의 힘이 작용합니다."
    >
      <Diagram
        label="팔꿈치 왼쪽과 오른쪽으로 중력의 작용선이 옮겨가면 버티는 토크의 방향도 바뀝니다. 60도에서 7.35, 120도에서 −7.35 뉴턴미터입니다."
        height={215}
      >
        {[60, 120].map((angle) => {
          const { x, y, torque } = gravityTorque(angle)
          const gx = svgNum(120 * x),
            gy = svgNum(-120 * y)
          const sign = Math.sign(x)
          return (
            <g
              key={angle}
              transform={`translate(${angle === 60 ? 70 : 270} 135)`}
            >
              <text x={sign * 15} y="-117">
                q = {angle}°
              </text>
              <path d="M-55 0h110" stroke={muted} />
              <line
                x1="0"
                y1="0"
                x2={2 * gx}
                y2={2 * gy}
                stroke={blue}
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle r="5" />
              <text x={-sign * 13} y="-7">
                O
              </text>
              <Arrow from={[gx, gy]} to={[gx, 20]} />
              <circle cx={gx} cy={gy} r="6" fill="var(--fr-tangent)" />
              <text x={gx + sign * 15} y={gy + 4}>
                G
              </text>
              <text x={gx + sign * 22} y="-18">
                mg
              </text>
              <line
                x2={gx}
                y2="0"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <text x={sign * 15} y="43">
                x
                <tspan dy="3" fontSize="12">
                  G
                </tspan>
                <tspan dy="-3"> = {x.toFixed(2)} m</tspan>
              </text>
              <text x={sign * 15} y="68" fontWeight="bold">
                τ = {torque.toFixed(2)} N·m
              </text>
            </g>
          )
        })}
      </Diagram>
    </RebuiltFigure>
  )
}

function Landmark() {
  const point = (n: number): [number, number] => [
    60 + 25 * n,
    154 - 1000 * (landmarkSigma(n) - 0.4),
  ]
  return (
    <RebuiltFigure
      label="반복 관측 뒤 랜드마크 위치의 표준편차"
      title="한 곳에 멈춰서 열 번 관측해도 위치 오차가 남습니다."
      source={{
        name: "Durrant-Whyte와 Bailey, SLAM Tutorial I, 103쪽 식 (10), (11)과 그림 3",
        href: "https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf#page=5",
      }}
      note="논문의 실측 곡선과 구별해 수업의 1차원 정지 모형으로 계산했습니다. 로봇과 랜드마크 사이의 거리를 알아도 둘의 절대 위치에는 불확실성이 남습니다."
    >
      <Diagram
        label="처음 0.5 m인 표준편차는 관측 1회 뒤 약 0.433 m, 10회 뒤 약 0.412 m입니다."
        height={207}
      >
        <text x="60" y="24" textAnchor="start">
          A 위치의 표준편차 (m)
        </text>
        {[0.4, 0.45, 0.5].map((y) => (
          <g
            key={y}
            transform={`translate(60 ${svgNum(154 - 1000 * (y - 0.4))})`}
          >
            <path d="M0 0h250" stroke={muted} />
            <text x="-8" y="5" textAnchor="end">
              {y.toFixed(2)}
            </text>
          </g>
        ))}
        {[0, 1, 2, 4, 6, 8, 10].map((n) => (
          <text key={n} x={point(n)[0]} y="174">
            {n}
          </text>
        ))}
        <text x="185" y="199">
          관측 횟수
        </text>
        {Array.from({ length: 11 }, (_, n) => (
          <circle key={n} {...svgCircle(point(n), 4)} fill={blue} />
        ))}
      </Diagram>
    </RebuiltFigure>
  )
}

function Area() {
  return (
    <RebuiltFigure
      label="바깥 넓이를 빼서 구한 행렬식"
      title="넓이가 12인 상자에서 어떤 조각을 빼야 할까요?"
      source={{
        name: "3Blue1Brown, Grant Sanderson과 River Way, The determinant, Two Dimensions 절",
        href: "https://www.3blue1brown.com/lessons/determinant/#two-dimensions",
      }}
      note="해당 절에서 b와 c가 모두 0인 예의 두 대각 성분 3과 2를 가져왔습니다. 여기서는 b와 c를 각각 1로 바꾸고 바깥 조각의 넓이를 적었습니다."
    >
      <Diagram
        label="가로 4, 세로 3인 상자 안의 평행사변형입니다. 바깥의 1.5짜리 삼각형 두 개, 1짜리 삼각형 두 개, 넓이 1인 정사각형 두 개를 뺍니다."
        height={235}
      >
        <g transform="translate(42 206) scale(1 -1)">
          <rect width="256" height="192" stroke="currentColor" fill="none" />
          <path
            d="M0 0L64 128H0Z M256 192L192 64H256Z"
            fill={red}
            opacity=".12"
          />
          <path
            d="M0 0L192 64V0Z M256 192L64 128V192Z"
            fill={blue}
            opacity=".15"
          />
          <path
            d="M0 128H64V192H0Z M192 0H256V64H192Z"
            fill="var(--fr-tangent)"
            fillOpacity=".24"
            stroke="currentColor"
            strokeDasharray="3 3"
          />
          <polygon
            points="0,0 192,64 256,192 64,128"
            stroke={blue}
            strokeWidth="2.5"
            fill="var(--fr-surface)"
          />
        </g>
        <text x="26" y="210">
          0
        </text>
        <text x="235" y="226">
          3
        </text>
        <text x="298" y="226">
          4
        </text>
        <text x="26" y="146">
          1
        </text>
        <text x="26" y="83">
          2
        </text>
        <text x="26" y="20">
          3
        </text>
        <text x="74" y="51">
          1
        </text>
        <text x="266" y="179">
          1
        </text>
        <text x="63" y="118">
          1
        </text>
        <text x="279" y="113">
          1
        </text>
        <text x="174" y="191">
          1.5
        </text>
        <text x="166" y="40">
          1.5
        </text>
        <text x="170" y="116" fontSize="22" fontWeight="bold">
          5
        </text>
      </Diagram>
    </RebuiltFigure>
  )
}
export const mathDrawings = {
  ...sectionDrawings,
  area: Area,
  gaussian: () => <Distribution id="gaussian" />,
  sigmoid: () => <Distribution id="sigmoid" />,
  correlation: Correlation,
  cable: Cable,
  elbow: Elbow,
  landmark: Landmark,
}
export type MathFigureId = keyof typeof mathImages | keyof typeof mathDrawings
export function MathSourceFigure({ id }: { id: MathFigureId }) {
  if (Object.hasOwn(mathImages, id))
    return <Original id={id as keyof typeof mathImages} />
  const Figure = mathDrawings[id as keyof typeof mathDrawings]
  return <Figure />
}
