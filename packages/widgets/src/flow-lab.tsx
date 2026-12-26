"use client"

import { lazy, useId, useMemo, useState } from "react"
import {
  Choices,
  Legend,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { formation, formationTable, velocity } from "./flow-math"
import { LessonData } from "./lesson-data"
import { ModelToggle } from "./model-toggle"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgPoints } from "./svg-number"

const FlowModel = lazy(() => import("./flow-model"))

const presets = [
  { value: "mixed", label: "처음", a: 0.5, b: 1 },
  { value: "expand", label: "팽창", a: 1, b: 0 },
  { value: "shrink", label: "수축", a: -1, b: 0 },
  { value: "ccw", label: "반시계", a: 0, b: 1 },
  { value: "cw", label: "시계", a: 0, b: -1 },
] as const

const grid = [-2, -1, 0, 1, 2]
const columns = [
  { label: "시간", unit: "s", digits: 2 },
  { label: "넓이", unit: "m²" },
  { label: "첫 로봇 x", unit: "m" },
  { label: "첫 로봇 y", unit: "m" },
  { label: "회전각", unit: "rad", digits: 4 },
]

const blue = "var(--fr-accent)",
  teal = "var(--fr-cone)",
  red = "var(--fr-force)"
const scale = 46
const mapPoint = ([x, y]: readonly [number, number]) =>
  [x * scale, -y * scale] as const

function FlowMap({ a, b, t }: { a: number; b: number; t: number }) {
  const { points, area, angle } = formation(a, b, t)
  const trace = Array.from({ length: 41 }, (_, i) =>
    mapPoint(formation(a, b, (t * i) / 40).points[0])
  )
  return (
    <svg
      role="img"
      aria-label={`위에서 본 속도장. ${fmt(t)}초 뒤 넓이 ${fmt(area, 3)} m², 회전각 ${fmt(angle, 4)} rad.`}
      viewBox="-156 -156 312 326"
      style={{
        width: "100%",
        maxWidth: "23rem",
        display: "block",
        margin: "auto",
      }}
      fill="currentColor"
      fontSize="13"
    >
      {grid.map((i) => (
        <path
          key={i}
          d={`M-138 ${i * scale}h276M${i * scale} -138v276`}
          stroke={i === 0 ? "var(--fr-faint)" : "var(--fr-border)"}
        />
      ))}
      <text x="128" y="-6">
        +x
      </text>
      <text x="6" y="-132">
        +y
      </text>
      <path d="M-44 149v7h46v-7" stroke="currentColor" fill="none" />
      <text x="9" y="158">
        1 m
      </text>
      <polygon
        points={svgPoints(points.map(mapPoint))}
        fill={teal}
        fillOpacity=".1"
        stroke={teal}
        strokeWidth="2.4"
      />
      <path
        d="M46 0L0 -46L-46 0L0 46Z"
        stroke="var(--fr-muted)"
        strokeWidth="1.5"
        strokeDasharray="3 4"
        fill="none"
      />
      {grid.flatMap((x) =>
        grid.map((y) => {
          const [vx, vy] = velocity(a, b, x, y)
          const [sx, sy] = mapPoint([x, y])
          const vector = arrow([sx, sy], [sx + 11 * vx, sy - 11 * vy], 7)
          return (
            <g key={x + "," + y} fill={blue}>
              <circle cx={sx} cy={sy} r="1.8" />
              {vector && (
                <>
                  <line {...vector.line} stroke={blue} strokeWidth="2.2" />
                  <polygon points={vector.head} />
                </>
              )}
            </g>
          )
        })
      )}
      <polyline
        points={svgPoints(trace)}
        fill="none"
        stroke={red}
        strokeWidth="2.2"
      />
      {points.map((point, i) => (
        <circle
          key={i}
          {...svgCircle(mapPoint(point), i === 0 ? 6 : 4.5)}
          fill={i === 0 ? red : teal}
          stroke="var(--fr-gap)"
          strokeWidth="1.6"
        />
      ))}
    </svg>
  )
}

