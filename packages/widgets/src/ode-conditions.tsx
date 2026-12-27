"use client"

import { useState, type ReactNode } from "react"
import {
  boundaryCheck,
  boundaryCurve,
  endpoints,
  exponentialFamily,
  linearMode,
  parabola,
  rodHeat,
  type Endpoint,
} from "@workspace/kinematics/ode-conditions"
import { Choices, RangeField } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgPoints, svgNum } from "./svg-number"

const blue = "var(--study-blue)",
  red = "var(--study-orange)",
  teal = "var(--study-cyan)",
  ink = "var(--study-ink)"
const paper = {
  background: "var(--study-panel)",
  width: "100%",
  maxWidth: 450,
  display: "block",
  margin: "0.7rem auto",
  borderRadius: 10,
}
const msu = "https://users.math.msu.edu/users/zwang/ode.pdf"
type Span = readonly [number, number]
function plot(xs: Span, ys: Span) {
  const point = (x: number, y: number) =>
    [
      35 + (245 * (x - xs[0])) / (xs[1] - xs[0]),
      190 - (165 * (y - ys[0])) / (ys[1] - ys[0]),
    ] as const
  const line = (f: (x: number) => number) =>
    svgPoints(
      Array.from({ length: 121 }, (_, i) => {
        const x = xs[0] + ((xs[1] - xs[0]) * i) / 120
        return point(x, f(x))
      })
    )
  return { point, line, xs, ys }
}

function Graph({
  area,
  xt,
  yt,
  children,
  description,
  axis,
}: {
  area: ReturnType<typeof plot>
  xt: readonly (number | readonly [number, string])[]
  yt: number[]
  children: ReactNode
  description: string
  axis: readonly [string, string]
}) {
  const { point, xs, ys } = area
  return (
    <svg
      viewBox="0 0 306 225"
      style={paper}
      role="img"
      aria-label={description}
    >
      <g fill={ink} fontSize="14" textAnchor="middle">
        {xt.map((tick) => {
          const [x, label] = typeof tick === "number" ? [tick, tick] : tick
          return (
            <g key={x}>
              <line
                {...svgLine(point(x, ys[0]), point(x, ys[1]))}
                stroke={x === 0 ? "var(--study-line)" : "var(--study-grid)"}
              />
              <text x={svgNum(point(x, 0)[0])} y="209">
                {label}
              </text>
            </g>
          )
        })}
        {yt.map((y) => (
          <g key={y}>
            <line
              {...svgLine(point(xs[0], y), point(xs[1], y))}
              stroke={y === 0 ? "var(--study-line)" : "var(--study-grid)"}
            />
            <text x="28" textAnchor="end" y={svgNum(point(0, y)[1])} dy="5">
              {y}
            </text>
          </g>
        ))}
        <text x="35" y="17">
          {axis[1]}
        </text>
        <text x="298" y="207">
          {axis[0]}
        </text>
      </g>
      {children}
    </svg>
  )
}

export function SolutionFamilyLab() {
  const [mode, set] = useState<"p" | "open" | "libre">("p")
  const [c, setC] = useState(0)
  const simple = mode === "p"
  const area = simple ? plot([-2, 2], [-4, 8]) : plot([0, 1], [-2, 5])
  const fn = (x: number, b: number) =>
    simple ? parabola(x, b) : exponentialFamily(x, b, mode === "open")
  const x = simple ? 2 : 0
  const y = fn(x, c)
  const target = simple ? 7 : 3
  const label = simple ? "y(2)" : "y(0)"
  return (
    <RebuiltFigure
      label="일반해와 특수해"
      title="주황색 점을 지나는 곡선을 골라 보세요"
      source={
        mode === "libre"
          ? {
              name: "LibreTexts 8.1절 그림 2",
              href: "https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/08%3A_Introduction_to_Differential_Equations/8.01%3A_Basics_of_Differential_Equations",
            }
          : {
              name: "OpenStax Calculus 2, 그림 " + (simple ? "4.2" : "4.3"),
              href: "https://openstax.org/books/calculus-volume-2/pages/4-1-basics-of-differential-equations",
            }
      }
      note={
        simple
          ? "원문의 다섯 포물선에 예제 4.3의 점을 표시했습니다."
          : "두 판에서 우변을 고정하고 실제로 해가 되는 곡선을 다시 구했습니다. 비교할 상수는 이 실습에서 골랐습니다."
      }
    >
      <Choices
        label="예제"
        value={mode}
        onChange={(m) => {
          set(m)
          setC(0)
        }}
        options={[
          { value: "p", label: "포물선" },
          { value: "open", label: "OpenStax" },
          { value: "libre", label: "LibreTexts" },
        ]}
      />
      <div>
        {simple
          ? "y = x² + C"
          : mode === "open"
            ? "y = eᵗ + 2C e⁻²ᵗ"
            : "y = 2e⁻²ᵗ + C eᵗ"}
      </div>
      <Graph
        area={area}
        axis={[simple ? "x" : "t", "y"]}
        xt={simple ? [-2, -1, 0, 1, 2] : [0, 0.5, 1]}
        yt={simple ? [-4, -2, 0, 2, 4, 6, 8] : [-2, -1, 0, 1, 2, 3, 4, 5]}
        description={`현재 ${label} = ${y}, 목표 ${target}. 회색은 다른 해, 파란색은 선택한 해입니다.`}
      >
        {(simple ? [-4, -2, 0, 2, 4] : [-1, 0, 1]).map((b) => (
          <polyline
            key={b}
            fill="none"
            stroke="var(--study-line)"
            strokeWidth="1.5"
            points={area.line((t) => fn(t, b))}
          />
        ))}
        <polyline
          fill="none"
          stroke={blue}
          strokeWidth="3"
          points={area.line((t) => fn(t, c))}
        />
        <circle {...svgCircle(area.point(x, y), 4)} fill={blue} />
        <circle
          {...svgCircle(area.point(x, target), 7)}
          stroke={red}
          strokeWidth="2.5"
          fill="none"
        />
      </Graph>
      <RangeField
        id="solution-family-c"
        label="상수 C"
        min={simple ? -4 : -1}
        max={simple ? 4 : 1}
        step={1}
        value={c}
        display={c}
        onChange={setC}
      />
      <div aria-live="polite">
        {label} = {y} ·{" "}
        {target === y ? "조건을 만족합니다." : `목표값은 ${target}입니다.`}
      </div>
    </RebuiltFigure>
  )
}

