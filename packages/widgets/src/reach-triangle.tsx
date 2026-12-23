"use client"

/**
 * The shoulder, the elbow and the cup are the corners of a triangle whose three sides are
 * known. The learner turns the cup about the shoulder and moves it in and out, and sees which
 * angles change (Modern Robotics, Figure 6.1(b)).
 */

import { useId, useState } from "react"
import {
  ARM,
  forward,
  postureToward,
  reach,
  type Point,
  wrapAngle,
} from "@workspace/kinematics/arm-triangles"
import {
  Choices,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import {
  DEG,
  along,
  arc,
  degrees,
  direction,
  frame,
  labelPlace,
  signed,
  turn,
} from "./reach-triangle-geometry"
import { svgCircle, svgLine, svgNum } from "./svg-number"

const { l1, l2 } = ARM
const SCALE = 270
const at = frame(SCALE, [170, 162])
const ORIGIN = at([0, 0])
const DISTANCES = ["0.04", "0.40", "0.50", "0.55", "0.56"] as const

function Drawing({ d, turned }: { d: number; turned: number }) {
  const gamma = turned * DEG
  const triangle = reach(l1, l2, d)
  const { elbow, hand } = forward(l1, l2, postureToward(l1, l2, d, gamma))
  const cup: Point = [d * Math.cos(gamma), d * Math.sin(gamma)]
  const [E, H, C] = [at(elbow), at(hand), at(cup)]
  const closed = triangle.state === "inside"
  // Directions of the sides, seen from each corner.
  const toElbow = direction([0, 0], elbow)
  const elbowToShoulder = direction(elbow, [0, 0])
  const elbowToCup = direction(elbow, cup)
  const cupToShoulder = direction(cup, [0, 0])
  const cupToElbow = direction(cup, elbow)
  const corners = closed &&
    d > 0.08 &&
    d < l1 + l2 - 0.003 && {
      alpha: {
        arc: arc(ORIGIN, 26, toElbow, turn(toElbow, gamma)),
        label: labelPlace(ORIGIN, toElbow + triangle.alpha / 2 + Math.PI, 13),
      },
      beta: {
        arc: arc(E, 17, elbowToShoulder, turn(elbowToShoulder, elbowToCup)),
        label: labelPlace(
          E,
          elbowToShoulder + turn(elbowToShoulder, elbowToCup) / 2,
          29
        ),
      },
      cup: {
        arc: arc(C, 24, cupToShoulder, turn(cupToShoulder, cupToElbow)),
        label: labelPlace(
          C,
          cupToShoulder + turn(cupToShoulder, cupToElbow) / 2 + Math.PI,
          16
        ),
      },
      bend: {
        arc: arc(E, 27, toElbow, turn(toElbow, elbowToCup)),
        label: labelPlace(E, toElbow + turn(toElbow, elbowToCup) / 2, 34),
      },
    }
  const extension = at(along(elbow, toElbow, 0.15))
  // The length of the third side is written on the far side of the elbow.
  const side = labelPlace(
    at([cup[0] / 2, cup[1] / 2]),
    gamma + Math.PI / 2,
    d > 0.12 ? 13 : 30
  )
  return (
    <svg
      viewBox="0 0 340 324"
      role="img"
      aria-label={
        closed
          ? `위에서 본 로봇 팔. 컵은 어깨에서 ${fmt(d)} m, ${fmt(turned, 0)}° 방향에 있고 팔꿈치의 안쪽 각은 ${fmt(triangle.beta / DEG, 1)}°입니다.`
          : `위에서 본 로봇 팔. 컵은 어깨에서 ${fmt(d)} m 떨어져 있고 손이 닿지 않습니다.`
      }
    >
      <path
        className="ring"
        fillRule="evenodd"
        d={`M${svgNum(ORIGIN[0] - SCALE * (l1 + l2))} ${ORIGIN[1]}a${svgNum(SCALE * (l1 + l2))} ${svgNum(SCALE * (l1 + l2))} 0 1 0 ${svgNum(2 * SCALE * (l1 + l2))} 0a${svgNum(SCALE * (l1 + l2))} ${svgNum(SCALE * (l1 + l2))} 0 1 0 ${svgNum(-2 * SCALE * (l1 + l2))} 0zM${svgNum(ORIGIN[0] - SCALE * (l1 - l2))} ${ORIGIN[1]}a${svgNum(SCALE * (l1 - l2))} ${svgNum(SCALE * (l1 - l2))} 0 1 0 ${svgNum(2 * SCALE * (l1 - l2))} 0a${svgNum(SCALE * (l1 - l2))} ${svgNum(SCALE * (l1 - l2))} 0 1 0 ${svgNum(-2 * SCALE * (l1 - l2))} 0z`}
      />
      <circle className="path" {...svgCircle(ORIGIN, SCALE * d)} />
      {corners && (
        <>
          <line className="extension" {...svgLine(E, extension)} />
          <polyline className="arc bend" points={corners.bend.arc} />
          <polyline className="arc alpha" points={corners.alpha.arc} />
          <polyline className="arc beta" points={corners.beta.arc} />
          <polyline className="arc cup" points={corners.cup.arc} />
        </>
      )}
      <line
        className={closed ? "third" : "third missing"}
        {...svgLine(ORIGIN, closed ? C : H)}
      />
      {!closed && <line className="lost" {...svgLine(H, C)} />}
      <line className="link" {...svgLine(ORIGIN, E)} />
      <line className="link fore" {...svgLine(E, H)} />
      <circle className="joint" {...svgCircle(ORIGIN, 6)} />
      <circle className="joint" {...svgCircle(E, 5)} />
      <circle className="cup" {...svgCircle(C, 7)} />
      {!closed && <circle className="hand" {...svgCircle(H, 3.5)} />}
      {corners && (
        <>
          <text className="alpha" {...corners.alpha.label} dy="4">
            α {degrees(triangle.alpha)}
          </text>
          <text
            className="beta"
            x={corners.beta.label.x}
            y={corners.beta.label.y}
            textAnchor="middle"
            dy="4"
          >
            β
          </text>
          <text className="cup-angle" {...corners.cup.label} dy="4">
            {degrees(triangle.atTarget)}
          </text>
          <text className="bend" {...corners.bend.label} dy="4">
            θ₂ {degrees(triangle.theta2)}
          </text>
        </>
      )}
      <text className="length" {...side} dy="4">
        {fmt(d)} m
      </text>
      <text className="note" x="8" y="16">
        위에서 본 모습
      </text>
      <text className="note" x="332" y="16" textAnchor="end">
        고리 {fmt(l1 - l2)}~{fmt(l1 + l2)} m
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0 auto;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .note {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .ring {
          fill: color-mix(in srgb, var(--fr-accent) 9%, transparent);
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .path {
          fill: none;
          stroke: var(--fr-circumscribed);
          stroke-width: 1px;
          stroke-dasharray: 2 4;
        }
        .link {
          stroke: var(--fr-weight);
          stroke-width: 8px;
          stroke-linecap: round;
        }
        .fore {
          stroke: var(--fr-accent);
          stroke-width: 5px;
        }
        .hand {
          fill: var(--fr-slip);
          stroke: var(--fr-gap);
          stroke-width: 1px;
        }
        .third {
          stroke: currentColor;
          stroke-width: 1.5px;
          stroke-dasharray: 6 4;
        }
        .missing {
          stroke: none;
        }
        .lost {
          stroke: var(--fr-slip);
          stroke-width: 2.5px;
          stroke-dasharray: 3 3;
        }
        .extension {
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 2 3;
        }
        .joint {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
        .cup {
          fill: var(--fr-circumscribed);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .arc {
          fill: none;
          stroke-width: 2px;
        }
        .arc.alpha,
        .arc.cup {
          stroke: currentColor;
        }
        .arc.beta {
          stroke: var(--fr-force);
          stroke-width: 2.5px;
        }
        .arc.bend {
          stroke: var(--fr-stick);
        }
        text.beta {
          fill: var(--fr-force);
          font-weight: 600;
        }
        text.bend {
          fill: var(--fr-stick);
          font-weight: 600;
        }
        .length {
          font-size: 12px;
        }
      `}</style>
    </svg>
  )
}

export function ReachTriangle() {
  const id = useId()
  const [d, setD] = useState(0.4)
  const [turned, setTurned] = useState(30)
  const triangle = reach(l1, l2, d)
  const closed = triangle.state === "inside"
  const sides = `${fmt(l1)} m, ${fmt(l2)} m, ${fmt(d)} m`
  const straight = closed && Math.abs(d - (l1 + l2)) < 1e-9
  const folded = closed && Math.abs(d - (l1 - l2)) < 1e-9
  return (
    <FrictionFigure label="세 변으로 정해지는 팔의 삼각형">
      <Drawing d={d} turned={turned} />
      <Legend
        items={[
          { tone: "weight", label: `위팔 ${fmt(l1)} m`, shape: "line" },
          { tone: "accent", label: `아래팔 ${fmt(l2)} m`, shape: "line" },
          { tone: "circumscribed", label: "컵" },
          { tone: "accent", label: "손이 닿는 고리" },
        ]}
      />
      <RangeField
        id={`${id}-turn`}
        label="컵의 방향"
        value={turned}
        min={-180}
        max={180}
        step={5}
        display={`${signed(turned, 0)}°`}
        onChange={setTurned}
      />
      <RangeField
        id={`${id}-distance`}
        label="컵까지의 거리"
        value={d}
        min={0.02}
        max={0.6}
        step={0.01}
        display={`${fmt(d)} m`}
        onChange={setD}
      />
      <Choices
        label="거리"
        value={DISTANCES.find((value) => Number(value) === d) ?? null}
        options={DISTANCES.map((value) => ({ value, label: `${value} m` }))}
        onChange={(value) => setD(Number(value))}
      />
      <Verdict
        tone={closed ? (straight || folded ? "neutral" : "stick") : "slip"}
      >
        {!closed
          ? triangle.state === "far"
            ? `${fmt(l1)} + ${fmt(l2)}가 ${fmt(d)}보다 작아서 삼각형이 닫히지 않습니다. 컵이 ${fmt(100 * (d - l1 - l2), 0)} cm 더 멉니다.`
            : `${fmt(l2)} + ${fmt(d)}가 ${fmt(l1)}보다 작아서 삼각형이 닫히지 않습니다. 컵이 ${fmt(100 * (l1 - l2 - d), 0)} cm 더 가깝습니다.`
          : straight
            ? "팔을 다 펴야 닿습니다. 삼각형이 선분 하나로 눌렸습니다."
            : folded
              ? "팔을 다 접어야 닿습니다. 삼각형이 선분 하나로 눌렸습니다."
              : `세 변 ${sides}로 삼각형이 하나 정해집니다.`}
      </Verdict>
      <Values
        items={[
          ["코사인 법칙의 cos β", signed(triangle.cosBeta, 3)],
          ["팔꿈치의 안쪽 각 β", closed ? degrees(triangle.beta) : "없음"],
          [
            "팔꿈치를 굽힌 각 θ₂ = 180° − β",
            closed ? degrees(triangle.theta2) : "없음",
          ],
          ["어깨 쪽 각 α", closed ? degrees(triangle.alpha) : "없음"],
          ["컵 쪽 각", closed ? degrees(triangle.atTarget) : "없음"],
          [
            "어깨를 돌린 각 θ₁",
            closed
              ? degrees(
                  wrapAngle(postureToward(l1, l2, d, turned * DEG).theta1)
                )
              : "없음",
          ],
        ]}
      />
    </FrictionFigure>
  )
}