export function FlowLab() {
  const id = useId()
  const [a, setA] = useState(0.5)
  const [b, setB] = useState(1)
  const [step, setStep] = useState(50)
  const t = step / 100
  const { x, y, area, angle, div, curl } = formation(a, b, t)
  const rows = useMemo(() => formationTable(a, b), [a, b])
  const [u, v] = velocity(a, b, 1, 0)
  return (
    <RebuiltFigure
      label="네 로봇의 속도장"
      title="네 로봇이 만드는 정사각형은 얼마나 커지고 돌아갈까요?"
      source={{
        name: "Curl 예제 2",
        href: "https://en.wikipedia.org/w/index.php?title=Curl_(mathematics)&oldid=1377736611#Example_2",
      }}
      note="시계 방향으로 도는 속도장에 팽창과 수축을 더하고, 네 로봇이 명령 속도를 그대로 따른다고 가정했습니다."
    >
      <Choices
        label="속도장"
        options={presets}
        value={presets.find((p) => p.a === a && p.b === b)?.value ?? null}
        onChange={(value) => {
          const p = presets.find((item) => item.value === value)!
          setA(p.a)
          setB(p.b)
        }}
      />
      <div className="flow">
        <div>
          <FlowMap a={a} b={b} t={t} />
          <Legend
            items={[
              { tone: "accent", label: "속도", shape: "line" },
              { tone: "weight", label: "처음", shape: "dash" },
              { tone: "cone", label: "현재" },
              { tone: "force", label: "첫 로봇과 경로" },
            ]}
          />
        </div>
        <div>
          <RangeField
            id={id + "a"}
            label="팽창 계수 a"
            min={-1}
            max={1}
            step={0.25}
            value={a}
            onChange={setA}
            display={fmt(a) + " /s"}
          />
          <RangeField
            id={id + "b"}
            label="각속도 b"
            min={-1}
            max={1}
            step={0.25}
            value={b}
            onChange={setB}
            display={fmt(b) + " rad/s"}
          />
          <RangeField
            id={id + "t"}
            label="경과 시간 t"
            min={0}
            max={1}
            step={0.01}
            value={t}
            onChange={(v) => setStep(Math.round(v * 100))}
            display={fmt(t) + " s"}
          />
          <Values
            items={[
              ["속도 F(1, 0)", `(${fmt(u)}, ${fmt(v)}) m/s`],
              ["발산", fmt(div) + " /s"],
              ["curl의 z 성분", fmt(curl) + " /s"],
              ["첫 로봇 위치", `(${fmt(x, 3)}, ${fmt(y, 3)}) m`],
              ["넓이", fmt(area, 3) + " m²"],
              ["회전각", fmt(angle, 4) + " rad"],
            ]}
          />
        </div>
      </div>
      <Verdict tone="neutral">
        {a > 0
          ? "넓이가 커집니다."
          : a < 0
            ? "넓이가 작아집니다."
            : "넓이는 그대로입니다."}{" "}
        {b > 0
          ? "반시계 방향으로 돕니다."
          : b < 0
            ? "시계 방향으로 돕니다."
            : "회전하지 않습니다."}
      </Verdict>
      <ModelToggle>
        <FlowModel a={a} b={b} t={t} />
      </ModelToggle>
      <LessonData
        title="네 로봇이 둘러싼 넓이"
        description="속도장을 고정하고 0.01초마다 위치와 넓이를 구합니다. 행을 고르면 그림의 시간이 바뀝니다."
        columns={columns}
        rows={rows}
        step={step}
        onSeek={setStep}
      />
      <style jsx>{`
        .flow {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 17rem), 1fr)
          );
          gap: 1rem;
          align-items: center;
          margin: 0.6rem 0;
        }
      `}</style>
    </RebuiltFigure>
  )
}
