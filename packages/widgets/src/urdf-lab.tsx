"use client"

import { useId, useState } from "react"
import { urdfPose } from "@workspace/kinematics/urdf"
import { Choices, RangeField, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum } from "./svg-number"

type Branch = "tip" | "camera"
type Point = [number, number]
const branches = {
  tip: {
    parent: "forearm",
    xyz: "0.8 0 0",
    path: "base → upper → forearm → tip",
  },
  camera: { parent: "upper", xyz: "0.5 0.2 0", path: "base → upper → camera" },
}
const poses = [
  { label: "홈 자세", a: 0, b: 0 },
  { label: "J2만 90°", a: 0, b: 90 },
  { label: "J1 90°, J2 −90°", a: 90, b: -90 },
  { label: "두 축 함께", a: 30, b: 60 },
]
const active = "var(--fr-normal)"
const quiet = "var(--fr-muted)"
const surface = "var(--fr-surface)"
const pair = ([x, y]: Point) => `(${fmt(x, 3)}, ${fmt(y, 3)})`

// Boxes are links. Each labelled edge is one joint, including the two fixed mounts.
function LinkTree({ selected }: { selected: Branch }) {
  const tool = selected === "tip"
  const nodes = [
    ["base", 130, 18, true],
    ["upper", 130, 78, true],
    ["forearm", 52, 138, tool],
    ["camera", 208, 138, !tool],
    ["tip", 52, 198, tool],
  ] as const
  return (
    <svg
      role="img"
      aria-label={`강조한 링크 경로는 ${branches[selected].path}입니다. upper에서 두 가지로 갈라집니다.`}
      viewBox="0 0 260 216"
      textAnchor="middle"
      fontSize="15"
      fill="currentColor"
    >
      <g strokeWidth="3" fill="none" strokeLinejoin="round">
        <path d="M130 33V63M130 93V100" stroke={active} />
        <path
          d="M130 100H52V123M52 153V183"
          stroke={tool ? active : quiet}
          strokeDasharray={tool ? undefined : "4 4"}
        />
        <path
          d="M130 100H208V123"
          stroke={tool ? quiet : active}
          strokeDasharray={tool ? "4 4" : undefined}
        />
      </g>
      <g fontSize="13">
        <text x="149" y="53">
          J1
        </text>
        <text x="71" y="117">
          J2
        </text>
        <text x="179" y="117">
          fixed
        </text>
        <text x="82" y="173">
          fixed
        </text>
      </g>
      {nodes.map(([name, x, y, on]) => (
        <g key={name} transform={`translate(${x} ${y})`}>
          <rect
            x="-47"
            y="-15"
            width="94"
            height="30"
            rx="7"
            stroke={on ? active : quiet}
            strokeWidth={on ? 2.5 : 1}
            fill={selected === name ? "var(--fr-body)" : surface}
          />
          <text y="5" fill={on ? active : quiet} fontWeight={on ? 700 : 400}>
            {name}
          </text>
        </g>
      ))}
    </svg>
  )
}

const ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4]
const screen = ([x, y]: Point): Point => [
  svgNum(98 + 66 * x),
  svgNum(151 - 66 * y),
]
function Arm({
  pose,
  selected,
}: {
  pose: ReturnType<typeof urdfPose>
  selected: Branch
}) {
  const tip = screen(pose.tip)
  const camera = screen(pose.camera)
  const elbow = screen(pose.elbow)
  const base = screen([0, 0])
  const tool = selected === "tip"
  return (
    <svg
      role="img"
      aria-label={`위에서 본 팔입니다. base 기준 J2는 ${pair(pose.elbow)}, 원 tip은 ${pair(pose.tip)}, 사각형 camera는 ${pair(pose.camera)} m입니다.`}
      viewBox="0 0 260 310"
      fontSize="14"
      fill="currentColor"
      textAnchor="middle"
    >
      <g fill={quiet}>
        {ticks.map((n) => {
          const [x, y] = screen([n / 2, n / 2])
          const stroke = n === 0 ? quiet : "var(--fr-border)"
          return (
            <g key={n}>
              {n >= -2 && (
                <line x1={x} y1="19" x2={x} y2="283" stroke={stroke} />
              )}
              <line x1="32" y1={y} x2="230" y2={y} stroke={stroke} />
              {n % 2 === 0 && (
                <text x="12" y={svgNum(y + 5)}>
                  {n / 2}
                </text>
              )}
              {n >= -2 && n % 2 === 0 && (
                <text x={x} y="303">
                  {n / 2}
                </text>
              )}
            </g>
          )
        })}
        <text x="247" y="156">
          x
        </text>
        <text x="98" y="12">
          y
        </text>
      </g>
      <g strokeLinecap="round">
        <line {...svgLine(base, elbow)} stroke={active} strokeWidth="7" />
        <line
          {...svgLine(elbow, tip)}
          stroke={tool ? active : quiet}
          strokeWidth="6"
          strokeDasharray={tool ? undefined : "6 5"}
        />
        <line
          {...svgLine(base, camera)}
          stroke={tool ? quiet : active}
          strokeWidth="2"
          strokeDasharray="3 4"
        />
      </g>
      <circle
        {...svgCircle(base, 8)}
        fill={surface}
        stroke={active}
        strokeWidth="3"
      />
      <circle
        {...svgCircle(elbow, 6)}
        fill={surface}
        stroke={tool ? active : quiet}
        strokeWidth="2"
      />
      <circle
        {...svgCircle(tip, 7)}
        fill={tool ? active : quiet}
        stroke={surface}
        strokeWidth="2"
      />
      <rect
        x={svgNum(camera[0] - 6)}
        y={svgNum(camera[1] - 6)}
        width="12"
        height="12"
        fill={tool ? quiet : active}
        stroke={surface}
        strokeWidth="2"
      />
    </svg>
  )
}

