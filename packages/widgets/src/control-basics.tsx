"use client"

import { useId, useState } from "react"
import {
  cartResponse,
  type Controller,
  controlPeriod,
  forceCommand,
  type ForceLimit,
  targetPosition,
  velocityResponse,
} from "@workspace/kinematics/control-basics"
import {
  Choices,
  fmt,
  FrictionFigure,
  RangeField,
  Verdict,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum, svgPoints } from "./svg-number"

interface Sample {
  time: number
  x: number
  error: number
}

// The rail and the time plot share a position range. Always include the goal
// and the start, even if the chosen gain never moves the cart.
function PositionChart({
  samples,
  step,
  onStep,
}: {
  samples: Sample[]
  step: number
  onStep: (step: number) => void
}) {
  const id = useId()
  const last = samples.length - 1
  const sample = samples[step]!
  const min = Math.min(0, Math.floor(Math.min(...samples.map((s) => s.x))))
  const max = Math.max(2, Math.ceil(Math.max(...samples.map((s) => s.x))))
  const along = (x: number) => svgNum(37 + (260 * (x - min)) / (max - min))
  const height = (x: number) => svgNum(212 - (108 * (x - min)) / (max - min))
  const tick = (k: number) => svgNum(37 + (260 * k) / last)
  return (
    <>
      <svg
        viewBox="0 0 320 245"
        role="img"
        fill="currentColor"
        textAnchor="middle"
        fontSize={13}
        style={{
          display: "block",
          width: "100%",
          maxWidth: "30rem",
          margin: "0.5rem auto",
        }}
        aria-label={`목표 1 m. ${step}회 뒤 위치 ${fmt(sample.x, 4)} m, 오차 ${fmt(sample.error, 4)} m. 아래 점은 각 회차의 위치입니다.`}
      >
        <text x={along(targetPosition)} y={15} fill="var(--fr-force)">
          목표 1 m
        </text>
        <path d="M37 49H297" stroke="var(--fr-muted)" strokeWidth={2} />
        <line
          x1={along(targetPosition)}
          x2={along(targetPosition)}
          y1={20}
          y2={55}
          stroke="var(--fr-force)"
          strokeWidth={3}
        />
        <g
          transform={`translate(${along(sample.x)} 35)`}
          fill="var(--fr-accent)"
        >
          <rect x={-13} y={-6} width={26} height={13} rx={4} />
          <circle cx={-7} cy={10} r={4} />
          <circle cx={7} cy={10} r={4} />
        </g>
        <text x={37} y={68}>
          {min} m
        </text>
        <text x={297} y={68}>
          {max} m
        </text>
        <text x={10} y={91} textAnchor="start">
          위치 (m)
        </text>
        <text x={305} y={91} textAnchor="end">
          명령 횟수 k
        </text>
        {[min, targetPosition, max].map((value) => (
          <g
            key={value}
            stroke={
              value === targetPosition ? "var(--fr-force)" : "var(--fr-faint)"
            }
          >
            <line
              x1={37}
              x2={297}
              y1={height(value)}
              y2={height(value)}
              strokeDasharray={value === targetPosition ? "5 3" : undefined}
            />
            <text x={20} y={height(value) + 4} stroke="none">
              {value}
            </text>
          </g>
        ))}
        {[0, last / 4, last / 2, (3 * last) / 4, last].map((k) => (
          <text key={k} x={tick(k)} y={234}>
            {k}
          </text>
        ))}
        <path
          d={`M${tick(step)} 104V212`}
          stroke="var(--fr-muted)"
          strokeDasharray="2 3"
        />
        <polyline
          fill="none"
          stroke="var(--fr-accent)"
          strokeWidth={2}
          points={svgPoints(samples.map((s, k) => [tick(k), height(s.x)]))}
        />
        {samples.map((s, k) => (
          <circle
            key={k}
            cx={tick(k)}
            cy={height(s.x)}
            r={k === step ? 5 : 2.5}
            stroke={k === step ? "currentColor" : "none"}
            fill={k === step ? "var(--fr-gap)" : "var(--fr-accent)"}
          />
        ))}
      </svg>
      <RangeField
        id={id}
        label="명령 횟수 k"
        min={0}
        max={last}
        step={1}
        value={step}
        display={step + "회"}
        onChange={onStep}
      />
      <div role="status">
        {Number(sample.time.toFixed(3))}초 · 위치 {fmt(sample.x, 4)} m · 오차{" "}
        {fmt(sample.error, 4)} m
      </div>
    </>
  )
}

