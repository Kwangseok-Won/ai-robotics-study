"use client"

import { useId, useState } from "react"
import { scaleLinear } from "d3-scale"
import { line } from "d3-shape"
import {
  jacobianTable,
  solveJacobian,
} from "@workspace/kinematics/jacobian-lab"
import { Choices, RangeField, Values, Verdict, fmt } from "./friction-shared"
import { LessonData } from "./lesson-data"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgLine, svgNum as n, svgPoints } from "./svg-number"
import styles from "./jacobian-lab.module.css"

type Pair = readonly [number, number]
type Pose = ReturnType<typeof solveJacobian>
const blue = "var(--fr-accent)",
  red = "var(--fr-force)",
  teal = "var(--fr-cone)",
  grid = "var(--fr-border)"
const pair = (x: number, y: number, d = 3) =>
  "(" + fmt(x, d) + ", " + fmt(y, d) + ")"
// Both coordinate plots use equal scales along x and y.
function Grid({ origin: [x, y], step }: { origin: Pair; step: number }) {
  return (
    <g>
      {Array.from({ length: 11 }, (_, i) => i - 5).map((i) => (
        <g
          stroke={i === 0 ? "currentColor" : grid}
          opacity={i === 0 ? 0.6 : 1}
          key={i}
        >
          <line x1={x + step * i} x2={x + step * i} y1={8} y2={222} />
          <line x1={8} x2={272} y1={y + step * i} y2={y + step * i} />
        </g>
      ))}
    </g>
  )
}

function Arm({ pose: p }: { pose: Pose }) {
  const s = 78
  const start = [87, 115] as const,
    elbow = [87 + s, 115] as const
  const end: Pair = [87 + s * p.x, 115 - s * p.y]
  // Swapping the two absolute link headings leaves their vector sum unchanged.
  const other: Pair = [end[0] - s, end[1]]
  return (
    <div className={styles.panel}>
      <strong>두 자세의 도착점</strong>
      <svg
        role="img"
        aria-label={
          "두 자세에서 같은 End-effector 위치 " + pair(p.x, p.y) + " m"
        }
        viewBox="0 0 280 230"
        fontSize={13}
      >
        <Grid origin={start} step={39} />
        <text x="259" y="107">
          +x
        </text>
        <text x="95" y="23">
          +y
        </text>
        <circle
          cx={elbow[0]}
          cy={elbow[1]}
          r={s}
          fill="none"
          stroke={teal}
          strokeDasharray="2 4"
        />
        <polyline
          points={svgPoints([start, other, end])}
          stroke={red}
          strokeDasharray="6 4"
          fill="none"
          strokeWidth={4}
        />
        <circle cx={n(other[0])} cy={n(other[1])} r="7" fill={red} />
        <polyline
          points={svgPoints([start, elbow, end])}
          stroke={blue}
          strokeWidth={7}
          strokeLinejoin="round"
          fill="none"
        />
        {[start, elbow, end].map(([x, y], i) => (
          <circle
            key={i}
            cx={n(x)}
            cy={n(y)}
            r={i === 2 ? 7 : 6}
            fill={i === 2 ? teal : "currentColor"}
            stroke="var(--ifm-background-color, Canvas)"
            strokeWidth={1.5}
          />
        ))}
      </svg>
      <small>한 칸 0.5 m · 끝점 {pair(p.x, p.y)} m</small>
    </div>
  )
}

function Patch({ pose: p }: { pose: Pose }) {
  // A 0.01 rad input step gives one centimetre per m/rad.
  const point = (x: number, y: number): Pair => [140 + 44 * x, 154 - 44 * y]
  const o = point(0, 0),
    a = point(p.j11, p.j21),
    b = point(p.j12, p.j22),
    c = point(p.j11 + p.j12, p.j21 + p.j22)
  return (
    <div className={styles.panel}>
      <strong>두 열이 만드는 평행사변형</strong>
      <svg
        role="img"
        aria-label={
          "선형 근사의 넓이 " + fmt(Math.abs(p.det), 4) + " 제곱센티미터"
        }
        viewBox="0 0 280 230"
        fontSize={13}
      >
        <Grid origin={o} step={44} />
        <text x={236} y={145}>
          +x
        </text>
        <text x={149} y={21}>
          +y
        </text>
        <polygon
          points={svgPoints([o, a, c, b])}
          fill={teal}
          fillOpacity={0.22}
          stroke={teal}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <line {...svgLine(o, a)} stroke={blue} strokeWidth={5} />
        <line {...svgLine(o, b)} stroke={red} strokeWidth={3} />
        {[o, a, b, c].map(([x, y], i) => (
          <circle
            key={i}
            cx={n(x)}
            cy={n(y)}
            r="5"
            fill={["currentColor", blue, red, teal][i]}
          />
        ))}
      </svg>
      <small>한 칸 1 cm · 넓이 {fmt(Math.abs(p.det), 4)} cm²</small>
    </div>
  )
}

