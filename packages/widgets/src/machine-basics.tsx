"use client"

import { useId, useState } from "react"
import {
  checkLift,
  gearRatios,
  LIFT,
  turnInput,
} from "@workspace/kinematics/machine-basics"

import { Choices, Facts, RangeField, Verdict } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum } from "./svg-number"

const blue = "var(--fr-accent)"
const orange = "var(--fr-circumscribed)"

/** First quadrant only. Normalized speed = 1 - torque/2, torque capped at 1. */
function IdealReduction() {
  return (
    <RebuiltFigure
      label="이상적인 감속기를 달기 전과 후의 운전 영역"
      title="손실이 없을 때 감속비 2의 효과"
      source={{
        name: "Modern Robotics 310쪽 그림 8.11",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=328",
      }}
      note="교재의 감속비 2와 효율 100%를 사용했습니다. 양의 방향만 그렸습니다. 전류 한계로 낼 수 있는 토크를 정지 토크의 절반으로 정한 것은 수업용 가정입니다."
    >
      <svg
        viewBox="0 0 320 185"
        width="100%"
        style={{ maxWidth: "29rem", display: "block", margin: "auto" }}
        role="img"
        aria-label="감속기를 달면 최대 각속도는 1에서 0.5로 줄고 최대 토크는 1에서 2로 커집니다."
        fill="currentColor"
        fontSize={13}
      >
        <text x="40" y="14">
          각속도
        </text>
        <path
          d="M40 28L160 86V144H40Z"
          fill={blue}
          fillOpacity=".14"
          stroke={blue}
          strokeWidth="2"
        />
        <path
          d="M40 86L280 115V144H40Z"
          fill={orange}
          fillOpacity=".16"
          stroke={orange}
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        <path d="M40 22V144H302" fill="none" stroke="currentColor" />
        <text x="30" y="32" textAnchor="end">
          1
        </text>
        <text x="30" y="90" textAnchor="end">
          0.5
        </text>
        <text x="30" y="150" textAnchor="end">
          0
        </text>
        <text x="160" y="160" textAnchor="middle">
          1
        </text>
        <text x="280" y="160" textAnchor="middle">
          2
        </text>
        <text x="302" y="179" textAnchor="end">
          토크
        </text>
        <text x="56" y="75" fill={blue}>
          모터만
        </text>
        <text x="184" y="132" fill={orange}>
          감속비 2
        </text>
      </svg>
      <p>
        두 축에서 1은 각각 모터만 쓸 때의 최댓값입니다. 실선 안이 모터의 운전
        영역입니다. 선 위의 각 점을 오른쪽으로 두 배, 높이는 절반으로 옮기면
        점선이 됩니다. 두 최댓값을 동시에 낼 수는 없습니다.
      </p>
    </RebuiltFigure>
  )
}

// Pitch circles with one tick per tooth. The radial spoke starts at twelve o'clock.
function Gear({
  cx,
  teeth,
  angle,
  color,
}: {
  cx: number
  teeth: number
  angle: number
  color: string
}) {
  const r = teeth / 2
  return (
    <g
      transform={`translate(${cx} 90) rotate(${svgNum(angle)})`}
      stroke={color}
    >
      <circle r={r} fill={color} fillOpacity=".09" />
      <path
        d={Array.from({ length: teeth }, (_, i) => {
          const theta = (2 * Math.PI * i) / teeth
          const x = Math.cos(theta)
          const y = Math.sin(theta)
          return `M${svgNum((r - 3) * x)} ${svgNum((r - 3) * y)}L${svgNum(r * x)} ${svgNum(r * y)}`
        }).join("")}
      />
      <path d={`M0 0V-${r - 2}`} strokeWidth="3" strokeLinecap="round" />
      <circle r={2} fill={color} />
    </g>
  )
}

