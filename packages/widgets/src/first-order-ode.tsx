"use client"

import { useId, useState } from "react"
import { sensorTemperature } from "@workspace/kinematics/first-order-ode"
import { Choices, Playback, RangeField, Values, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const roomColor = "var(--study-orange)"
const readingColor = "var(--study-blue)"
const tangentColor = "var(--study-green)"

function point(t: number, temp: number) {
  return [36 + 82 * t, 220 - 6 * (temp - 10)] as const
}

export function FirstOrderOdeLab() {
  const id = useId()
  const [start, setStart] = useState("40")
  const [ramp, setRamp] = useState("0")
  const [t, setTime] = useState(1)
  const at = (time: number) =>
    sensorTemperature(time, Number(start), Number(ramp))
  const { temperature, slope, room } = at(t)
  const next = at(t + 0.5).temperature
  const euler = temperature + slope * 0.5
  const samples = Array.from({ length: 151 }, (_, i) => {
    const time = i / 50
    return point(time, at(time).temperature)
  })
  const explanation =
    slope === 0
      ? ramp === "0"
        ? "두 온도가 같고 실내 온도도 일정하므로 계속 이 온도를 유지합니다."
        : "지금은 두 온도가 같습니다. 곧 실내가 더 따뜻해져 센서 온도도 올라갑니다."
      : slope < 0
        ? "센서가 실내보다 뜨거워서 센서 온도가 내려갑니다."
        : "실내가 센서보다 따뜻해서 센서 온도가 올라갑니다."

  return (
    <RebuiltFigure
      label="실내 온도와 센서 온도"
      title="처음에 실내와 같은 온도라면 계속 그대로일까요?"
      source={{
        name: "Whitman College, 예제 17.1.6, 456쪽",
        href: "https://www.whitman.edu/mathematics/multivariable/multivariable_17_Differential_Equations.pdf#page=2",
      }}
      note="원문에서 초기값을 40으로 둔 냉각식을 센서에 적용했습니다. 단위와 다른 두 초기값, 실내 온도가 오르는 조건은 수업에서 정했습니다."
    >
      <Choices
        label="센서 초기값"
        value={start}
        onChange={setStart}
        options={["10", "25", "40"].map((value) => ({
          value,
          label: value + " °C",
        }))}
      />
      <Choices
        label="실내 온도"
        value={ramp}
        onChange={setRamp}
        options={[
          { value: "0", label: "25 °C 유지" },
          { value: "1", label: "매분 1 °C 상승" },
        ]}
      />
      <svg
        style={{
          display: "block",
          width: "100%",
          maxWidth: 460,
          margin: "0.75rem auto",
        }}
        viewBox="0 0 312 254"
        role="img"
        aria-label={
          fmt(t) +
          "분의 센서 온도는 " +
          fmt(temperature, 3) +
          " °C입니다. " +
          explanation
        }
      >
        <rect width="312" height="254" fill="var(--study-panel)" rx="10" />
        <g fontSize="14" fill="var(--study-ink)">
          <text x="12" y="20">
            온도 (°C)
          </text>
          <text x="300" y="20" textAnchor="end">
            시간 (분)
          </text>
          {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((time) => (
            <g key={time}>
              <line
                {...svgLine(point(time, 10), point(time, 40))}
                stroke="var(--study-grid)"
              />
              <text x={point(time, 10)[0]} y="243" textAnchor="middle">
                {time}
              </text>
            </g>
          ))}
          {[10, 15, 20, 25, 30, 35, 40].map((temp) => (
            <g key={temp}>
              <line
                {...svgLine(point(0, temp), point(3, temp))}
                stroke="var(--study-grid)"
              />
              <text x="28" y={point(0, temp)[1] + 5} textAnchor="end">
                {temp}
              </text>
            </g>
          ))}
        </g>
        <line
          {...svgLine(point(t, 10), point(t, 40))}
          stroke="var(--study-line)"
          strokeDasharray="3 3"
        />
        <polyline
          stroke={readingColor}
          strokeWidth="3"
          fill="none"
          points={svgPoints(samples)}
        />
        <line
          {...svgLine(point(0, 25), point(3, at(3).room))}
          stroke={roomColor}
          strokeWidth="2.5"
          strokeDasharray="6 5"
        />
        <line
          {...svgLine(point(t, temperature), point(t + 0.5, euler))}
          stroke={tangentColor}
          strokeWidth="2.5"
        />
        <circle {...svgCircle(point(t, temperature), 4)} fill={readingColor} />
        <circle
          {...svgCircle(point(t + 0.5, euler), 4)}
          fill="var(--study-bg)"
          stroke={tangentColor}
          strokeWidth="2.5"
        />
      </svg>
      파란 실선은 센서 온도, 주황 점선은 실내 온도입니다. 초록 선은 현재
      기울기로 0.5분 뒤를 예측한 접선입니다.
      <RangeField
        id={id}
        label="측정 시각"
        value={t}
        onChange={setTime}
        min={0}
        max={2.5}
        step={0.01}
        display={fmt(t) + "분"}
      />
      <Playback>
        <div className="mj-row">
          <button
            type="button"
            disabled={t === 0}
            onClick={() => setTime((Math.round(t * 100) - 1) / 100)}
          >
            −0.01분
          </button>
          <button
            type="button"
            disabled={t === 2.5}
            onClick={() => setTime((Math.round(t * 100) + 1) / 100)}
          >
            +0.01분
          </button>
          <button
            type="button"
            onClick={() => {
              setStart("40")
              setRamp("0")
              setTime(1)
            }}
          >
            초기화
          </button>
        </div>
      </Playback>
      <div aria-live="polite">
        <Values
          items={[
            ["실내", fmt(room, 2) + " °C"],
            ["센서", fmt(temperature, 3) + " °C"],
            ["센서 − 실내", fmt(temperature - room, 3) + " °C"],
            ["센서 변화율", fmt(slope, 3) + " °C/분"],
            ["0.5분 뒤 예측", fmt(euler, 3) + " °C"],
            ["0.5분 뒤 정확한 해", fmt(next, 3) + " °C"],
          ]}
        />
        {explanation}
      </div>
    </RebuiltFigure>
  )
}
