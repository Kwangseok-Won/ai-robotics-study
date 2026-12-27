"use client"

import { useState, type ReactNode } from "react"
import {
  sumRotation,
  halfAnglePoint,
  baseLengths,
} from "@workspace/kinematics/trig-identities"
import { Choices, Values, fmt, DEG } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const blue = "var(--fr-accent)"
const pink = "var(--fr-force)"
const green = "var(--fr-stick)"
const guide = "var(--fr-faint)"
const source = (title: string, revision: number, section: string) =>
  "https://en.wikipedia.org/w/index.php?title=" +
  title +
  "&oldid=" +
  revision +
  "#" +
  section

type Point = readonly [number, number]
const xy = (x: number, y: number): Point => [160 + 83 * x, 113 - 83 * y]
const origin = xy(0, 0)
function arc(theta: number, radius = 1) {
  return svgPoints(
    Array.from({ length: 101 }, (_, i) =>
      xy(
        radius * Math.cos((theta * i) / 100),
        radius * Math.sin((theta * i) / 100)
      )
    )
  )
}
function Plane({
  label,
  children,
  unit = true,
}: {
  label: string
  children: ReactNode
  unit?: boolean
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 320 225"
      fill="currentColor"
      fontSize={14}
      textAnchor="middle"
      style={{ display: "block", width: "100%", maxWidth: 410, margin: "auto" }}
    >
      <path d="M24 113H296M160 12V212" stroke={guide} />
      <text x="305" y="118">
        x
      </text>
      <text x="142" y="18">
        y
      </text>
      {unit && (
        <circle
          {...svgCircle(origin, 83)}
          stroke={guide}
          fill="none"
          strokeWidth={2}
        />
      )}
      {children}
    </svg>
  )
}