function Elbow({
  degrees,
  set,
  signed = false,
}: {
  degrees: number
  set: (v: number) => void
  signed?: boolean
}) {
  return (
    <>
      <Choices
        label="팔꿈치"
        value={String(degrees)}
        options={(signed ? [90, 30, 0, -30, -90] : [90, 30, 5, 1, 0]).map(
          (v) => ({ value: String(v), label: v + "°" })
        )}
        onChange={(v) => set(Number(v))}
      />
      <RangeField
        id={useId()}
        label="상대각 q₂"
        min={signed ? -150 : 0}
        max={signed ? 150 : 90}
        step={1}
        value={degrees}
        onChange={set}
        display={degrees + "°"}
      />
    </>
  )
}

export function JacobianPatch() {
  const [q, set] = useState(90)
  const p = solveJacobian(q)
  return (
    <RebuiltFigure
      label="로봇 팔과 작은 넓이"
      title="두 joint를 각각 0.01 rad 돌리면 어디로 갈까요?"
      source={{
        name: "Monroe Community College 14.7절 그림 4",
        href: "https://math.libretexts.org/Courses/Monroe_Community_College/MTH_212_Calculus_III/Chapter_14%3A_Multiple_Integration/14.7%3A_Change_of_Variables_in_Multiple_Integrals_(Jacobians)#Jacobians-2615",
      }}
      note="작은 직사각형의 두 변을 2R 로봇 팔의 자코비안으로 옮겨 그렸습니다."
    >
      <Elbow degrees={q} set={set} signed />
      <div className={styles.pair}>
        <Arm pose={p} />
        <Patch pose={p} />
      </div>
      <p>
        팔의 파란 실선은 {pair(0, q, 0)}°, 붉은 점선은 {pair(q, -q, 0)}°입니다.
        넓이 그림은 파란 팔을 기준으로 그립니다. 검은색 또는 흰색 점에서 출발해
        두 변을 더하면 초록색 점에 닿습니다.
      </p>
      <div aria-live="polite">
        <Values
          items={[
            ["어깨만 회전 · 파란 변", pair(p.j11, p.j21) + " cm"],
            ["팔꿈치만 회전 · 붉은 변", pair(p.j12, p.j22) + " cm"],
          ]}
        />
        <Verdict tone="neutral">
          det J = {fmt(p.det, 4)} ·{" "}
          {q === 0
            ? "두 변이 겹쳐 넓이가 0입니다."
            : q > 0
              ? "첫째 변에서 둘째 변으로 반시계 방향입니다."
              : "첫째 변에서 둘째 변으로 시계 방향입니다."}
        </Verdict>
      </div>
    </RebuiltFigure>
  )
}

type Sweep = { lambda: number; pose: Pose }[]
function Tradeoff({
  rows,
  degree,
  damping,
  metric,
}: {
  rows: Sweep
  degree: number
  damping: number
  metric: "dampedNorm" | "error"
}) {
  const rates = metric === "dampedNorm"
  const title = rates
    ? "두 joint 각속도의 노름 (rad/s)"
    : "손끝 속도 오차 (m/s)"
  const color = rates ? blue : red
  const x = scaleLinear().domain([0, 0.5]).range([55, 260])
  const top = rates ? Math.max(0.1, ...rows.map((r) => r.pose.dampedNorm)) : 0.1
  // Fixed tick divisions avoid different "nice" bounds after SSR rounding.
  const ceiling = Math.ceil(n(top) * 10) / 10
  const y = scaleLinear().domain([0, ceiling]).range([125, 12])
  const path = line<Sweep[number]>()
    .x((r) => n(x(r.lambda)))
    .y((r) => n(y(r.pose[metric])))
  const value = rows[damping - 1]!.pose[metric]
  return (
    <div className={styles.panel}>
      <strong>{title}</strong>
      <svg
        role="img"
        aria-label={degree + "°에서 감쇠 계수에 따른 " + title}
        viewBox="0 0 280 166"
        fontSize={12}
      >
        {[0, n(ceiling / 4), n(ceiling / 2), n((3 * ceiling) / 4), ceiling].map(
          (v) => (
            <g key={v}>
              <text x={47} y={n(y(v) + 4)} textAnchor="end">
                {v}
              </text>
              <line x1="55" x2="260" y1={n(y(v))} y2={n(y(v))} stroke={grid} />
            </g>
          )
        )}
        {[0, 0.1, 0.2, 0.3, 0.4, 0.5].map((v) => (
          <text x={n(x(v))} y="143" textAnchor="middle" key={v}>
            {v}
          </text>
        ))}
        <text x={156} y={162} textAnchor="middle">
          감쇠 계수 λ
        </text>
        <path
          d={path(rows) ?? ""}
          stroke={color}
          strokeWidth={3}
          strokeLinejoin="round"
          fill="none"
        />
        <line
          x1={n(x(damping / 100))}
          x2={n(x(damping / 100))}
          y1={12}
          y2={125}
          stroke="currentColor"
          strokeDasharray="3 3"
        />
        <circle cx={n(x(damping / 100))} cy={n(y(value))} r="5" fill={color} />
      </svg>
      <small>
        λ = {fmt(damping / 100)}에서 {fmt(value, 5)} {rates ? "rad/s" : "m/s"}
      </small>
    </div>
  )
}

