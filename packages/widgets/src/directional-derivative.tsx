"use client"

import { lazy, useId, useState, type PointerEvent } from "react"
import { scaleLinear } from "d3-scale"
import { line } from "d3-shape"
import {
  START,
  advance,
  atAngle,
  bearings,
  directionAngles,
  gradient,
  normalizeDirection,
  sampleStep,
  slope,
  slopeTable,
  temperature,
  type Vec2,
} from "@workspace/kinematics/directional-derivative"
import {
  Choices,
  FrictionFigure,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { ModelToggle } from "./model-toggle"
import { LessonData } from "./lesson-data"
import { svgNum as n, svgPoints } from "./svg-number"
import styles from "./directional-derivative.module.css"

const Surface = lazy(() => import("./directional-surface"))
const blue = "var(--fr-accent)",
  red = "var(--fr-force)",
  grid = "var(--fr-border)",
  teal = "var(--fr-cone)"
const graph = {
  className: styles.graph,
  role: "img",
  fontSize: 13,
  fill: "currentColor",
} as const
const coords = (v: Vec2, d = 2) =>
  "(" + fmt(v[0], d) + ", " + fmt(v[1], d) + ")"
const directions = [
  { value: "example", label: "(3, 4)" },
  { value: "east", label: "+x" },
  { value: "north", label: "+y" },
  { value: "up", label: "최대 증가" },
  { value: "tangent", label: "접선" },
  { value: "down", label: "최대 감소" },
] as const
type Heading = keyof typeof bearings

// Inputs are mathematical displacements from the local origin. SVG y points down.
function Arrow({
  v: [x, y],
  color,
  width = 3.5,
}: {
  v: Vec2
  color: string
  width?: number
}) {
  const len = Math.hypot(x, y)
  if (len < 1e-6) return null
  const a = x / len,
    b = -y / len,
    size = Math.min(9, len * 0.63)
  return (
    <g fill={color}>
      <line
        x1="0"
        y1="0"
        x2={n(x - a * size * 0.55)}
        y2={n(-y - b * size * 0.55)}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
      <polygon
        points={svgPoints([
          [x, -y],
          [x - size * (a + b * 0.55), -y - size * (b - a * 0.55)],
          [x - size * (a - b * 0.55), -y - size * (b + a * 0.55)],
        ])}
      />
    </g>
  )
}

const vectors: Vec2[] = [
  [3, 4],
  [6, 8],
  [-3, 4],
  [-3, -4],
  [0, 0],
]
export function UnitVector() {
  const [d, set] = useState<Vec2>(vectors[0]!)
  const [x, y] = d,
    length = Math.hypot(x, y),
    u = normalizeDirection(d)
  const angles = u && directionAngles(u)
  const end = advance(START, d, 1)
  const spacing = Math.max(Math.abs(x), Math.abs(y)) > 4 ? 2 : 1
  const r = 16 / spacing
  return (
    <RebuiltFigure
      label="변위와 단위벡터"
      title="같은 방향을 가리키는 두 화살표"
      source={{
        name: "오리건주립대 1.5절 그림 1.5.1",
        href: "https://books.physics.oregonstate.edu/GVC/unit.html#VectorC",
      }}
      note="동쪽과 북쪽 성분을 더하는 원리로 다시 그렸습니다. 왼쪽은 로봇의 변위이고 오른쪽은 단위가 없는 방향입니다."
    >
      <Choices
        label="변위 (m)"
        options={vectors.map((v) => ({
          value: coords(v, 0),
          label: coords(v, 0),
        }))}
        value={coords(d, 0)}
        onChange={(val) => set(vectors.find((v) => coords(v, 0) === val)!)}
      />
      <RangeField
        id={useId()}
        label="가로 성분"
        min={-8}
        max={8}
        step={1}
        value={x}
        display={x + " m"}
        onChange={(a) => set([a, y])}
      />
      <RangeField
        id={useId()}
        label="세로 성분"
        min={-8}
        max={8}
        step={1}
        value={y}
        display={y + " m"}
        onChange={(a) => set([x, a])}
      />
      <svg
        {...graph}
        viewBox="0 0 320 194"
        aria-label={
          "출발점 P에서 변위 " +
          coords(d, 0) +
          " m, " +
          (u ? "단위벡터 " + coords(u) : "방향을 정할 수 없음")
        }
      >
        <g textAnchor="middle" fontWeight="600">
          <text x="79" y="15">
            변위 d
          </text>
          <text x="242" y="15">
            단위벡터 u
          </text>
        </g>
        <g transform="translate(79 99)">
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d={"M-64 " + (i - 4) * 16 + "h128M" + (i - 4) * 16 + " -64v128"}
              stroke={i === 4 ? "currentColor" : grid}
              opacity={i === 4 ? 0.6 : 1}
            />
          ))}
          <path
            d={"M0 0H" + x * r + "V" + -y * r}
            stroke={teal}
            strokeWidth="2"
            strokeDasharray="4 3"
            fill="none"
          />
          <Arrow v={[x * r, y * r]} color={blue} />
          <circle r="3.5" fill="currentColor" />
          <text x="68" y="5">
            x
          </text>
          <text x="-14" y="-69">
            y
          </text>
        </g>
        <g transform="translate(242 99)">
          <circle r="57" fill="none" stroke={grid} strokeWidth="2" />
          <path d="M-63 0h126M0 -63v126" stroke="currentColor" opacity=".55" />
          {u && (
            <>
              <path
                d={"M0 0H" + n(57 * u[0]) + "V" + n(-57 * u[1])}
                stroke={teal}
                strokeWidth="2"
                strokeDasharray="4 3"
                fill="none"
              />
              <Arrow v={[57 * u[0], 57 * u[1]]} color={red} />
            </>
          )}
          <circle r="3" fill="currentColor" />
          <text x="66" y="5">
            x
          </text>
          <text x="-4" y="-67">
            y
          </text>
        </g>
        <g textAnchor="middle">
          <text x="79" y="187">
            한 칸 {spacing} m
          </text>
          <text x="242" y="187">
            반지름 1
          </text>
        </g>
      </svg>
      <div aria-live="polite">
        <Values
          items={[
            ["도착점 Q (m)", coords(end, 0)],
            ["변위의 크기", fmt(length) + " m"],
          ]}
        />
        {u && angles ? (
          <>
            <Verdict tone="neutral">
              u = {coords(d, 0)} ÷ {fmt(length)} ≈ {coords(u, 3)}
            </Verdict>
            <Values
              items={[
                ["+x축과 이루는 각", fmt(angles[0], 2) + "°"],
                ["+y축과 이루는 각", fmt(angles[1], 2) + "°"],
              ]}
            />
          </>
        ) : (
          <Verdict tone="neutral">
            영벡터입니다. 두 점이 같아서 방향을 정할 수 없습니다.
          </Verdict>
        )}
      </div>
    </RebuiltFigure>
  )
}

