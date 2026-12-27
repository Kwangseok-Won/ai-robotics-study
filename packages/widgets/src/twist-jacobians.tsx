"use client"

import { useId, useState } from "react"
import { twistJacobians } from "@workspace/kinematics/twist-jacobians"
import { arrow, Choices, fmt, RangeField } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgNum, svgPoints } from "./svg-number"

type Pair = [number, number]
type Motion = ReturnType<typeof twistJacobians>
type Matrix = "space" | "body" | "point"
const presets = [
  { label: "J1만", u: 1, v: 0 },
  { label: "J2만", u: 0, v: 1 },
  { label: "반대로", u: 1, v: -1 },
  { label: "정지", u: 0, v: 0 },
]
const blue = "var(--fr-normal)"
const orange = "var(--fr-tangent)"
const green = "var(--fr-stick)"
const pair = ([x, y]: Pair) => `(${fmt(x)}, ${fmt(y)})`
const screen = ([x, y]: Pair): Pair => [
  svgNum(144 + 58 * x),
  svgNum(144 - 58 * y),
]

function Vector({
  start,
  delta,
  color,
  scale,
}: {
  start: Pair
  delta: Pair
  color: string
  scale: number
}) {
  const shaft = arrow(
    start,
    [start[0] + scale * delta[0], start[1] - scale * delta[1]],
    8
  )
  if (!shaft)
    return (
      <circle
        {...svgCircle(start, 4)}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
      />
    )
  return (
    <g>
      <line {...shaft.line} stroke={color} strokeWidth="3.5" />
      <polygon points={shaft.head} fill={color} />
    </g>
  )
}

function VelocityPlot({ motion: m }: { motion: Motion }) {
  const origin = screen([0, 0])
  const tip = screen(m.tip)
  const elbow = screen(m.elbow)
  const spatial: Pair = [m.vs[1], m.vs[2]]
  return (
    <svg
      viewBox="0 0 288 288"
      role="img"
      aria-label={`공간 좌표계에서 끝점 위치 ${pair(m.tip)} m, 끝점 속도 ${pair(m.velocity)} m/s, 마지막 링크의 속도장을 원점까지 연장한 값 ${pair(spatial)} m/s`}
      fill="currentColor"
      fontSize="14"
      textAnchor="middle"
    >
      {[-2, -1, 0, 1, 2].map((n) => {
        const [x, y] = screen([n, n])
        const stroke = n === 0 ? "var(--fr-muted)" : "var(--fr-border)"
        return (
          <g key={n}>
            <line x1={x} y1="28" x2={x} y2="260" stroke={stroke} />
            <line x1="28" y1={y} x2="260" y2={y} stroke={stroke} />
            <text x={x} y="282">
              {n}
            </text>
            <text x="11" y={svgNum(y + 5)}>
              {n}
            </text>
          </g>
        )
      })}
      <text x="279" y="149">
        x
      </text>
      <text x="144" y="13">
        y
      </text>
      <polyline
        points={svgPoints([origin, elbow, tip])}
        stroke="var(--fr-faint)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle
        {...svgCircle(elbow, 5)}
        fill="var(--fr-surface)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        {...svgCircle(origin, 7)}
        fill="var(--fr-surface)"
        stroke={blue}
        strokeWidth="1.5"
      />
      <circle
        {...svgCircle(tip, 7)}
        fill="var(--fr-surface)"
        stroke={orange}
        strokeWidth="1.5"
      />
      <Vector start={origin} delta={spatial} color={blue} scale={23.2} />
      <Vector start={tip} delta={m.velocity} color={orange} scale={23.2} />
    </svg>
  )
}