export function StabilityLab() {
  const [growing, set] = useState<"decay" | "growth">("decay")
  const rate = growing === "decay" ? -1 : 1
  const area = plot([0, 2], [-4, 4])
  const positive = linearMode(2, rate, 0.5).toFixed(3)
  return (
    <RebuiltFigure
      label="평형에서 벗어난 양"
      title="조금 어긋나게 출발하면 어떻게 될까요?"
      source={{
        name: "G. Nagy, 2021년판 285쪽 그림 6",
        href: "https://users.math.msu.edu/users/gnagy/teaching/ode.pdf#page=293",
      }}
      note="원문의 두 부호를 비교하도록 계수를 ±1, 초기값을 ±0.5로 정했습니다."
    >
      <Choices
        label="변화율"
        value={growing}
        onChange={set}
        options={[
          { label: "u′ = −u", value: "decay" },
          { label: "u′ = u", value: "growth" },
        ]}
      />
      <Graph
        area={area}
        xt={[0, 0.5, 1, 1.5, 2]}
        yt={[-4, -2, 0, 2, 4]}
        axis={["t", "u"]}
        description={
          rate < 0
            ? "양쪽 곡선이 0에 접근합니다."
            : "양쪽 곡선이 0에서 멀어집니다."
        }
      >
        {[-0.5, 0.5].map((v) => (
          <polyline
            key={v}
            fill="none"
            stroke={v > 0 ? blue : red}
            strokeWidth="3"
            points={area.line((t) => linearMode(t, rate, v))}
          />
        ))}
      </Graph>
      <div aria-live="polite">
        2초 뒤 파란 선은 {positive}, 주황 선은 −{positive}입니다.{" "}
        {rate < 0
          ? "두 해 모두 0에 가까워집니다."
          : "두 해 모두 0에서 멀어집니다."}
      </div>
    </RebuiltFigure>
  )
}