export function DampedVelocity() {
  const [q, set] = useState(5)
  const [d, setD] = useState(10)
  const rows = Array.from({ length: 50 }, (_, i) => ({
    lambda: (i + 1) / 100,
    pose: solveJacobian(q, (i + 1) / 100),
  }))
  const p = rows[d - 1]!.pose
  const sweep = () =>
    jacobianTable(d / 100).map(([angle, det, q1, q2, norm, vx, vy, err]) => [
      angle,
      err,
      norm,
      vx,
      vy,
      q1,
      q2,
      det,
    ])
  return (
    <>
      <RebuiltFigure
        label="감쇠와 손끝 속도"
        title="손끝을 오른쪽으로 0.1 m/s 움직이기"
        source={{
          name: "Buss 10쪽 식 (10)",
          href: "https://mathweb.ucsd.edu/~sbuss/ResearchWeb/ikmethods/iksurvey.pdf#page=10",
        }}
        note="2R 로봇 팔에서 감쇠 계수 50개로 계산했습니다. 각 그래프의 세로축 단위와 눈금을 확인하세요."
      >
        <Elbow degrees={q} set={set} />
        <Values
          items={[
            ["목표 속도", "(0.1, 0) m/s"],
            [
              "정확히 맞추는 joint 속도",
              p.exact1 === null || p.exact2 === null
                ? "해가 없습니다"
                : pair(p.exact1, p.exact2, 5) + " rad/s",
            ],
          ]}
        />
        <Choices
          label="감쇠 계수"
          value={String(d)}
          options={[1, 10, 50].map((v) => ({
            value: String(v),
            label: fmt(v / 100),
          }))}
          onChange={(v) => setD(Number(v))}
        />
        <RangeField
          id={useId()}
          label="λ"
          min={1}
          max={50}
          step={1}
          value={d}
          onChange={setD}
          display={fmt(d / 100)}
        />
        <div aria-live="polite">
          <Values
            items={[
              [
                "감쇠를 넣은 joint 속도",
                pair(p.damped1, p.damped2, 5) + " rad/s",
              ],
              ["그때의 손끝 속도", pair(p.vx, p.vy, 5) + " m/s"],
            ]}
          />
          <Verdict tone="neutral">
            속도 오차 {fmt(p.error, 5)} m/s ·{" "}
            {q === 0
              ? "팔이 펴져 오른쪽 속도를 만들 수 없습니다."
              : "두 속도 벡터를 뺀 뒤 그 길이를 잽니다."}
          </Verdict>
        </div>
        <div className={styles.pair}>
          <Tradeoff rows={rows} degree={q} damping={d} metric="dampedNorm" />
          <Tradeoff rows={rows} degree={q} damping={d} metric="error" />
        </div>
      </RebuiltFigure>
      <LessonData
        title="팔꿈치 각도에 따른 손끝 속도 오차"
        description="감쇠 계수를 고정하고 0°부터 90°까지 1°씩 계산합니다. 행을 고르면 위 실습의 각도가 바뀝니다."
        highlight="max"
        columns={[
          { label: "팔꿈치", unit: "°", digits: 0 },
          { label: "속도 오차", unit: "m/s", digits: 5 },
          { label: "각속도 노름", unit: "rad/s", digits: 5 },
          { label: "가로 속도", unit: "m/s", digits: 5 },
          { label: "세로 속도", unit: "m/s", digits: 5 },
          { label: "어깨 속도", unit: "rad/s", digits: 5 },
          { label: "팔꿈치 속도", unit: "rad/s", digits: 5 },
          { label: "det J", digits: 5 },
        ]}
        rows={sweep}
        step={q}
        onSeek={set}
      />
    </>
  )
}