// Use exact directions for the presets, even when their angles are not whole degrees.
const grad = gradient(START)
const magnitude = Math.hypot(...grad)
const dialScale = 22
const gradTip: Vec2 = [grad[0] * dialScale, grad[1] * dialScale]
const bearingOf = (u: Vec2) =>
  ((Math.atan2(u[1], u[0]) * 180) / Math.PI + 360) % 360
export function DirectionDial() {
  const [heading, set] = useState<Heading | number>("example")
  const u = typeof heading === "number" ? atAngle(heading) : bearings[heading]
  const angle = typeof heading === "number" ? heading : bearingOf(u)
  const rate = slope(u)
  const cos = Math.min(1, Math.max(-1, rate / magnitude))
  const alpha = (Math.acos(cos) * 180) / Math.PI
  function pick(event: PointerEvent<SVGSVGElement>) {
    const screen = event.currentTarget.getScreenCTM()
    if (!screen) return
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      screen.inverse()
    )
    if (Math.hypot(x - 160, y - 122) > 8)
      set(Math.round(bearingOf([x - 160, 122 - y])) % 360)
  }
  const projection: Vec2 = [rate * u[0] * dialScale, rate * u[1] * dialScale]
  return (
    <FrictionFigure label="이동 방향과 온도 변화율">
      <strong>어느 방향으로 갈 때 가장 빠르게 더워질까요?</strong>
      <Choices<Heading>
        label="방향"
        options={directions}
        value={typeof heading === "string" ? heading : null}
        onChange={set}
      />
      <RangeField
        id={useId()}
        label="+x축부터 반시계"
        min={0}
        max={360}
        step={1}
        value={Math.round(angle)}
        display={fmt(angle, 2) + "°"}
        onChange={set}
      />
      <svg
        {...graph}
        viewBox="0 0 320 250"
        aria-label={
          "방향각 " +
          fmt(angle) +
          "도, 그레이디언트와의 각 " +
          fmt(alpha) +
          "도, 방향 미분 " +
          fmt(rate, 3) +
          " °C/m"
        }
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pick(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e)
        }}
        style={{ touchAction: "none", cursor: "crosshair" }}
      >
        <g transform="translate(160 122)">
          <circle r="106" fill="none" stroke={grid} strokeWidth="2" />
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 15 + ")"}
              d="M0 -105v6"
              stroke="currentColor"
              opacity=".45"
            />
          ))}
          <path d="M-112 0h224M0 -112v224" stroke={grid} />
          <path
            d={line<Vec2>()
              .x((p) => p[0] * 108)
              .y((p) => -p[1] * 108)([[-u[0], -u[1]], u])!}
            stroke={blue}
            strokeDasharray="3 4"
            fill="none"
          />
          <path
            d={line<Vec2>()
              .x((p) => p[0])
              .y((p) => -p[1])([gradTip, projection])!}
            fill="none"
            stroke={red}
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <Arrow v={gradTip} color={red} width={7} />
          <Arrow v={[106 * u[0], 106 * u[1]]} color={blue} />
          <circle
            cx={n(projection[0])}
            cy={n(-projection[1])}
            r="5"
            fill={teal}
            stroke="var(--fr-gap)"
            strokeWidth="1.5"
          />
          <circle r="2" fill="currentColor" />
          <g textAnchor="middle">
            <text y="-110" x="23">
              +y
            </text>
            <text x="127" y="5">
              +x
            </text>
            <text x="-127" y="5">
              −x
            </text>
            <text y="122">−y</text>
          </g>
        </g>
      </svg>
      <div className={styles.key}>
        <span style={{ color: blue }}>이동 방향</span>
        <span style={{ color: red }}>그레이디언트</span>
        <span style={{ color: teal }}>투영점</span>
      </div>
      <p>
        원을 누르거나 슬라이더를 움직입니다. 파란 화살표는 방향만 표시합니다.
        투영점이 화살표 반대편에 있으면 변화율은 음수입니다.
      </p>
      <div aria-live="polite">
        <Values
          items={[
            ["단위벡터 u", coords(u, 3)],
            ["두 방향 사이의 각 α", fmt(alpha, 2) + "°"],
            ["가로 기여 2uₓ", fmt(2 * u[0], 3)],
            ["세로 기여 4uᵧ", fmt(4 * u[1], 3)],
          ]}
        />
        <Verdict tone="neutral">
          방향 미분 {fmt(rate, 3)} °C/m ·{" "}
          {Math.abs(rate) < 1e-10
            ? "첫 순간에는 일정합니다."
            : rate > 0
              ? "더워집니다."
              : "시원해집니다."}
        </Verdict>
      </div>
    </FrictionFigure>
  )
}