function VelocityLab() {
  const id = useId()
  const [period, setPeriod] = useState("0.25")
  const [gain, setGain] = useState(2)
  const [step, setStep] = useState(1)
  const { factor, samples } = velocityResponse(gain, Number(period))
  const current = samples[step]!
  const message =
    factor === 0
      ? "한 번에 목표에 닿습니다."
      : factor === 1
        ? "제자리에 머뭅니다."
        : factor === -1
          ? "같은 거리만큼 양쪽을 오갑니다."
          : factor < -1
            ? "양쪽을 오가며 목표에서 멀어집니다."
            : factor < 0
              ? "양쪽을 오가며 목표에 가까워집니다."
              : "한쪽에서 목표에 가까워집니다."
  return (
    <RebuiltFigure
      label="비례 제어에서 이득과 명령 간격에 따른 위치"
      title="속도 명령을 바꾸면 오차가 얼마나 남을까요?"
      source={{
        name: "Modern Robotics 414쪽 식 (11.12)",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=432",
      }}
      note="목표를 1 m로 두고 다음 측정까지 속도 명령을 유지합니다. 이득과 시간 간격은 이 수업에서 정했습니다."
    >
      <Choices
        label="명령 간격"
        options={[
          { value: "0.25", label: "0.25초" },
          { value: "0.125", label: "0.125초" },
        ]}
        value={period}
        onChange={setPeriod}
      />
      <RangeField
        id={id}
        label="비례 이득 Kₚ"
        min={0}
        max={9}
        step={1}
        value={gain}
        display={gain + " /s"}
        onChange={setGain}
      />
      <PositionChart samples={samples} step={step} onStep={setStep} />
      <div>
        속도 명령 {fmt(current.speed, 4)} m/s → 다음 위치 {fmt(current.next, 4)}{" "}
        m
      </div>
      <Verdict tone={Math.abs(factor) < 1 ? "stick" : "slip"}>
        오차에 곱할 수 {Number(factor.toFixed(3))} · {message}
      </Verdict>
    </RebuiltFigure>
  )
}

// Compare the two execution orders at rest. In the textbook the first
// difference of the position samples is also zero at initialization.
function IntegralOrder() {
  const first = forceCommand("PID", 0, 0, 0)
  const updated = forceCommand("PID", 0, 0, first.nextIntegral)
  const area = `누적 ${first.nextIntegral} m·s`
  const early = `요청 ${updated.request} N`
  const late = `요청 ${first.request} N`
  return (
    <RebuiltFigure
      label="적분 시점에 따른 첫 PID 명령"
      title="이번 오차를 첫 명령에 넣을까요?"
      source={{
        name: "Modern Robotics 2017년 5월 공개본 427쪽 그림 11.15",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=445",
      }}
      note={`교재의 회전 joint를 수레로 바꾸고 두 경우에 같은 이득과 ${controlPeriod}초 간격을 적용했습니다. 두 위치로 구한 속도와 센서 속도는 출발할 때 모두 0 m/s입니다.`}
    >
      <svg
        viewBox="0 0 320 184"
        role="img"
        aria-label={`첫 오차 ${first.error} m. 교재 순서는 ${area} 뒤 ${early}. 실습 순서는 ${late} 뒤 ${area}.`}
        style={{
          display: "block",
          width: "100%",
          maxWidth: "30rem",
          margin: "auto",
        }}
        fill="currentColor"
        textAnchor="middle"
        fontSize={14}
      >
        <rect
          x={8}
          y={1}
          width={304}
          height={30}
          rx={6}
          fill="var(--fr-body)"
        />
        <text x={160} y={21}>
          첫 오차 {first.error} m · 속도 0 m/s
        </text>
        <path
          d="M160 31V41H82V49M160 41H238V49"
          fill="none"
          stroke="var(--fr-muted)"
        />
        {[
          ["교재 순서", area, early],
          ["실습 순서", late, area],
        ].map(([name, top, bottom], index) => (
          <g key={name} transform={`translate(${82 + index * 156} 0)`}>
            <text y={65} fontWeight={600}>
              {name}
            </text>
            <path
              d="M0 114V135M-5 130L0 135L5 130"
              stroke="var(--fr-muted)"
              fill="none"
              strokeWidth={1.5}
            />
            {[top, bottom].map((label, row) => (
              <g
                key={label}
                transform={`translate(0 ${95 + row * 65})`}
                fill={label === area ? "var(--fr-stick)" : "var(--fr-accent)"}
              >
                <rect
                  x={-71}
                  y={-18}
                  width={142}
                  height={36}
                  rx={7}
                  opacity={0.1}
                />
                <text y={5} fontWeight={600}>
                  {label}
                </text>
              </g>
            ))}
          </g>
        ))}
      </svg>
    </RebuiltFigure>
  )
}

