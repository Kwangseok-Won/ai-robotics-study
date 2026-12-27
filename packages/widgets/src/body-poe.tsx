"use client"

import { useId, useState } from "react"
import { bodyPoe, bodyPoeLengths } from "@workspace/kinematics/body-poe"
import {
  planar3rJointPoints,
  degToRad,
  type JointAngles,
} from "@workspace/kinematics/planar3r"
import { Choices, fmt, RangeField } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Point = [number, number]
const poses: { label: string; angles: JointAngles }[] = [
  { label: "홈 자세", angles: [0, 0, 0] },
  { label: "joint 2만 90°", angles: [0, 90, 0] },
  { label: "반대로 두 번", angles: [90, -90, 0] },
  { label: "예제 자세", angles: [30, 45, -60] },
]
const home = planar3rJointPoints(bodyPoeLengths, [0, 0, 0])
const reach = home[3]![0]
const blue = "var(--fr-normal)"
const red = "var(--fr-slip)"
const green = "var(--fr-stick)"
const pair = ([x, y]: Point) => `(${fmt(x, 3)}, ${fmt(y, 3)})`

function HomeAxes({ body }: { body: boolean }) {
  const origin = body ? reach : 0
  const x = (q: number) => svgNum(24 + 120 * q)
  const q2 = home[1]![0] - origin
  return (
    <div>
      <svg
        role="img"
        aria-label={`홈 자세에서 joint 1, 2, 3과 끝점의 x 좌표는 차례로 ${home.map(([q]) => fmt(q - origin, 1)).join(", ")} m입니다.`}
        viewBox="0 0 312 81"
        fill="currentColor"
        textAnchor="middle"
        fontSize="15"
      >
        <path d="M24 37H288" stroke="var(--fr-faint)" strokeWidth="6" />
        <line
          x1={x(origin)}
          y1="37"
          x2={x(home[1]![0])}
          y2="37"
          stroke={blue}
          strokeWidth="6"
        />
        {home.map(([q], i) => (
          <g key={i} transform={`translate(${x(q)} 37)`}>
            <text y="-20">{i === 3 ? "끝점" : i + 1}</text>
            <circle
              r="7"
              fill={q === origin ? blue : "var(--fr-surface)"}
              stroke={q === origin || i === 1 ? blue : "currentColor"}
              strokeWidth="2.5"
            />
            <text
              y="32"
              fontWeight={i === 1 || q === origin ? 700 : 400}
              fill={i === 1 || q === origin ? blue : "currentColor"}
            >
              {fmt(q - origin, 1)}
            </text>
          </g>
        ))}
      </svg>
      <div>
        홈 자세에서 joint 2는 원점에서 {body ? "왼쪽" : "오른쪽"}으로{" "}
        {fmt(Math.abs(q2), 1)} m에 있습니다. 축 위 점의 x 좌표가{" "}
        <b>{fmt(q2, 1)}</b> m이므로 {body ? "B₂" : "S₂"}의 v<sub>y</sub>는{" "}
        <b>{fmt(-q2, 1)}</b> m입니다.
      </div>
    </div>
  )
}