const libre =
  "https://math.libretexts.org/Bookshelves/Calculus/Map:_Calculus__Early_Transcendentals_(Stewart)/14:_Partial_Derivatives/14.06:_Directional_Derivatives_and_the_Gradient_Vector#Directional_Derivatives"
const startT = temperature(START)

const sections = [
  { value: "east", label: "동쪽" },
  { value: "north", label: "북쪽" },
  { value: "example", label: "대각선" },
] as const
type Section = (typeof sections)[number]["value"]

export function DirectionSections({
  initial = "east",
}: { initial?: Section } = {}) {
  const [heading, set] = useState<Section>(initial)
  const u = bearings[heading]
  const angle = fmt(bearingOf(u), heading === "example" ? 2 : 0)
  const rate = fmt(slope(u), 1)
  const constraint = {
    east: "y = 1 고정",
    north: "x = 1 고정",
    example: "x와 y 함께 변화",
  }[heading]
  return (
    <RebuiltFigure
      label="동쪽과 북쪽, 대각선의 온도 단면"
      title="같은 점을 어느 방향으로 자를까요?"
      source={{ name: "LibreTexts 14.6절 그림 1", href: libre }}
      note="수업의 온도 지도를 위에서 본 방향과 옆에서 본 단면입니다. 거리가 음수인 곳은 출발점 뒤쪽입니다."
    >
      <Choices<Section>
        label="단면"
        value={heading}
        options={sections}
        onChange={set}
      />
      <svg
        {...graph}
        viewBox="0 0 320 126"
        fontSize="15"
        aria-label={`바닥의 진행 방향, ${angle}도, ${constraint}`}
      >
        <g transform="translate(46 103)">
          <path
            d="M0 -88 V0 H93"
            fill="none"
            stroke="currentColor"
            opacity=".55"
          />
          <text x="-5" y="-70" textAnchor="end">
            +y
          </text>
          <text x="96" y="5">
            +x
          </text>
          <text x="-7" y="12" textAnchor="end">
            P
          </text>
          {heading !== "east" && (
            <path
              d={`M32 0 A32 32 0 0 0 ${n(32 * u[0])} ${n(-32 * u[1])}`}
              fill="none"
              stroke={red}
              strokeWidth="2.5"
            />
          )}
          <Arrow v={[84 * u[0], 84 * u[1]]} color={blue} />
          <circle r="3" fill="currentColor" />
        </g>
        <text x="172" y="25" fontWeight="600">
          위에서 본 바닥
        </text>
        <text x="172" y="54" fill={red}>
          θ = {angle}°
        </text>
        <text x="172" y="83" fill={blue}>
          u = {coords(u, 1)}
        </text>
        <text x="172" y="112">
          {constraint}
        </text>
      </svg>
      <div className={styles.key}>
        <span style={{ color: blue }}>온도 곡선</span>
        <span style={{ color: red }}>접선 (점선)</span>
      </div>
      <SectionPlot u={u} />
      <div aria-live="polite">
        출발점 온도 {startT} °C · 접선 기울기 <strong>{rate} °C/m</strong>
      </div>
    </RebuiltFigure>
  )
}