function Readout({
  name,
  delta,
  color,
}: {
  name: string
  delta: Pair
  color: string
}) {
  return (
    <div className="readout">
      <svg viewBox="0 0 62 62" width="56" height="56" aria-hidden="true">
        <path d="M1 31H61M31 1V61" stroke="var(--fr-faint)" />
        <Vector start={[31, 31]} delta={delta} color={color} scale={10} />
      </svg>
      <div>
        <b style={{ color }}>{name}</b>
        <div>{pair(delta)} m/s</div>
      </div>
      <style jsx>{`
        .readout {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          border-top: 1px solid var(--fr-border);
          padding: 0.3rem 0;
        }
        svg {
          flex: none;
        }
      `}</style>
    </div>
  )
}

function Columns({
  motion: m,
  u,
  v,
}: {
  motion: Motion
  u: number
  v: number
}) {
  const [which, setWhich] = useState<Matrix>("space")
  const values = which === "space" ? m.vs : which === "body" ? m.vb : m.velocity
  const labels = which === "point" ? ["ẋ", "ẏ"] : ["ωz", "vx", "vy"]
  const [left, right] = m[which].at(-1)!
  return (
    <div className="columns">
      <Choices<Matrix>
        label="열 비교"
        value={which}
        onChange={setWhich}
        options={[
          { label: "공간", value: "space" },
          { label: "물체", value: "body" },
          { label: "끝점", value: "point" },
        ]}
      />
      <div>첫째 열에 u, 둘째 열에 v를 곱하고 같은 행끼리 더합니다.</div>
      <div className="matrix">
        <b>
          J<sub>{which === "space" ? "s" : which === "body" ? "b" : "p"}</sub>
        </b>
        <b>1열</b>
        <b>2열</b>
        <b>결과</b>
        {m[which].map(([c1, c2], i) => (
          <div className="row" key={labels[i]}>
            <b>{labels[i]}</b>
            <span>{fmt(c1)}</span>
            <span>{fmt(c2)}</span>
            <strong>{fmt(values[i]!)}</strong>
          </div>
        ))}
      </div>
      <div>
        {labels.at(-1)} 행의 계산 (m/s)
        <div className="work">
          {fmt(left)} × ({fmt(u, 1)}) + {fmt(right)} × ({fmt(v, 1)}) ≈{" "}
          {fmt(values.at(-1)!)}
        </div>
      </div>
      <small>
        {which === "point"
          ? "두 결과의 단위는 m/s입니다."
          : "ωz는 rad/s, 나머지 결과는 m/s입니다."}{" "}
        결과는 반올림하기 전 값으로 계산합니다.
      </small>
      <style jsx>{`
        .matrix {
          display: grid;
          grid-template-columns: auto repeat(3, minmax(0, 1fr));
          font-variant-numeric: tabular-nums;
          margin: 0.6rem 0;
        }
        .row {
          display: contents;
        }
        b,
        span,
        strong {
          text-align: right;
          border-bottom: 1px solid var(--fr-border);
          padding: 0.35rem 0.2rem;
        }
        b:first-child {
          text-align: left;
        }
        strong {
          color: var(--fr-normal);
          background: var(--fr-gap);
        }
        .work {
          word-break: normal;
          margin: 0.3rem 0;
        }
        small {
          color: var(--fr-muted);
          font-size: 0.82rem;
        }
      `}</style>
    </div>
  )
}