export function UrdfLab({ initialLink = "tip" }: { initialLink?: Branch }) {
  const id = useId()
  const [selected, setSelected] = useState<Branch>(initialLink)
  const [{ a, b }, setAngles] = useState({ a: 0, b: 0 })
  const pose = urdfPose(a, b)
  const branch = branches[selected]
  const current = poses.find((p) => p.a === a && p.b === b)
  return (
    <RebuiltFigure
      label="URDF의 링크 트리와 평면 2R 팔"
      title="J2를 돌리면 카메라도 따라갈까요?"
      source={{
        name: "Modern Robotics 2017년 5월 공개본 154쪽 그림 4.10",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=172",
      }}
      note="링크를 상자에, joint를 선에 표시했습니다. 수업용 평면 2R 팔은 upper에서 갈라집니다. tip과 camera는 각각 부모 링크에 고정했습니다."
    >
      <div className="lab">
        <Choices<Branch>
          label="추적할 링크"
          options={[
            { label: "tip", value: "tip" },
            { label: "camera", value: "camera" },
          ]}
          value={selected}
          onChange={setSelected}
        />
        <div className="pair">
          <div>
            <LinkTree selected={selected} />
            <strong>{branch.path}</strong>
          </div>
          <div>
            <Arm pose={pose} selected={selected} />
            <div>base 기준 · 한 칸 0.5 m</div>
          </div>
        </div>
        <div className="readings">
          <div style={{ color: selected === "tip" ? active : quiet }}>
            <b>● tip</b>
            <span>{pair(pose.tip)} m</span>
          </div>
          <div style={{ color: selected === "camera" ? active : quiet }}>
            <b>■ camera</b>
            <span>{pair(pose.camera)} m</span>
          </div>
        </div>
        <Choices
          label="자세"
          options={poses.map((p) => ({ label: p.label, value: p.label }))}
          value={current?.label ?? null}
          onChange={(name) => {
            const p = poses.find((p) => p.label === name)!
            setAngles({ a: p.a, b: p.b })
          }}
        />
        <RangeField
          id={id + "a"}
          label="J1"
          value={a}
          display={`${a}°`}
          min={-90}
          max={90}
          step={1}
          onChange={(v) => setAngles({ a: v, b })}
        />
        <RangeField
          id={id + "b"}
          label="J2"
          value={b}
          display={`${b}°`}
          min={-90}
          max={90}
          step={1}
          onChange={(v) => setAngles({ a, b: v })}
        />
        <div className="explain">
          <b>
            {branch.parent} → {selected}
          </b>
          <code>{`<joint name="${selected}_mount" type="fixed">
  <parent link="${branch.parent}"/>
  <child link="${selected}"/>
  <origin xyz="${branch.xyz}"/>
</joint>`}</code>
          {selected === "tip"
            ? "tip은 forearm의 x축 방향으로 0.8 m 떨어져 있습니다. J2를 돌리면 forearm의 x축과 tip이 함께 돕니다."
            : "camera는 upper의 원점에서 x 방향으로 0.5 m, y 방향으로 0.2 m 떨어져 있습니다. J2를 지나지 않으므로 J2만 돌리면 camera의 위치는 그대로입니다."}
        </div>
      </div>
      <style jsx>{`
        .lab {
          font-variant-numeric: tabular-nums;
        }
        .lab :global(.choice) {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0.3rem;
        }
        .lab :global(input) {
          min-height: 2.75rem;
        }
        .pair {
          display: grid;
          align-items: center;
          gap: 1rem;
          text-align: center;
          font-size: 0.85rem;
          margin: 0.8rem 0;
        }
        .pair :global(svg) {
          width: 100%;
          max-width: 18rem;
          margin: 0 auto 0.4rem;
          display: block;
        }
        strong {
          color: var(--fr-normal);
        }
        .readings > div {
          display: flex;
          gap: 0.35rem;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          border-top: 1px solid var(--fr-border);
          padding: 0.45rem 0;
        }
        .explain {
          background: var(--fr-gap);
          padding: 0.7rem;
          border-radius: 0.5rem;
        }
        code {
          color: inherit;
          background: none;
          white-space: pre-wrap;
          display: block;
          margin: 0.6rem 0;
          font-size: 0.82rem;
          border: 0;
          overflow-wrap: anywhere;
          word-break: normal;
          padding: 0;
        }
        @container (min-width: 480px) {
          .pair {
            grid-template-columns: 1fr 1fr;
          }
        }
        @container (max-width: 360px) {
          .lab :global(.field) {
            grid-template-columns: 2rem minmax(0, 1fr) 3.1rem;
          }
          .lab :global(.field label) {
            grid-column: auto;
          }
        }
        @container (max-width: 300px) {
          .lab :global(.choices-label) {
            flex-basis: 100%;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