export function MachineBasicsLab() {
  const id = useId()
  const [ratio, setRatio] = useState(4)
  const [mass, setMass] = useState(2)
  const [radius, setRadius] = useState(4)
  const [percent, setPercent] = useState(80)
  const [angle, setAngle] = useState(0)
  const lift = checkLift(ratio, mass, radius / 100, percent / 100)
  const turn = turnInput(angle, ratio, radius)
  const outputTeeth = ratio * LIFT.motorTeeth
  const drumRadius = radius * 6
  const x = 236 + drumRadius
  return (
    <>
      <IdealReduction />
      <RebuiltFigure
        label="기어와 드럼의 회전 및 하중 계산기"
        title="1.20 m를 12초 안에 올릴 감속비 고르기"
        source={{
          name: "Mechanical advantage, Gear trains",
          href: "https://en.wikipedia.org/w/index.php?title=Mechanical_advantage&oldid=1380910401#Gear_trains",
        }}
        note="피치원에 톱니 하나당 눈금 하나를 그렸습니다. 기어와 드럼은 서로 다른 축척으로 그렸습니다. 톱니 수, 모터 사양, 효율과 짐은 수업에서 정했습니다."
      >
        <Choices
          label="감속비"
          value={String(ratio)}
          options={gearRatios.map((g) => ({
            value: String(g),
            label: String(g),
          }))}
          onChange={(v) => setRatio(Number(v))}
        />
        <svg
          viewBox="0 0 320 178"
          width="100%"
          style={{ maxWidth: "29rem", display: "block", margin: "auto" }}
          fill="currentColor"
          fontSize={13}
          role="img"
          aria-label={`모터 기어의 톱니는 20개, 출력 기어의 톱니는 ${outputTeeth}개입니다. 출력 기어와 같이 도는 드럼의 반지름은 ${radius} cm입니다.`}
        >
          <text x="8" y="16" fill={blue}>
            입력 20개
          </text>
          <text x="92" y="16" fill={orange}>
            출력 {outputTeeth}개
          </text>
          <text x="236" y="16" textAnchor="middle">
            드럼
          </text>
          <Gear
            cx={84 - outputTeeth / 2}
            teeth={LIFT.motorTeeth}
            angle={angle}
            color={blue}
          />
          <Gear
            cx={94}
            teeth={outputTeeth}
            angle={-turn.drumDegrees}
            color={orange}
          />
          <path
            d="M94 90H236"
            stroke="currentColor"
            strokeDasharray="4 4"
            opacity=".5"
          />
          <text x="177" y="78" textAnchor="middle">
            같은 축
          </text>
          <circle
            cx="236"
            cy="90"
            r={drumRadius}
            fill={orange}
            fillOpacity=".1"
            stroke={orange}
            strokeWidth="2"
          />
          <path
            d={`M236 90v-${drumRadius}`}
            transform={`rotate(-${svgNum(turn.drumDegrees)} 236 90)`}
            stroke={orange}
            strokeWidth="3"
          />
          <circle cx="236" cy="90" r="2" fill={orange} />
          <path
            d={`M236 90H${x}V142`}
            stroke="currentColor"
            fill="none"
            strokeWidth="1.5"
          />
          <text x={x + 4} y="82">
            {radius} cm
          </text>
          <path d={`M${x - 5} 132l5 10 5-10Z`} fill="currentColor" />
          <text x={x} y="162" textAnchor="middle">
            줄의 힘
          </text>
          <text x="88" y="169" textAnchor="middle">
            모터 ↻ · 출력 ↺
          </text>
        </svg>
        <RangeField
          id={id + "-angle"}
          label="모터 회전각"
          min={0}
          max={360}
          step={15}
          value={angle}
          display={`${angle}°`}
          onChange={setAngle}
        />
        <p>
          손으로 이만큼 돌리면 드럼이 {turn.drumDegrees}° 돌아 줄이{" "}
          {turn.woundCm.toFixed(2)} cm 감깁니다. 아래에서는 모터가 짐을 올릴 수
          있는지 따로 계산합니다.
        </p>
        <RangeField
          id={id + "-mass"}
          label="짐의 질량"
          min={1}
          max={4}
          step={0.5}
          value={mass}
          display={`${mass} kg`}
          onChange={setMass}
        />
        <RangeField
          id={id + "-radius"}
          label="드럼 반지름"
          min={2}
          max={6}
          step={1}
          value={radius}
          display={`${radius} cm`}
          onChange={setRadius}
        />
        <RangeField
          id={id + "-efficiency"}
          label="감속기 효율"
          min={60}
          max={100}
          step={5}
          value={percent}
          display={`${percent}%`}
          onChange={setPercent}
        />
        <div role="status">
          <Verdict tone={lift.meets ? "stick" : "slip"}>
            {lift.duration === null
              ? "드럼 토크가 부족해 설정한 속도를 유지할 수 없습니다."
              : `${lift.duration.toFixed(2)}초 걸립니다. ${lift.meets ? "두 조건을 만족합니다." : "12초를 넘깁니다."}`}
          </Verdict>
        </div>
        <Facts
          items={[
            {
              term: "등속 운전에 필요한 장력",
              value: `${lift.tension.toFixed(3)} N`,
            },
            {
              term: "필요한 드럼 토크",
              value: `${lift.drumTorque.toFixed(4)} N·m`,
            },
            {
              term: "드럼 토크 한도",
              value: `${lift.torqueLimit.toFixed(2)} N·m`,
            },
            {
              term: "모터가 12 rad/s일 때 줄 속력",
              value: `${lift.ropeSpeed.toFixed(2)} m/s`,
            },
            {
              term: "필요한 모터 토크",
              value: `${lift.motorTorque.toFixed(5)} N·m`,
            },
            {
              term: "감속기에서 잃는 동력",
              value: lift.enoughTorque
                ? `${lift.loss.toFixed(4)} W`
                : "운전 한도 초과",
            },
          ]}
        />
        <button
          type="button"
          onClick={() => {
            setRatio(4)
            setMass(2)
            setRadius(4)
            setPercent(80)
            setAngle(0)
          }}
        >
          처음 값으로
        </button>
        <style jsx>{`
          button {
            margin-top: 0.75rem;
            padding: 0.5rem 0.8rem;
            color: inherit;
            background: var(--fr-surface);
            border: 1px solid var(--fr-border);
            border-radius: 0.5rem;
            cursor: pointer;
          }
        `}</style>
      </RebuiltFigure>
    </>
  )
}