export function TwistJacobians() {
  const id = useId()
  const [a, setA] = useState(0)
  const [b, setB] = useState(90)
  const [u, setU] = useState(1)
  const [v, setV] = useState(0)
  const motion = twistJacobians(a, b, u, v)
  const current = presets.find((p) => p.u === u && p.v === v)
  return (
    <RebuiltFigure
      label="공간 트위스트와 물체 트위스트 비교"
      title="원점에서 속도장이 0이면 끝점도 멈출까요?"
      source={{
        name: "Modern Robotics 2017년 5월 공개본 172쪽 그림 5.1",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=190",
      }}
      note="그림의 2R 팔에 5.1.4절 식 (5.19)와 (5.20)을 적용했습니다. 링크 길이는 앞 수업과 같은 1 m와 0.8 m로 정했습니다."
    >
      <div className="lab">
        <Choices
          label="joint 속도"
          options={presets.map((p) => ({ value: p.label, label: p.label }))}
          value={current?.label ?? null}
          onChange={(label) => {
            const p = presets.find((p) => p.label === label)!
            setU(p.u)
            setV(p.v)
          }}
        />
        <div className="comparison">
          <div className="plot">
            <VelocityPlot motion={motion} />
            <div>한 칸 1 m · 화살표 한 칸 2.5 m/s</div>
            <div>끝점 p = {pair(motion.tip)} m</div>
            <div>물체 x축의 방향 θ₁ + θ₂ = {a + b}°</div>
          </div>
          <div>
            <Readout
              name="원점의 속도장 · 공간 축"
              color={blue}
              delta={[motion.vs[1], motion.vs[2]]}
            />
            <Readout
              name="끝점 속도 · 공간 축"
              color={orange}
              delta={motion.velocity}
            />
            <Readout
              name="끝점 속도 · 물체 축"
              color={green}
              delta={[motion.vb[1], motion.vb[2]]}
            />
            <b>각속도 ωz = {fmt(motion.vs[0])} rad/s</b>
          </div>
        </div>
        <p>
          파란색은 마지막 링크의 운동을 원점까지 연장한 값입니다. 받침대는
          고정되어 있습니다. 주황색과 초록색은 같은 끝점 속도를 서로 다른 축에서
          읽은 값입니다. 속도가 0이면 화살표 자리에 고리가 보입니다.
        </p>
        <div className="controls">
          <div>
            <RangeField
              id={id + "a"}
              label="각도 θ₁"
              value={a}
              display={a + "°"}
              min={-180}
              max={180}
              step={1}
              onChange={setA}
            />
            <RangeField
              id={id + "b"}
              label="각도 θ₂"
              value={b}
              display={b + "°"}
              min={-180}
              max={180}
              step={1}
              onChange={setB}
            />
            <button
              type="button"
              onClick={() => {
                setA(0)
                setB(90)
              }}
            >
              처음 자세
            </button>
            <RangeField
              id={id + "u"}
              label="속도 u"
              value={u}
              display={fmt(u, 1)}
              min={-1}
              max={1}
              step={0.1}
              onChange={setU}
            />
            <RangeField
              id={id + "v"}
              label="속도 v"
              value={v}
              display={fmt(v, 1)}
              min={-1}
              max={1}
              step={0.1}
              onChange={setV}
            />
            <div>u와 v는 각각 J1, J2의 각속도입니다. 단위는 rad/s입니다.</div>
          </div>
          <Columns motion={motion} u={u} v={v} />
        </div>
      </div>
      <style jsx>{`
        .lab {
          font-variant-numeric: tabular-nums;
        }
        .lab :global(.choice) {
          min-height: 2.75rem;
          flex: 1 1 auto;
          padding: 0.3rem;
        }
        .lab :global(input) {
          min-height: 2.75rem;
        }
        .lab :global(.field) {
          grid-template-columns: 4.5rem minmax(0, 1fr) 3.5rem;
        }
        .lab :global(.field label) {
          grid-column: auto;
        }
        .comparison,
        .controls {
          display: grid;
          align-items: center;
          gap: 0.8rem;
        }
        .plot {
          font-size: 0.82rem;
          text-align: center;
        }
        .plot :global(svg) {
          display: block;
          width: 100%;
          margin: auto;
          max-width: 20rem;
        }
        button {
          background: var(--fr-gap);
          color: inherit;
          font: inherit;
          cursor: pointer;
          border: 1px solid var(--fr-border);
          border-radius: 0.4rem;
          min-height: 2.75rem;
          padding: 0.3rem 0.6rem;
        }
        p {
          border-left: 3px solid var(--fr-normal);
          padding: 0.55rem 0.7rem;
          margin: 0.8rem 0;
          background: var(--fr-gap);
        }
        @container (min-width: 500px) {
          .comparison,
          .controls {
            grid-template-columns: 1fr 1fr;
            gap: 1.2rem;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