function SectionPlot({ u, h }: { u: Vec2; h?: number }) {
  const derivative = slope(u)
  const sample = h === undefined ? null : sampleStep(u, h)
  const data = Array.from({ length: 101 }, (_, i) => (i - 50) / 50)
  const x = scaleLinear([-1, 1], [40, 300])
  const actual = (s: number) => temperature(advance(START, u, s))
  const tangent = (s: number) => startT + s * derivative
  const low = Math.floor(Math.min(...data.map(actual), ...[-1, 1].map(tangent)))
  const high = Math.ceil(Math.max(actual(-1), actual(1)))
  // Keep both axes fixed to compare slopes. Fit the data more closely in
  // the later experiment where we study the gap between two lines.
  const y = scaleLinear(sample ? [low, high] : [18, 30], [180, 34])
  const draw = (fn: (s: number) => number, points: number[]) =>
    line<number>()
      .x(x)
      .y((s) => y(fn(s)))(points)!
  return (
    <svg
      {...graph}
      viewBox="0 0 320 222"
      aria-label={
        sample
          ? `온도 단면, 앞쪽 ${fmt(sample.after, 6)} °C, 뒤쪽 ${fmt(sample.before, 6)} °C`
          : `온도 단면, 출발점의 접선 기울기 ${fmt(derivative, 1)} °C/m`
      }
    >
      <text x="40" y="18">
        온도 (°C)
      </text>
      <text x="300" y="18" textAnchor="end">
        {h === undefined ? "옆에서 본 단면" : `h = ${fmt(h)} m`}
      </text>
      {y.ticks(4).map((t) => (
        <g key={t}>
          <path d={"M40 " + n(y(t)) + "h260"} stroke={grid} />
          <text x="32" y={n(y(t) + 4)} textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      {[-1, -0.5, 0, 0.5, 1].map((t) => (
        <g key={t}>
          <path
            d={"M" + x(t) + " 34v146"}
            stroke={t === 0 ? "currentColor" : grid}
            opacity=".55"
          />
          <text x={x(t)} y="197" textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      <text x="170" y="218" textAnchor="middle">
        출발점 기준 거리 s (m)
      </text>
      <path d={draw(actual, data)} fill="none" stroke={blue} strokeWidth="3" />
      <path
        d={draw(tangent, [-1, 1])}
        stroke={red}
        strokeDasharray="6 3"
        strokeWidth="2.5"
      />
      {sample && h !== undefined && (
        <>
          <path
            d={draw((s) => startT + s * sample.forward, [0, h])}
            stroke={teal}
            strokeWidth="3"
          />
          {[-h, h].map((t) => (
            <path
              key={t}
              d={"M" + n(x(t)) + " 180V" + n(y(actual(t)))}
              stroke="currentColor"
              strokeDasharray="2 3"
              opacity=".5"
            />
          ))}
          <circle
            cx={n(x(-h))}
            cy={n(y(sample.before))}
            r="4"
            fill="var(--fr-gap)"
            stroke={blue}
            strokeWidth="2"
          />
          <circle cx={n(x(h))} cy={n(y(sample.after))} r="4" fill={teal} />
        </>
      )}
      <circle cx={x(0)} cy={n(y(startT))} r="4" fill="currentColor" />
    </svg>
  )
}

export function DirectionLimit() {
  const [heading, set] = useState<Heading>("example")
  const [cm, seek] = useState(100)
  const u = bearings[heading],
    h = cm / 100
  const { derivative, after, forward, central, error, predicted } = sampleStep(
    u,
    h
  )
  return (
    <>
      <RebuiltFigure
        label="한 걸음의 평균과 출발점의 기울기"
        title="한 걸음을 줄이면 두 기울기가 가까워질까요?"
        source={{ name: "LibreTexts 14.6절 방향 미분 그림 1", href: libre }}
        note="수업의 온도 식으로 이동 방향의 수직 단면과 접선을 그렸습니다."
      >
        <Choices<Heading>
          label="방향"
          value={heading}
          options={directions}
          onChange={set}
        />
        <Choices
          label="거리 h"
          options={[100, 50, 10, 1].map((v) => ({
            label: v + " cm",
            value: String(v),
          }))}
          value={String(cm)}
          onChange={(v) => seek(Number(v))}
        />
        <RangeField
          id={useId()}
          label="한 걸음"
          min={1}
          max={100}
          step={1}
          value={cm}
          onChange={seek}
          display={fmt(h) + " m"}
        />
        <SectionPlot u={u} h={h} />
        <div className={styles.key}>
          <span style={{ color: blue }}>온도 곡선</span>
          <span style={{ color: red }}>접선 (점선)</span>
          <span style={{ color: teal }}>앞쪽 secant</span>
        </div>
        <p>
          빈 원은 뒤쪽, 검은색 또는 흰색 점은 출발점, 초록색 점은 앞쪽입니다.
          출발점과 앞쪽 점을 이은 직선이 secant입니다.
        </p>
        <div aria-live="polite">
          <Values
            items={[
              ["앞쪽 온도", fmt(after, 6) + " °C"],
              ["접선으로 예측", fmt(predicted, 6) + " °C"],
              ["출발점 방향 미분", fmt(derivative, 4) + " °C/m"],
              ["앞뒤 두 점의 기울기", fmt(central, 4) + " °C/m"],
            ]}
          />
          <Verdict tone="neutral">
            앞쪽 기울기 ({fmt(after, 6)} − {startT}) ÷ {fmt(h)} ≈{" "}
            {fmt(forward, 4)} °C/m
          </Verdict>
          <strong>방향 미분과의 차이 {fmt(error, 4)} °C/m</strong>
        </div>
        <ModelToggle>
          <Surface u={u} h={h} />
        </ModelToggle>
      </RebuiltFigure>
      <LessonData
        title="한 걸음의 길이와 앞쪽 기울기"
        description="한 행을 고르면 그 거리에서 세 기울기를 비교합니다. 방향을 바꾸면 표도 바뀝니다."
        highlight="min"
        columns={[
          { label: "거리 h", unit: "m", digits: 2 },
          { label: "앞쪽 기울기", unit: "°C/m", digits: 4 },
          { label: "방향 미분", unit: "°C/m", digits: 4 },
          { label: "앞뒤 기울기", unit: "°C/m", digits: 4 },
          { label: "앞쪽 오차", unit: "°C/m", digits: 4 },
          { label: "앞쪽 온도", unit: "°C", digits: 6 },
        ]}
        rows={() => slopeTable(u)}
        step={cm - 1}
        onSeek={(i) => seek(i + 1)}
      />
    </>
  )
}