const marks = [
  ["0°", 0],
  ["30°", Math.PI / 6],
  ["1 rad", 1],
  ["90°", Math.PI / 2],
  ["180°", Math.PI],
  ["360°", 2 * Math.PI],
] as const
function Unroll() {
  const [label, setLabel] = useState<string>("1 rad")
  const angle = marks.find(([name]) => name === label)![1]
  const end = xy(Math.cos(angle), Math.sin(angle))
  const readout = fmt(angle, 3) + " rad · " + fmt(angle / DEG, 2) + "°"
  return (
    <RebuiltFigure
      label="단위원의 호를 펴서 길이 재기"
      title="한 바퀴를 펴면 반지름 몇 개가 들어갈까요?"
      source={{
        name: "Unit circle, 원둘레를 펴는 그림",
        href: source(
          "Unit_circle",
          1387386845,
          "Trigonometric_functions_on_the_unit_circle"
        ),
      }}
      note="원둘레를 펴는 과정을 몇 각도에서 멈췄습니다. 아래 눈금은 같은 원을 작게 줄여서 반지름 길이를 1로 표시했습니다."
    >
      <Choices
        label="회전각"
        value={label}
        options={marks.map(([name]) => ({ label: name, value: name }))}
        onChange={setLabel}
      />
      <Plane label={"반시계 방향으로 잰 호와 반지름. " + readout}>
        <line {...svgLine(origin, xy(1, 0))} stroke={blue} strokeWidth={3} />
        <line {...svgLine(origin, end)} stroke={blue} strokeWidth={3} />
        <polyline
          points={arc(angle)}
          stroke={pink}
          fill="none"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <circle {...svgCircle(end, 5)} fill={pink} />
        <text x="201" y="131" fill={blue}>
          반지름 1
        </text>
      </Plane>
      <svg
        viewBox="0 0 320 58"
        role="img"
        aria-label={"호를 펴면 반지름의 " + fmt(angle, 3) + "배입니다."}
        style={{
          display: "block",
          width: "100%",
          maxWidth: 410,
          margin: "auto",
        }}
        fill="currentColor"
        fontSize="14"
        textAnchor="middle"
      >
        <path d="M18 12H300.74" stroke={guide} strokeWidth="6" />
        <line
          x1="18"
          x2={svgNum(18 + 45 * angle)}
          y1="12"
          y2="12"
          stroke={pink}
          strokeWidth="6"
        />
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} transform={"translate(" + (18 + 45 * i) + " 0)"}>
            <path d="M0 16V24" stroke="currentColor" />
            <text y={42}>{i}</text>
          </g>
        ))}
        <circle cx={svgNum(18 + 45 * angle)} cy="12" r="5" fill={pink} />
      </svg>
      <div aria-live="polite">
        <Values
          items={[
            ["중심각", readout],
            ["반지름 2 m일 때 호", fmt(2 * angle, 3) + " m"],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

const rays = [
  [1, 1],
  [-1, -1],
  [-1, 1],
  [1, -1],
  [0, 1],
  [-1, 0],
  [0, 0],
] as const
function Bearing() {
  const [key, setKey] = useState("−1, −1")
  const options = rays.map(([x, y]) => {
    const name = (x + ", " + y).replaceAll("-", "−")
    return { value: name, label: "(" + name + ")", x, y }
  })
  const { x, y } = options.find((o) => o.value === key)!
  const angle = x === 0 && y === 0 ? null : Math.atan2(y, x)
  const primary = angle === null ? "방향 없음" : fmt(angle / DEG, 0) + "°"
  const simple = x === 0 ? "나눌 수 없음" : fmt(Math.atan(y / x) / DEG, 0) + "°"
  return (
    <RebuiltFigure
      label="같은 기울기에서 서로 다른 방향 고르기"
      title="기울기가 1인 두 방향"
      source={{
        name: "atan2, Motivation과 Illustrations",
        href: source("Atan2", 1387751340, "Motivation"),
      }}
      note="원문의 두 점 (1, 1), (−1, −1)을 한 직선 위에 표시했습니다. 다른 사분면과 축, 원점도 선택할 수 있습니다."
    >
      <Choices
        label="점 (x, y)"
        value={key}
        options={options}
        onChange={setKey}
      />
      <Plane
        unit={false}
        label={"선택한 점 (" + key + "). atan2 결과 " + primary}
      >
        <line
          {...svgLine(xy(-1, -1), xy(1, 1))}
          stroke={guide}
          strokeDasharray="5 4"
          strokeWidth="2"
        />
        {rays.map(([a, b]) => (
          <circle key={a + ":" + b} {...svgCircle(xy(a, b), 4)} fill={guide} />
        ))}
        <text x="253" y="19">
          (1, 1)
        </text>
        <text x="59" y="218">
          (−1, −1)
        </text>
        {angle !== null && (
          <>
            <line
              {...svgLine(origin, xy(x, y))}
              stroke={blue}
              strokeWidth="3"
            />
            <polyline
              points={arc(angle, 0.47)}
              fill="none"
              stroke={pink}
              strokeWidth="4"
            />
          </>
        )}
        <circle {...svgCircle(xy(x, y), 6)} fill={blue} />
      </Plane>
      <div aria-live="polite">
        <Values
          items={[
            ["arctan(y/x)", simple],
            ["atan2(y, x)", primary],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

function Rotate() {
  const [deg, setDeg] = useState("30")
  const beta = Number(deg)
  const { base, offset, x, y } = sumRotation(45, beta)
  const foot = xy(...base)
  const tip = xy(x, y)
  const readout = fmt(x, 3) + ", " + fmt(y, 3)
  return (
    <RebuiltFigure
      label="회전한 축에 길이 옮기기"
      title="45° 돌아선 팔을 한 번 더 돌리면"
      source={{
        name: "List of trigonometric identities, Angle sum and difference identities",
        href: source(
          "List_of_trigonometric_identities",
          1390079999,
          "Angle_sum_and_difference_identities"
        ),
      }}
      note="단위원 위 각의 합을 두 직각 성분으로 나눴습니다. 처음 각을 45°로 고정하고 두 번째 각의 부호를 바꿉니다."
    >
      <Choices
        label="두 번째 회전 β"
        value={deg}
        options={["30", "-30", "0", "60"].map((value) => ({
          value,
          label: value + "°",
        }))}
        onChange={setDeg}
      />
      <Plane
        label={
          "45도 방향을 따라가다 직각으로 꺾으면 점 (" +
          readout +
          ")에 닿습니다."
        }
      >
        <line
          {...svgLine(origin, xy(Math.SQRT1_2, Math.SQRT1_2))}
          stroke={guide}
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <polygon
          points={svgPoints([origin, foot, tip])}
          fill={blue}
          fillOpacity=".09"
        />
        <line {...svgLine(origin, tip)} stroke="currentColor" strokeWidth="2" />
        <line {...svgLine(origin, foot)} stroke={blue} strokeWidth="5" />
        <line {...svgLine(foot, tip)} stroke={pink} strokeWidth="5" />
        <path
          d={"M" + svgPoints([xy(x, 0), tip, xy(0, y)])}
          fill="none"
          stroke={guide}
          strokeDasharray="4 3"
        />
        <circle {...svgCircle(tip, 5)} fill={green} />
        <text x="68" y="168" fill={blue}>
          처음 방향
        </text>
        <text x="249" y="168" fill={pink}>
          수직 방향
        </text>
        <text x="160" y="218">
          합한 각 {45 + beta}°
        </text>
      </Plane>
      <div aria-live="polite">
        <Values
          items={[
            ["처음 방향 성분 (x, y)", fmt(base[0], 3) + ", " + fmt(base[1], 3)],
            [
              "수직 방향 성분 (x, y)",
              fmt(offset[0], 3) + ", " + fmt(offset[1], 3),
            ],
            ["끝점 (cos, sin)", readout],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

function HalfAngle() {
  const [key, setKey] = useState("0.5")
  const t = key === "pole" ? null : Number(key)
  const { x, y, degrees } = halfAnglePoint(t)
  const tip = xy(x, y)
  const left = xy(-1, 0)
  const yInt = t === null ? null : xy(0, t)
  return (
    <RebuiltFigure
      label="직선의 기울기로 단위원 위 점 찾기"
      title="세로축 위 점의 높이가 반각의 탄젠트입니다"
      source={{
        name: "Tangent half-angle formula, Geometric proofs",
        href: source(
          "Tangent_half-angle_formula",
          1384014004,
          "Geometric_proofs"
        ),
      }}
      note="원의 왼쪽 끝 L과 점 P를 잇는 선이 세로축을 지나는 곳을 표시했습니다. P가 L에 겹칠 때는 별도로 표시합니다."
    >
      <Choices
        label="기울기 t"
        value={key}
        options={["-1", "-0.5", "0", "0.5", "1", "pole"].map((value) => ({
          value,
          label: value === "pole" ? "왼쪽 끝" : value,
        }))}
        onChange={setKey}
      />
      <Plane
        label={
          t === null
            ? "점 P가 왼쪽 끝에 겹쳐 기울기가 정해지지 않습니다."
            : "기울기 " + key + ", 각도 " + fmt(degrees, 2) + "도"
        }
      >
        <line {...svgLine(origin, tip)} stroke={blue} strokeWidth="3" />
        {yInt && (
          <>
            <line {...svgLine(left, tip)} stroke={pink} strokeWidth="2.6" />
            <line
              {...svgLine(origin, yInt)}
              stroke={pink}
              strokeWidth="3"
              strokeDasharray="4 2"
            />
            <circle {...svgCircle(yInt, 6)} fill={pink} />
          </>
        )}
        <circle {...svgCircle(left, 4)} />
        <circle {...svgCircle(tip, 4)} fill={blue} />
        <text x="52" y="104">
          {t === null ? "L=P" : "L"}
        </text>
        {t !== null && (
          <text x={svgNum(tip[0] + 17)} y={svgNum(tip[1] - 2)} fill={blue}>
            P
          </text>
        )}
        {t === null && (
          <text x="160" y="218">
            유한한 기울기가 없습니다
          </text>
        )}
      </Plane>
      <div aria-live="polite">
        <Values
          items={[
            ["θ", fmt(degrees, 2) + "°"],
            ["점 P", "(" + fmt(x, 2) + ", " + fmt(y, 2) + ")"],
          ]}
        />
      </div>
    </RebuiltFigure>
  )
}

const cases = {
  SSS: [
    "a = 3, b = 4, c = 5",
    "가장 긴 변의 맞은편 각 C부터 구합니다. 3² + 4² = 5²이므로 C는 직각입니다.",
  ],
  SAS: [
    "b = 4, A ≈ 36.87°, c = 5",
    "A를 끼고 있는 두 변을 그리면 양 끝 사이의 거리가 a입니다. 코사인 법칙으로 구합니다.",
  ],
  ASA: [
    "A ≈ 36.87°, c = 5, B ≈ 53.13°",
    "밑변 양 끝에서 뻗은 두 선이 C에서 만납니다. 180°에서 두 각을 빼고 사인 법칙을 씁니다.",
  ],
  SSA: [
    "a = 3, b = 4, A ≈ 36.87°",
    "C에서 3만큼 떨어진 점은 밑변 위에 두 곳입니다. 두 후보 모두 세 변으로 삼각형을 만듭니다.",
  ],
}
function SolveTriangle() {
  const [kind, setKind] = useState<keyof typeof cases>("SSA")
  const [given, method] = cases[kind]
  const [short, long] = baseLengths(3, 4, Math.atan2(3, 4) / DEG)
  if (short === undefined || long === undefined)
    throw new Error("Expected two bases for the 3-4-5 example")
  const two = kind === "SSA"
  const alt = 30 + 52 * short
  return (
    <RebuiltFigure
      label="삼각형을 정하는 세 가지 단서"
      title="위치를 하나로 정할 수 있을까요?"
      source={{
        name: "Solution of triangles, Solving plane triangles",
        href: source(
          "Solution_of_triangles",
          1388675069,
          "Solving_plane_triangles"
        ),
      }}
      note="주어진 변과 각에 따른 풀이를 한 삼각형에서 비교합니다. 변이 3, 4, 5인 예를 골랐고 각도는 소수 둘째 자리로 반올림했습니다."
    >
      <Choices
        label="주어진 정보"
        value={kind}
        options={(["SSS", "SAS", "ASA", "SSA"] as const).map((value) => ({
          value,
          label: value,
        }))}
        onChange={setKind}
      />
      <div aria-live="polite">
        <strong>{given}</strong>
        <svg
          viewBox="0 0 320 223"
          role="img"
          aria-label={
            given +
            (two
              ? "일 때 밑변 1.4와 5가 모두 가능합니다."
              : "일 때 삼각형은 하나입니다.")
          }
          fill="currentColor"
          fontSize={15}
          textAnchor="middle"
          style={{
            display: "block",
            width: "100%",
            maxWidth: 445,
            margin: "auto",
          }}
        >
          <path
            d="M30 175L196.4 50.2L290 175Z"
            stroke={blue}
            strokeWidth="3"
            fill={blue}
            fillOpacity=".07"
          />
          {kind !== "SSS" && (
            <path
              d="M66 175A36 36 0 0 0 58.8 153.4"
              stroke={blue}
              strokeWidth="2"
              fill="none"
            />
          )}
          {kind === "ASA" && (
            <path
              d="M254 175A36 36 0 0 1 268.4 146.2"
              stroke={blue}
              strokeWidth="2"
              fill="none"
            />
          )}
          {two && (
            <>
              <path
                d="M196.4 50.2V175H207V165H196.4"
                stroke="currentColor"
                strokeDasharray="4 2"
                fill="none"
              />
              <text x="210" y="193">
                H
              </text>
              <path
                d="M102.8 175A156 156 0 0 0 290 175"
                stroke={pink}
                strokeWidth="1.8"
                strokeDasharray="5 4"
                fill="none"
              />
              <line
                {...svgLine([196.4, 50.2], [alt, 175])}
                stroke={pink}
                strokeWidth="3"
                strokeDasharray="6 3"
              />
              <circle {...svgCircle([alt, 175], 4)} fill={pink} />
              <text x={svgNum(alt)} y="195" fill={pink}>
                B′
              </text>
              <text x="173" y="129" fill={pink}>
                3
              </text>
            </>
          )}
          <text x="20" y="191">
            A
          </text>
          <text x="300" y="191">
            B
          </text>
          <text x="196" y="39">
            C
          </text>
          <text x="89" y="104">
            b = {kind === "ASA" ? "?" : "4"}
          </text>
          <text x="270" y="104">
            a = {kind === "SSS" || two ? "3" : "?"}
          </text>
          <text x="160" y="196">
            c = {two ? "?" : "5"}
          </text>
        </svg>
        <p>{method}</p>
        <strong>
          {two
            ? "AB′ = " + fmt(short, 1) + ", AB = " + fmt(long, 0)
            : "a = 3, b = 4, c = 5"}
        </strong>
      </div>
    </RebuiltFigure>
  )
}

const labs = {
  arc: Unroll,
  bearing: Bearing,
  rotate: Rotate,
  half: HalfAngle,
  solve: SolveTriangle,
}
export function TrigIdentityLab({
  mode = "arc",
}: {
  mode?: keyof typeof labs
}) {
  const Lab = labs[mode]
  return <Lab />
}
