"use client"

import { useId, useState } from "react"

import { brakingCart } from "@workspace/kinematics/physics-basics"

import { Choices, Facts, RangeField, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum, svgPoints } from "./svg-number"

// Fixed scales for every trial. Doubling speed doubles both triangle dimensions.
const track = (x: number) => svgNum(172 + 18 * x)
const seconds = (t: number) => svgNum(32 + 72 * t)
const velocity = (v: number) => svgNum(191 - 18 * v)

export function PhysicsBasicsLab() {
  const id = useId()
  const [direction, setDirection] = useState("right")
  const [speed, setSpeed] = useState("2")
  const [brake, setBrake] = useState("2")
  const [percent, setPercent] = useState(50)
  const sign = direction === "right" ? 1 : -1
  const initial = sign * Number(speed)
  const cart = brakingCart(initial, Number(brake), percent / 100)
  const stop = track(sign * cart.distance)
  const now = seconds(cart.time)
  const color = "var(--fr-accent)"
  const stopColor = "var(--fr-force)"
  const grid = "var(--fr-border)"
  const phase = cart.v === 0 ? "정지" : "제동 중"

  return (
    <RebuiltFigure
      label="카트의 속도 그래프와 제동 거리 실험"
      title="질량 2 kg인 카트에 브레이크 걸기"
      source={{
        name: "Modern Robotics 8.1절 273쪽의 질점 예제",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=291",
      }}
      note="수직선 위 질점에 작용하는 힘을 수평선 위 카트에 맞게 바꿨습니다. 질량과 처음 속도, 제동력은 수업에서 정했습니다."
    >
      <Choices
        label="진행 방향"
        value={direction}
        onChange={setDirection}
        options={[
          { value: "right", label: "오른쪽" },
          { value: "left", label: "왼쪽" },
        ]}
      />
      <Choices
        label="처음 속력"
        value={speed}
        onChange={setSpeed}
        options={[
          { value: "2", label: "2 m/s" },
          { value: "4", label: "4 m/s" },
        ]}
      />
      <Choices
        label="제동력 크기"
        value={brake}
        onChange={setBrake}
        options={[
          { value: "2", label: "2 N" },
          { value: "4", label: "4 N" },
        ]}
      />
      <RangeField
        id={id}
        label="경과 시간 비율"
        min={0}
        max={100}
        step={5}
        value={percent}
        display={percent + "%"}
        onChange={setPercent}
      />
      <Choices
        label="바로 보기"
        value={String(percent)}
        onChange={(s) => setPercent(Number(s))}
        options={[
          { value: "0", label: "출발" },
          { value: "50", label: "절반" },
          { value: "100", label: "정지" },
        ]}
      />
      <div className="experiment">
        <svg
          viewBox="0 0 344 298"
          role="img"
          fill="currentColor"
          fontSize="14"
          aria-label={`${phase}. ${fmt(cart.time)}초에 위치 ${fmt(cart.x)} m, 속도 ${fmt(cart.v)} m/s. 속도 그래프의 색칠한 부분이 변위입니다.`}
        >
          <text x="8" y="17">
            위치 x (m)
          </text>
          <text x="336" y="17" textAnchor="end" fill={stopColor}>
            정지점 {fmt(sign * cart.distance, 0)} m
          </text>
          <path d="M28 48H316" stroke="currentColor" />
          {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((x) => (
            <g key={x} transform={`translate(${track(x)} 48)`}>
              <path d="M0 0V6" stroke="currentColor" />
              <text textAnchor="middle" y="22">
                {x}
              </text>
            </g>
          ))}
          <line
            x1={track(0)}
            x2={track(cart.x)}
            y1="48"
            y2="48"
            stroke={color}
            strokeWidth="4"
          />
          <path
            d="M-5 0H5L0 6Z"
            transform={`translate(${stop} 21)`}
            fill={stopColor}
          />
          <line
            x1={stop}
            x2={stop}
            y1="24"
            y2="54"
            stroke={stopColor}
            strokeDasharray="4 2"
            strokeWidth="2"
          />
          <g transform={`translate(${track(cart.x)} 42)`}>
            <rect x="-13" y="-14" width="26" height="14" rx="3" fill={color} />
            <path d="M0 -12V-2" stroke="var(--fr-gap)" strokeWidth="2" />
            <circle cx="-8" cy="2" r="4" />
            <circle cx="8" cy="2" r="4" />
          </g>
          <text x="8" y="99">
            속도 v (m/s)
          </text>
          <text x="336" y="99" textAnchor="end" fill={color}>
            변위 {fmt(cart.x)} m
          </text>
          {[-4, -2, 0, 2, 4].map((v) => (
            <g key={v} transform={`translate(0 ${velocity(v)})`}>
              <text textAnchor="end" x="24" y="5">
                {v}
              </text>
              <path d="M32 0H320" stroke={v === 0 ? "currentColor" : grid} />
            </g>
          ))}
          {[0, 1, 2, 3, 4].map((t) => (
            <g key={t} transform={`translate(${seconds(t)} 0)`}>
              <path d="M0 119V263" stroke={t === 0 ? "currentColor" : grid} />
              <text textAnchor="middle" y="284">
                {t} s
              </text>
            </g>
          ))}
          <polygon
            points={svgPoints([
              [seconds(0), velocity(0)],
              [seconds(0), velocity(initial)],
              [now, velocity(cart.v)],
              [now, velocity(0)],
            ])}
            fill={color}
            opacity="0.22"
          />
          <polyline
            points={svgPoints([
              [seconds(0), velocity(initial)],
              [seconds(cart.stopTime), velocity(0)],
              [seconds(4), velocity(0)],
            ])}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
          />
          <line
            x1={now}
            x2={now}
            y1="119"
            y2="263"
            stroke="currentColor"
            strokeDasharray="3 4"
          />
          <circle
            cx={now}
            cy={velocity(cart.v)}
            r="5"
            fill={color}
            stroke="var(--fr-gap)"
            strokeWidth="1.5"
          />
        </svg>
        <section aria-label="계산 결과">
          <strong>
            {phase} · {fmt(cart.time)} s
          </strong>
          <Facts
            items={[
              { term: "현재 속도", value: fmt(cart.v) + " m/s" },
              { term: "알짜힘", value: fmt(cart.force) + " N" },
              { term: "가속도", value: fmt(cart.a) + " m/s²" },
              { term: "운동에너지", value: fmt(cart.energy) + " J" },
              { term: "알짜힘이 한 일", value: fmt(cart.work) + " J" },
              { term: "총 제동 시간", value: fmt(cart.stopTime) + " s" },
              { term: "총 제동 거리", value: fmt(cart.distance) + " m" },
            ]}
          />
        </section>
      </div>
      <style jsx>{`
        .experiment {
          display: grid;
          gap: 1rem;
          align-items: center;
          margin-top: 0.9rem;
          padding-top: 0.7rem;
          border-top: 1px solid var(--fr-border);
        }
        svg {
          width: 100%;
          max-width: 26rem;
          justify-self: center;
        }
        strong {
          display: block;
          margin-bottom: 0.45rem;
          color: var(--fr-accent);
        }
        @container (min-width: 590px) {
          .experiment {
            grid-template-columns: 1.5fr 1fr;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