function ForceLab({ saturation }: { saturation: boolean }) {
  const [controller, setController] = useState<Controller>(
    saturation ? "PID" : "PD"
  )
  const [load, setLoad] = useState(saturation ? "1" : "0")
  const [step, setStep] = useState(saturation ? 4 : 1)
  const [limit, setLimit] = useState<ForceLimit>(saturation ? "clip" : "none")
  const samples = cartResponse(controller, Number(load), limit).slice(0, 17)
  const current = samples[step]!
  return (
    <FrictionFigure
      label={
        saturation
          ? "PID 제어에서 입력 포화와 적분 비교"
          : "힘을 명령하는 세 제어기 비교"
      }
    >
      {saturation ? (
        <Choices<ForceLimit>
          label="PID · 왼쪽 하중 1 N"
          options={[
            { value: "none", label: "한도 없음" },
            { value: "clip", label: "힘만 제한" },
            { value: "conditional", label: "적분도 조절" },
          ]}
          value={limit}
          onChange={setLimit}
        />
      ) : (
        <>
          <Choices<Controller>
            label="제어기"
            options={[
              { value: "P", label: "P" },
              { value: "PD", label: "PD" },
              { value: "PID", label: "PID" },
            ]}
            value={controller}
            onChange={setController}
          />
          <Choices
            label="왼쪽 하중"
            options={[
              { value: "0", label: "0 N" },
              { value: "1", label: "1 N" },
            ]}
            value={load}
            onChange={setLoad}
          />
        </>
      )}
      <PositionChart samples={samples} step={step} onStep={setStep} />
      <div>
        속도 {fmt(current.speed, 4)} m/s · 알짜힘 {fmt(current.netForce, 4)} N
      </div>
      <div>
        P {fmt(current.p, 4)} N · I {fmt(current.i, 4)} N · D{" "}
        {fmt(current.d, 4)} N
      </div>
      <Verdict tone={current.request === current.force ? "neutral" : "slip"}>
        요청 {fmt(current.request, 4)} N → 모터 {fmt(current.force, 4)} N
      </Verdict>
      {saturation && (
        <div>
          누적 오차 {fmt(current.integral, 4)} m·s ·{" "}
          {current.hold
            ? "이번 구간은 더하지 않습니다."
            : "이번 구간의 오차를 더합니다."}
        </div>
      )}
    </FrictionFigure>
  )
}

export function ControlBasicsLab({
  mode = "velocity",
}: {
  mode?: "velocity" | "force" | "saturation"
}) {
  if (mode === "velocity") return <VelocityLab />
  if (mode === "saturation") return <ForceLab saturation />
  return (
    <>
      <IntegralOrder />
      <ForceLab saturation={false} />
    </>
  )
}
