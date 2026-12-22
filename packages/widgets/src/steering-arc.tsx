"use client"

/**
 * One goal point and the circle that leads to it. The rear axle drives along the circle
 * that touches the heading and passes through the goal; the wheelbase turns its radius
 * into the steering angle (Modern Robotics equation (13.17), Snider equations (2)-(4)).
 */

import { useId, useState } from "react"

import {
  WHEELBASE,
  pursuitCurvature,
  steerFor,
  wheelAngles,
} from "@workspace/kinematics/pure-pursuit"

import { CarTop } from "./car-top"
import {
  Choices,
  DEG,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const SCALE = 16.5
const px = (ahead: number) => 72 + SCALE * ahead
const py = (left: number) => 140 - SCALE * left
const at = (ahead: number, left: number): [number, number] => [
  px(ahead),
  py(left),
]
const num = (value: number, digits: number) =>
  fmt(value, digits).replace("-", "−")
const side = (value: number) => (value > 0 ? "왼쪽" : "오른쪽")
/** An angle with its side in words, so that no sign has to be read. */
const turn = (radians: number) => {
  const degrees = fmt(Math.abs(radians) / DEG, 1)
  return degrees === "0.0" ? "0.0°" : `${side(radians)} ${degrees}°`
}

export function SteeringArc() {
  const id = useId()
  const [lookahead, setLookahead] = useState(8)
  const [left, setLeft] = useState(1.5)
  const ahead = Math.sqrt(lookahead * lookahead - left * left)
  const curvature = pursuitCurvature(ahead, left)
  const steer = steerFor(curvature)
  const radius = left === 0 ? Infinity : 1 / curvature
  const [leftWheel, rightWheel] = wheelAngles(curvature)
  // The arc from the rear axle to the goal turns by twice the angle to the goal.
  const swept = 2 * Math.asin(left / lookahead)
  const arc = Array.from({ length: 33 }, (_, i) => {
    const angle = (swept * i) / 32
    return left === 0
      ? at((ahead * i) / 32, 0)
      : at(radius * Math.sin(angle), radius * (1 - Math.cos(angle)))
  })
  const goal = at(ahead, left)
  const center = Number.isFinite(radius) ? at(0, radius) : null
  const command =
    left === 0
      ? "앞바퀴를 똑바로 둡니다."
      : `앞바퀴를 ${side(left)}으로 ${fmt(Math.abs(steer) / DEG, 1)}° 돌립니다.`

  return (
    <FrictionFigure label="목표점과 앞바퀴 각도 실습">
      <div className="layout">
        <svg
          viewBox="0 0 340 280"
          role="img"
          aria-label={`위에서 본 차입니다. 뒷바퀴 축의 중심에서 ${fmt(lookahead, 1)} m 떨어진 목표점이 ${left === 0 ? "정면에 있습니다" : `${side(left)}으로 ${fmt(Math.abs(left), 1)} m 벗어나 있습니다`}. ${command}`}
        >
          {[0, 5, 10, 15].map((x) => (
            <g key={x}>
              <line className="grid" {...svgLine([px(x), 0], [px(x), 262])} />
              <text className="tick" x={px(x)} y={276} textAnchor="middle">
                {x === 15 ? "15 m" : x}
              </text>
            </g>
          ))}
          {[-5, 5].map((y) => (
            <line
              key={y}
              className="grid"
              {...svgLine([0, py(y)], [340, py(y)])}
            />
          ))}
          <line className="axis" {...svgLine([0, py(0)], [340, py(0)])} />
          <circle
            className="reach"
            {...svgCircle(at(0, 0), SCALE * lookahead)}
          />
          {center && (
            <>
              <circle
                className="path"
                {...svgCircle(center, SCALE * Math.abs(radius))}
              />
              <line className="spoke" {...svgLine(center, at(0, 0))} />
              <line className="spoke" {...svgLine(center, at(WHEELBASE, 0))} />
            </>
          )}
          <CarTop at={at(0, 0)} steer={steer} scale={SCALE} />
          <line className="aside" {...svgLine(at(ahead, 0), goal)} />
          <line className="sight" {...svgLine(at(0, 0), goal)} />
          <polyline className="arc" points={svgPoints(arc)} />
          {center && Math.abs(radius) < 8 && (
            <circle className="center" {...svgCircle(center, 4)} />
          )}
          <circle className="axle" {...svgCircle(at(0, 0), 3.5)} />
          <circle className="goal" {...svgCircle(goal, 6)} />
          <text
            className="name"
            x={svgNum(Math.min(goal[0], 296))}
            y={svgNum(goal[1] + (left < 0 ? 21 : -12))}
            textAnchor="middle"
          >
            목표점
          </text>
        </svg>
        <div className="panel">
          <RangeField
            id={`${id}-lookahead`}
            label={
              <>
                전방 주시 거리 L<sub>d</sub>
              </>
            }
            value={lookahead}
            min={4}
            max={15}
            step={0.5}
            display={`${fmt(lookahead, 1)} m`}
            onChange={setLookahead}
          />
          <RangeField
            id={`${id}-left`}
            label="왼쪽으로 y"
            value={left}
            min={-2}
            max={2}
            step={0.1}
            display={`${num(left, 1)} m`}
            onChange={(value) => setLeft(Number(value.toFixed(1)))}
          />
          <Choices
            label="거리 고르기"
            value={[5, 10].includes(lookahead) ? String(lookahead) : null}
            options={[
              { value: "5", label: "5 m" },
              { value: "10", label: "10 m" },
            ]}
            onChange={(value) => setLookahead(Number(value))}
          />
          <Verdict tone="neutral">{command}</Verdict>
          <Values
            items={[
              [
                "목표점",
                `앞 ${fmt(ahead, 2)} m, ${left === 0 ? "정면" : `${side(left)} ${fmt(Math.abs(left), 2)} m`}`,
              ],
              ["곡률 κ", `${num(curvature, 4)} m⁻¹`],
              [
                "회전 반지름",
                center ? `${fmt(Math.abs(radius), 2)} m` : "직진",
              ],
              ["왼쪽 앞바퀴", turn(leftWheel)],
              ["오른쪽 앞바퀴", turn(rightWheel)],
            ]}
          />
        </div>
      </div>
      <Legend
        items={[
          { tone: "tangent", label: "차가 따라갈 원호", shape: "line" },
          { tone: "muted", label: "전방 주시 거리", shape: "dash" },
          { tone: "force", label: "옆으로 벗어난 거리 y", shape: "line" },
        ]}
      />
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .panel {
          container-type: inline-size;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0 auto;
        }
        text {
          fill: currentColor;
          font-size: 13px;
        }
        .tick {
          fill: var(--fr-muted);
          font-size: 12px;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 4px;
        }
        .name {
          font-weight: 700;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .axis {
          stroke: var(--fr-faint);
        }
        .reach {
          fill: none;
          stroke: var(--fr-muted);
          stroke-dasharray: 5 5;
        }
        .path {
          fill: none;
          stroke: color-mix(in srgb, var(--fr-tangent) 45%, transparent);
          stroke-width: 1.25px;
        }
        .spoke {
          stroke: color-mix(in srgb, var(--fr-tangent) 65%, transparent);
          stroke-width: 1.25px;
          stroke-dasharray: 3 4;
        }
        .sight {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .aside {
          stroke: var(--fr-force);
          stroke-width: 3px;
        }
        .arc {
          fill: none;
          stroke: var(--fr-tangent);
          stroke-width: 3.5px;
          stroke-linecap: round;
        }
        .center {
          fill: var(--fr-tangent);
        }
        .axle {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .goal {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