function ArmGrid({
  points,
  end,
  wrong,
}: {
  points: Point[]
  end: Point
  wrong: Point | null
}) {
  // Keep the scale fixed unless the counterexample leaves the ordinary plot.
  const right = Math.max(3, Math.ceil(svgNum(wrong?.[0] ?? 0)))
  const height = Math.max(2, Math.ceil(svgNum(Math.abs(wrong?.[1] ?? 0))))
  const scale = Math.min(240 / (right + 2), 90 / height)
  const screen = ([x, y]: Point): Point => [
    svgNum(40 + (x + 2) * scale),
    svgNum(120 - y * scale),
  ]
  const [x0, y0] = screen([0, 0])
  const [x1, y1] = screen([right, height])
  const [x2, y2] = screen([-2, -height])
  const ticks = Array.from(
    { length: Math.max(right, height) + height + 1 },
    (_, i) => i - height
  )
  return (
    <svg
      viewBox="0 0 310 250"
      fill="currentColor"
      role="img"
      textAnchor="middle"
      fontSize="14"
      aria-label={`공간 좌표계의 끝점은 ${pair(end)} m입니다.${wrong ? " 축을 바꾸지 않은 계산은 " + pair(wrong) + " m입니다." : ""}`}
    >
      <g fill="var(--fr-muted)">
        {ticks.map((n) => {
          const [x, y] = screen([n, n])
          const stroke = n === 0 ? "var(--fr-muted)" : "var(--fr-border)"
          return (
            <g key={n}>
              {n >= -2 && n <= right && (
                <>
                  <line x1={x} x2={x} y1={y1} y2={y2} stroke={stroke} />
                  <text x={x} y={svgNum(y2 + 24)}>
                    {n}
                  </text>
                </>
              )}
              {n <= height && (
                <>
                  <line x1={x2} x2={x1} y1={y} y2={y} stroke={stroke} />
                  <text x="11" y={svgNum(y + 5)}>
                    {n}
                  </text>
                </>
              )}
            </g>
          )
        })}
        <text x="302" y={svgNum(y0 + 5)}>
          x
        </text>
        <text x={x0} y="12">
          y
        </text>
      </g>
      <polyline
        points={svgPoints(home.map(screen))}
        stroke="var(--fr-muted)"
        strokeDasharray="4 4"
        strokeWidth="2"
        fill="none"
      />
      <polyline
        points={svgPoints(points.map(screen))}
        stroke={blue}
        strokeWidth="7"
        strokeLinejoin="round"
        fill="none"
      />
      {points.slice(0, 3).map((p, i) => (
        <circle
          key={i}
          {...svgCircle(screen(p), 5)}
          stroke={blue}
          strokeWidth="2.5"
          fill="var(--fr-surface)"
        />
      ))}
      {wrong && (
        <line
          {...svgLine(screen(end), screen(wrong))}
          stroke={red}
          strokeWidth="1.8"
          strokeDasharray="3 4"
        />
      )}
      <circle
        {...svgCircle(screen(end), 7)}
        fill={green}
        stroke="var(--fr-surface)"
        strokeWidth="2"
      />
      {wrong && (
        <path
          transform={`translate(${screen(wrong).join(" ")})`}
          d="M-6 -6L6 6M-6 6L6 -6"
          stroke={red}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

export function BodyPoe() {
  const id = useId()
  const [angles, setAngles] = useState<JointAngles>(poses[1]!.angles)
  const [frame, setFrame] = useState<"space" | "body">("space")
  const [compare, setCompare] = useState(true)
  const { space, body, wrong, phi } = bodyPoe(angles)
  const [a, b, c] = angles
  const points = planar3rJointPoints(bodyPoeLengths, [
    degToRad(a),
    degToRad(b),
    degToRad(c),
  ])
  const chosen = poses.find((p) =>
    p.angles.every((v, i) => v === angles[i])
  )?.label
  return (
    <RebuiltFigure
      label="홈 자세의 축과 두 지수 곱 비교"
      title="축을 어디에서 읽어야 두 끝점이 같을까요?"
      source={{
        name: "Modern Robotics 4.1.3절과 대응 영상 4.1.2",
        href: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/4-1-2-product-of-exponentials-formula-in-the-end-effector-frame/",
      }}
      note="영상의 RPR 팔 대신 첫 수업의 평면 3R 팔에 같은 원리를 적용했습니다. 링크 길이는 1.0, 0.8, 0.4 m입니다."
    >
      <div className="lab">
        <div className="ruler">
          <Choices<"space" | "body">
            label="축을 읽는 원점"
            value={frame}
            onChange={setFrame}
            options={[
              { value: "space", label: "공간 {s}" },
              { value: "body", label: "홈 끝점 {b}" },
            ]}
          />
          <HomeAxes body={frame === "body"} />
        </div>
        <Choices
          label="자세"
          value={chosen ?? null}
          options={poses.map(({ label }) => ({ label, value: label }))}
          onChange={(value) =>
            setAngles(poses.find((p) => p.label === value)!.angles)
          }
        />
        <div className="grid">
          <div>
            <ArmGrid
              points={points}
              end={body}
              wrong={compare ? wrong : null}
            />
            <div className="caption">
              공간 좌표계 · 한 칸 1 m · 방향 φ = {phi}°
            </div>
          </div>
          <div>
            {angles.map((value, i) => (
              <RangeField
                key={i}
                id={id + i}
                label={`joint ${i + 1}`}
                min={-180}
                max={180}
                step={1}
                value={value}
                display={`${value}°`}
                onChange={(next) => {
                  const updated: JointAngles = [...angles]
                  updated[i] = next
                  setAngles(updated)
                }}
              />
            ))}
            <div className="readings">
              <div>
                <b>S 뒤에 M</b>
                <span>{pair(space)} m</span>
              </div>
              <div style={{ color: green }}>
                <b>● M 뒤에 B</b>
                <span>{pair(body)} m</span>
              </div>
              <div style={{ color: red }}>
                <label>
                  <input
                    type="checkbox"
                    checked={compare}
                    onChange={(event) => setCompare(event.target.checked)}
                  />{" "}
                  S를 그대로 쓰면
                </label>
                {compare && <span>× {pair(wrong)} m</span>}
              </div>
            </div>
          </div>
        </div>
        {compare && (
          <div className="explain">
            {phi % 360 === 0
              ? "세 각을 더하면 처음과 방향이 같습니다. 남은 이동과 M은 모두 평행이동이므로 순서를 바꿔도 끝점이 겹칩니다."
              : "×는 M을 앞으로 옮기고도 축을 S로 둔 결과입니다. 빨간 점선은 실제 끝점과의 차이입니다."}
          </div>
        )}
      </div>
      <style jsx>{`
        .lab {
          font-variant-numeric: tabular-nums;
        }
        .lab :global(.choice) {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0.25rem;
        }
        .lab :global(input[type="range"]) {
          min-height: 2.75rem;
        }
        .lab :global(svg) {
          display: block;
          max-width: 23rem;
          width: 100%;
          margin: 0 auto;
        }
        .ruler {
          padding-bottom: 0.8rem;
          border-bottom: 1px solid var(--fr-border);
          margin-bottom: 0.8rem;
        }
        .grid {
          display: grid;
          gap: 0.5rem;
          align-items: center;
        }
        .caption {
          color: var(--fr-muted);
          font-size: 0.83rem;
          text-align: center;
        }
        .readings > div {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.25rem;
          padding: 0.4rem 0;
          border-top: 1px solid var(--fr-border);
        }
        .readings label {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          cursor: pointer;
          min-height: 2.75rem;
        }
        input[type="checkbox"] {
          accent-color: var(--fr-slip);
          width: 1rem;
          height: 1rem;
          margin: 0;
        }
        .explain {
          padding: 0.7rem;
          border-radius: 0.4rem;
          background: var(--fr-gap);
        }
        @container (min-width: 570px) {
          .grid {
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
          }
        }
        @container (max-width: 360px) {
          .lab :global(.choices-label) {
            flex-basis: 100%;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
