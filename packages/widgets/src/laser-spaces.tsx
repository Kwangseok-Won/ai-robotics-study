"use client"

import { useId, useState, type ReactNode } from "react"
import {
  combinations,
  equivalentCommand,
  laserColumn,
  laserProjection,
  laserSpaces,
  type CommandCount,
} from "@workspace/kinematics/laser-spaces"
import { Choices, fmt, RangeField, Values } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum, svgPoints } from "./svg-number"

const blue = "var(--fr-accent)"
const red = "var(--fr-force)"
const green = "var(--fr-stick)"
const grid = "var(--fr-faint)"
const preface =
  "https://math.mit.edu/~gs/linearalgebra/ila6/Introduction%20to%20Linear%20Algebra%206th%20edition_02.pdf"
const tuple = (p: readonly number[]) => "(" + p.join(", ") + ")"

function Diagram({
  height,
  description,
  children,
}: {
  height: number
  description: string
  children: ReactNode
}) {
  return (
    <svg
      viewBox={"0 0 320 " + height}
      role="img"
      aria-label={description}
      textAnchor="middle"
      fontSize={15}
      fill="currentColor"
      style={{ display: "block", width: "100%", maxWidth: 460, margin: "auto" }}
    >
      {children}
    </svg>
  )
}

const columns = ["첫째", "둘째", "셋째", "넷째"]
const basisNames = ["a₁", "a₂", "a₄"]
function Factorization() {
  const [key, select] = useState("2")
  const j = Number(key) as 0 | 1 | 2 | 3
  const weights = combinations[j]
  const point = laserColumn(j)
  const terms = basisNames.filter((_, i) => weights[i]).join(" + ")
  return (
    <RebuiltFigure
      label="독립인 세 열로 네 명령 복원하기"
      title="각 버튼에 필요한 열을 골라 보세요"
      source={{
        name: "Gilbert Strang, Introduction to Linear Algebra 6판, 머리말 vii쪽",
        href: preface + "#page=4",
      }}
      note="책의 네 열을 그대로 사용했습니다. 선택한 한 열을 만드는 데 필요한 숫자를 강조했습니다."
    >
      <Choices
        label="복원할 열"
        options={columns.map((label, i) => ({ value: String(i), label }))}
        value={key}
        onChange={select}
      />
      <Diagram
        height={208}
        description={
          columns[j] +
          " 열은 " +
          terms +
          "이며 좌표는 " +
          tuple(point) +
          "입니다."
        }
      >
        <text x="69" y="22" fill={blue}>
          C · 독립인 열
        </text>
        <text x="233" y="22" fill={red}>
          R · 조합 방법
        </text>
        <path
          d="M17 45H10V150H17 M119 45H126V150H119 M171 45H164V150H171 M302 45H309V150H302"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
        <text x="145" y="104" fontSize="20">
          ×
        </text>
        {([0, 1, 3] as const).map((col, i) => (
          <g
            key={col}
            transform={"translate(" + (32 + 36 * i) + " 0)"}
            fill={weights[i] ? blue : "currentColor"}
          >
            {weights[i] === 1 && (
              <rect
                x="-15"
                y="47"
                width="30"
                height="101"
                rx="6"
                fillOpacity=".15"
              />
            )}
            {laserColumn(col).map((x, k) => (
              <text y={70 + 33 * k} key={k} fontSize="19">
                {x}
              </text>
            ))}
            <text y="171">{basisNames[i]}</text>
          </g>
        ))}
        {combinations.map((c, k) => (
          <g
            key={k}
            transform={"translate(" + (186 + k * 34) + " 0)"}
            fill={j === k ? red : "currentColor"}
          >
            {j === k && (
              <rect
                x="-14"
                y="47"
                width="28"
                height="101"
                rx="6"
                fillOpacity=".15"
              />
            )}
            {c.map((x, i) => (
              <text
                key={i}
                y={70 + 33 * i}
                fontSize="19"
                fontWeight={j === k && x === 1 ? 700 : 400}
              >
                {x}
              </text>
            ))}
            <text y="171">{k + 1}</text>
          </g>
        ))}
        <text y="201" x="160">
          {terms} = {tuple(point)}
        </text>
      </Diagram>
      <div aria-live="polite">
        <Values
          items={[
            ["선택한 열의 계수", tuple(weights)],
            ["이동량 (cm)", tuple(point)],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

const notes = {
  2: "두 버튼은 서로 독립입니다. 아무리 눌러도 평면에 수직인 방향으로는 움직일 수 없습니다.",
  3: "셋째 버튼은 첫 두 버튼의 합입니다. 같은 점에 이르는 방법이 늘어나고 도착점은 여전히 한 평면을 채웁니다.",
  4: "넷째 버튼으로 평면 밖까지 갑니다. 셋째 버튼을 첫 두 버튼으로 대체할 자유는 그대로 남습니다.",
}
function Subspaces() {
  const [key, select] = useState("3")
  const n = Number(key) as CommandCount
  const { rank, nullity, leftNullity } = laserSpaces(n)
  const symbol = ({ 2: "A", 3: "B", 4: "D" } as const)[n]
  return (
    <RebuiltFigure
      label="입력과 출력의 네 기본 부분 공간"
      title="버튼을 늘리면 어느 차원이 달라질까요?"
      source={{
        name: "Gilbert Strang, Introduction to Linear Algebra 6판, 머리말 viii쪽",
        href: preface + "#page=5",
      }}
      note="원문 왼쪽의 입력을 버튼 배율로, 오른쪽의 출력을 이동량으로 나타냈습니다. 칸마다 적은 숫자는 차원입니다. 0차원 공간에도 영벡터는 있습니다."
    >
      <Choices
        label="버튼 수"
        options={["2", "3", "4"].map((value) => ({
          value,
          label: value + "개",
        }))}
        value={key}
        onChange={select}
      />
      <Diagram
        height={242}
        description={
          "명령 " +
          n +
          "차원 중 행공간 " +
          rank +
          ", 영공간 " +
          nullity +
          ". 이동량 3차원 중 열공간 " +
          rank +
          ", 왼쪽 영공간 " +
          leftNullity +
          "."
        }
      >
        <text x="72" y="21">
          입력 · 명령 {n}개
        </text>
        <text x="248" y="21">
          출력 · 좌표 3개
        </text>
        {(
          [
            ["행공간", rank],
            ["열공간", rank],
            ["영공간", nullity],
            ["왼쪽 영공간", leftNullity],
          ] as const
        ).map(([label, dim], i) => (
          <g
            key={label}
            transform={
              "translate(" + (i % 2 ? 248 : 72) + " " + (i < 2 ? 72 : 185) + ")"
            }
            fill={i < 2 ? blue : red}
          >
            <rect
              x="-64"
              y="-36"
              width="128"
              height="72"
              rx="8"
              fillOpacity=".09"
              stroke="currentColor"
              strokeOpacity=".28"
            />
            <text y="-10" fill="currentColor">
              {label}
            </text>
            <text y="20" fontSize="21" fontWeight="bold">
              {dim}차원
            </text>
          </g>
        ))}
        <path
          d="M138 73H181l-7 -5m7 5l-7 5"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        />
        <text x="160" y="58">
          {symbol}
        </text>
        {[72, 248].map((x) => (
          <text x={x} y="137" key={x} fontSize="24">
            ⊥
          </text>
        ))}
      </Diagram>
      <div aria-live="polite">{notes[n]}</div>
    </RebuiltFigure>
  )
}

function Multiplier({
  label,
  value,
  set,
}: {
  label: string
  value: number
  set: (v: number) => void
}) {
  const id = useId()
  return (
    <>
      <Choices
        label={label}
        options={["0", "0.5", "1", "1.5", "2"].map((v) => ({
          value: v,
          label: v,
        }))}
        value={String(value)}
        onChange={(v) => set(Number(v))}
      />
      <RangeField
        id={id}
        label="미세 조절"
        min={0}
        max={2}
        step={0.05}
        value={value}
        display={fmt(value)}
        onChange={set}
      />
    </>
  )
}

function ShortCommand() {
  const [t, set] = useState(0)
  const { command, cost, dot } = equivalentCommand(t)
  const pos = (v: number): [number, number] => [
    46 + 120 * v,
    168 - 36 * (equivalentCommand(v).cost - 2),
  ]
  const [x, y] = pos(t)
  return (
    <RebuiltFigure
      label="도착점은 같고 길이가 다른 명령"
      title="세 버튼을 얼마나 나눠 누르면 좋을까요?"
      source={{
        name: "MIT 18.06SC, Orthogonal vectors and subspaces, 1쪽",
        href: "https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/fdce42d9c8d8dc4eac7a9db3c1978e18_MIT18_06SCF11_Ses2.1sum.pdf#page=1",
      }}
      note="행공간과 영공간의 직교를 세 버튼에 적용했습니다. 세 배율의 제곱을 더해 그래프를 그렸습니다."
    >
      <Multiplier label="셋째 배율 t" value={t} set={set} />
      <Diagram
        height={216}
        description={
          "t가 " +
          fmt(t) +
          "일 때 세 배율의 제곱합은 " +
          fmt(cost, 3) +
          "입니다. t가 1일 때 가장 작습니다."
        }
      >
        <text x="46" y="20" textAnchor="start">
          명령의 길이 제곱
        </text>
        {[2, 3, 4, 5].map((n, i) => (
          <g key={n} transform={"translate(0 " + (168 - 36 * i) + ")"}>
            <text x="23" y="5">
              {n}
            </text>
            <path d="M38 0H294" stroke={grid} />
          </g>
        ))}
        <path d="M166 43V176" stroke={green} strokeDasharray="4 3" />
        <polyline
          points={svgPoints(Array.from({ length: 81 }, (_, i) => pos(i / 40)))}
          stroke={blue}
          strokeWidth="3"
          fill="none"
        />
        {[0, 0.5, 1, 1.5, 2].map((v) => (
          <text key={v} x={pos(v)[0]} y="197">
            {v}
          </text>
        ))}
        <text x="309" y="197">
          t
        </text>
        <circle cx={svgNum(x)} cy={svgNum(y)} r="6" fill={red} />
      </Diagram>
      <div aria-live="polite">
        <Values
          items={[
            ["명령", tuple(command.map((v) => Number(fmt(v))))],
            ["제곱합", fmt(cost, 4)],
            ["영공간 방향과 내적", fmt(dot)],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

function ClosestPoint() {
  const [scale, set] = useState(0)
  const { point, minimum, error } = laserProjection(scale)
  // True lengths in the cross section through the goal, origin and projection.
  const foot = 50 + 180 * Math.hypot(...point)
  const top = 194 - 180 * minimum
  const x = 50 + (foot - 50) * scale
  return (
    <RebuiltFigure
      label="목표에서 이동 평면까지 최단 거리"
      title="바로 위 1 cm에 가장 가까운 점을 찾아보세요"
      source={{
        name: "MIT 18.06SC, Projections onto subspaces, 1쪽 그림 1과 2쪽",
        href: "https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/00e9c8f0eafedeab21a3d079a17ed3d8_MIT18_06SCF11_Ses2.2sum.pdf#page=1",
      }}
      note="원점 O, 목표 b, 정사영 p를 지나는 단면입니다. 이 단면에서 이동 평면은 가로선으로 보입니다. 축척은 두 축에서 같습니다."
    >
      <Multiplier label="후보 배율 k" value={scale} set={set} />
      <Diagram
        height={244}
        description={
          "목표 b와 후보 kp 사이의 거리는 " + fmt(error, 3) + " cm입니다."
        }
      >
        <path d="M20 194H300" stroke={blue} strokeWidth="3" />
        <polyline
          points={svgPoints([
            [50, 194],
            [foot, top],
            [foot, 194],
          ])}
          fill="none"
          stroke="currentColor"
          strokeDasharray="5 4"
          strokeWidth="1.6"
        />
        <path
          d={"M" + svgNum(foot) + " 181h13v13"}
          fill="none"
          stroke="currentColor"
        />
        <text x={svgNum(foot)} y={svgNum(top - 15)}>
          목표 b
        </text>
        <text x="59" y="111">
          1 cm
        </text>
        <text x="222" y="69" fill={green}>
          수직 거리
        </text>
        <text x="222" y="90" fill={green}>
          {fmt(minimum, 3)} cm
        </text>
        <circle cx="50" cy="194" r="4" />
        <circle cx={svgNum(foot)} cy="194" r="5.5" fill={green} />
        <text x="50" y="217">
          O
        </text>
        <text x={svgNum(foot)} y="217" fill={green}>
          p
        </text>
        <line
          x1={svgNum(foot)}
          y1={svgNum(top)}
          x2={svgNum(x)}
          y2="194"
          stroke={red}
          strokeWidth="3"
        />
        <circle cx={svgNum(foot)} cy={svgNum(top)} r="5" />
        <circle
          cx={svgNum(x)}
          cy="194"
          r="7.5"
          stroke={red}
          strokeWidth="3"
          fill="none"
        />
        <text x={svgNum(x)} y="239" fill={red}>
          후보
        </text>
      </Diagram>
      <div aria-live="polite">
        <Values
          items={[
            ["목표까지 거리", fmt(error, 3) + " cm"],
            ["최단 거리", fmt(minimum, 3) + " cm"],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

const labs = {
  factor: Factorization,
  spaces: Subspaces,
  command: ShortCommand,
  projection: ClosestPoint,
}
export function LaserSpacesLab({
  mode = "spaces",
}: {
  mode?: keyof typeof labs
}) {
  const Lab = labs[mode]
  return <Lab />
}