export function BoundaryLab() {
  const [mode, setMode] = useState<Endpoint>("short")
  const [c, setC] = useState(0)
  const { x, label, target } = endpoints[mode]
  const { actual, match, count } = boundaryCheck(mode, c)
  const area = plot([0, Math.PI / 2], [-2.3, 2.3])
  return (
    <RebuiltFigure
      label="두 끝점으로 해 고르기"
      title="두 번째 조건이 기울기를 정할 수 있을까요?"
      source={{
        name: "G. Nagy, 2015년판 예제 7.1.1부터 7.1.3",
        href: msu + (mode === "incompatible" ? "#page=265" : "#page=264"),
      }}
      note="세 문제의 조건을 그대로 두고 비교할 곡선 다섯 개를 골랐습니다."
    >
      <Choices
        label="끝점 조건"
        value={mode}
        onChange={setMode}
        options={[
          { value: "short", label: "y(π/4) = −1" },
          { value: "long", label: "y(π/2) = −1" },
          { value: "incompatible", label: "y(π/2) = 1" },
        ]}
      />
      <Graph
        area={area}
        xt={[0, [Math.PI / 4, "π/4"], [Math.PI / 2, "π/2"]]}
        yt={[-2, -1, 0, 1, 2]}
        axis={["x", "y"]}
        description={`출발점 (0,1), x = ${label}에서 목표는 ${target}, 선택한 해의 값은 ${actual}입니다.`}
      >
        {[-2, -1, 0, 1, 2].map((b) => (
          <polyline
            key={b}
            fill="none"
            stroke="var(--study-line)"
            strokeWidth="1.35"
            points={area.line((t) => boundaryCurve(t, b))}
          />
        ))}
        <line
          {...svgLine(area.point(x, -2.3), area.point(x, 2.3))}
          stroke={red}
          strokeDasharray="4 3"
        />
        <polyline
          fill="none"
          stroke={blue}
          strokeWidth="3"
          points={area.line((t) => boundaryCurve(t, c))}
        />
        <circle {...svgCircle(area.point(0, 1), 4)} fill={teal} />
        <circle {...svgCircle(area.point(x, actual), 4)} fill={blue} />
        <circle
          {...svgCircle(area.point(x, target), 7)}
          fill="none"
          stroke={red}
          strokeWidth="2.5"
        />
      </Graph>
      <RangeField
        id="endpoint-c"
        label="상수 C"
        min={-2}
        max={2}
        step={0.5}
        value={c}
        display={c}
        onChange={setC}
      />
      <div aria-live="polite">
        출발 기울기 {2 * c} · y({label}) = {actual}
        <br />
        {match
          ? "주황색 원을 통과합니다."
          : "주황색 원을 지나지 않습니다."}{" "}
        <strong>해의 수는 {count}</strong>
      </div>
    </RebuiltFigure>
  )
}

export function HeatBoundaryLab() {
  const [t, setT] = useState(0)
  const area = plot([0, Math.PI], [0, 1.1])
  const center = rodHeat(t, Math.PI / 2).toFixed(3)
  return (
    <RebuiltFigure
      label="열 방정식의 초기 조건과 경계 조건"
      title="한 시각의 온도를 가로로 읽어 보세요"
      source={{
        name: "G. Nagy, 2015년판 276쪽 그림 46",
        href: msu + "#page=281",
      }}
      note="원문의 조건에 막대 길이 π, 열확산계수 1, 처음 분포 sin x를 넣었습니다."
    >
      <svg
        style={paper}
        role="img"
        viewBox="0 0 306 151"
        aria-label="양쪽 세로변은 매 시각 온도 0, 바닥은 초기 분포입니다. 가로 점선이 선택한 시각입니다."
      >
        <g fontSize="14" fill={ink} textAnchor="middle">
          <path
            d="M58 12V112H248V12"
            stroke={teal}
            fill="var(--study-cyan-soft)"
            strokeWidth="3"
          />
          <path d="M58 112H248" stroke={blue} strokeWidth="4" />
          <text x="44" y="17">
            t
          </text>
          <text x="29" y="65">
            항상 0
          </text>
          <text x="277" y="65">
            항상 0
          </text>
          <text x="153" y="61">
            막대 내부
          </text>
          <text x="153" y="138">
            처음 온도 sin x
          </text>
          <text x="58" y="132">
            0
          </text>
          <text x="248" y="132">
            π
          </text>
          <text x="291" y="116">
            x
          </text>
          <line
            {...svgLine([58, 112 - t * 46], [248, 112 - t * 46])}
            stroke={red}
            strokeWidth="2"
            strokeDasharray="6 3"
          />
        </g>
      </svg>
      <RangeField
        id="heat-time"
        label="시각 t"
        min={0}
        max={2}
        step={0.1}
        value={t}
        display={t.toFixed(1)}
        onChange={setT}
      />
      <Graph
        area={area}
        axis={["x", "u"]}
        xt={[0, [Math.PI / 2, "π/2"], [Math.PI, "π"]]}
        yt={[0, 0.5, 1]}
        description={`막대 가운데의 온도는 ${center}, 양 끝은 0입니다.`}
      >
        <polyline
          fill="none"
          stroke={blue}
          strokeWidth="2"
          strokeDasharray="5 3"
          points={area.line((x) => rodHeat(0, x))}
        />
        <polyline
          fill="none"
          stroke={red}
          strokeWidth="3"
          points={area.line((x) => rodHeat(t, x))}
        />
        {[0, Math.PI].map((x) => (
          <circle key={x} {...svgCircle(area.point(x, 0), 4)} fill={teal} />
        ))}
      </Graph>
      <div aria-live="polite">
        양 끝 0 · 가운데 {center}
        <br />
        파란 점선은 처음, 주황 실선은 선택한 시각의 온도입니다.
      </div>
    </RebuiltFigure>
  )
}
