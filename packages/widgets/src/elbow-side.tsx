"use client"

/**
 * The mirror image of the arm's triangle is the second posture. The learner switches the side
 * of the elbow and the formula that gives the shoulder angle alpha, and sees the arm miss the
 * cup when the arcsine returns an acute angle for an obtuse one.
 */

import { useId, useState } from "react"
import {
  ARM,
  SHORT_ARM,
  forward,
  gap,
  postureByRule,
  postureToward,
  reach,
  shoulderRule,
  wrapAngle,
  type AlphaRule,
  type Point,
} from "@workspace/kinematics/arm-triangles"
import {
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import {
  DEG,
  arc,
  degrees,
  frame,
  labelPlace,
  signed,
} from "./reach-triangle-geometry"
import { svgCircle, svgLine } from "./svg-number"

type Arm = "long" | "short"
type Side = "righty" | "lefty"

const ARMS = {
  long: {
    ...ARM,
    label: "위팔 0.30 m, 아래팔 0.25 m",
    turned: 30,
    start: 0.4,
    min: 0.06,
    max: 0.54,
    origin: [66, 196],
    scale: 420,
  },
  short: {
    ...SHORT_ARM,
    label: "위팔 0.10 m, 아래팔 0.30 m",
    turned: 100,
    start: 0.25,
    min: 0.21,
    max: 0.39,
    origin: [170, 203],
    scale: 450,
  },
} as const

const RULES: Record<AlphaRule, { label: string; formula: string }> = {
  arccos: {
    label: "코사인 법칙 (arccos)",
    formula: "cos α = (d² + L₁² − L₂²) / (2 L₁ d)",
  },
  arcsin: {
    label: "사인 법칙 (arcsin)",
    formula: "sin α = L₂ sin β / d",
  },
  atan2: {
    label: "atan2",
    formula: "α = atan2(L₂ sin θ₂, L₁ + L₂ cos θ₂)",
  },
}

function Drawing({
  arm,
  d,
  side,
  rule,
}: {
  arm: Arm
  d: number
  side: Side
  rule: AlphaRule
}) {
  const { l1, l2, turned, origin, scale } = ARMS[arm]
  const at = frame(scale, origin)
  const O = at([0, 0])
  const gamma = turned * DEG
  const cup: Point = [d * Math.cos(gamma), d * Math.sin(gamma)]
  const C = at(cup)
  const other: Side = side === "righty" ? "lefty" : "righty"
  const truth = forward(l1, l2, postureToward(l1, l2, d, gamma, side))
  const mirror = forward(l1, l2, postureToward(l1, l2, d, gamma, other))
  const computed = postureByRule(rule, l1, l2, d, gamma, side)
  const arm2 = forward(l1, l2, computed)
  const miss = gap(arm2.hand, cup)
  const wrong = miss > 5e-4
  const { alpha } = reach(l1, l2, d)
  const sign = side === "righty" ? -1 : 1
  const [E, H] = [at(arm2.elbow), at(arm2.hand)]
  const baseline: [number, number] = [O[0] + 74, O[1]]
  // The label of the gap stands outside the chord from the hand to the cup.
  const middle: Point = [
    (arm2.hand[0] + cup[0]) / 2,
    (arm2.hand[1] + cup[1]) / 2,
  ]
  return (
    <svg
      viewBox="0 0 340 270"
      role="img"
      aria-label={`위에서 본 로봇 팔의 두 자세. 컵은 ${fmt(d)} m 떨어져 있고, 계산한 자세의 손은 컵에서 ${fmt(100 * miss, 1)} cm 떨어져 있습니다.`}
    >
      <line className="axis" {...svgLine(O, baseline)} />
      <line className="third" {...svgLine(O, C)} />
      {!wrong && (
        <>
          <line className="ghost" {...svgLine(O, at(mirror.elbow))} />
          <line className="ghost" {...svgLine(at(mirror.elbow), C)} />
        </>
      )}
      {wrong && (
        <>
          <line className="ghost true" {...svgLine(O, at(truth.elbow))} />
          <line className="ghost true" {...svgLine(at(truth.elbow), C)} />
        </>
      )}
      <polyline className="arc gamma" points={arc(O, 40, 0, gamma)} />
      <polyline
        className="arc alpha"
        points={arc(O, 25, gamma, sign * alpha)}
      />
      <g className={wrong ? "arm off" : "arm"}>
        <line className="link" {...svgLine(O, E)} />
        <line className="link fore" {...svgLine(E, H)} />
        <circle className="joint" {...svgCircle(E, 5)} />
      </g>
      <circle className="joint" {...svgCircle(O, 6)} />
      {wrong && <line className="lost" {...svgLine(H, C)} />}
      <circle className="cup" {...svgCircle(C, 7)} />
      {wrong && <circle className="hand" {...svgCircle(H, 4)} />}
      <text {...labelPlace(O, gamma / 2, 50)} dy="4" className="gamma">
        γ
      </text>
      <text
        {...labelPlace(O, gamma + sign * (alpha + 0.3), 34)}
        dy="4"
        className="alpha"
        textAnchor="middle"
      >
        α
      </text>
      {wrong && (
        <text
          {...labelPlace(at(middle), Math.atan2(middle[1], middle[0]), 16)}
          dy="4"
          className="miss"
        >
          {fmt(100 * miss, 1)} cm
        </text>
      )}
      <text className="note" x="8" y="16">
        위에서 본 모습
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
          font-size: 14px;
          font-weight: 600;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .note {
          fill: var(--fr-muted);
          font-size: 12px;
          font-weight: 400;
        }
        .axis {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .third {
          stroke: currentColor;
          stroke-width: 1.5px;
          stroke-dasharray: 6 4;
        }
        .ghost {
          stroke: var(--fr-muted);
          stroke-width: 2px;
          stroke-dasharray: 2 4;
          stroke-linecap: round;
        }
        .true {
          stroke: var(--fr-stick);
          stroke-dasharray: none;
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
        .off .link {
          stroke: var(--fr-slip);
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
        .hand {
          fill: var(--fr-slip);
          stroke: var(--fr-gap);
          stroke-width: 1px;
        }
        .lost {
          stroke: var(--fr-slip);
          stroke-width: 2px;
          stroke-dasharray: 3 3;
        }
        .arc {
          fill: none;
          stroke-width: 2px;
        }
        .arc.gamma {
          stroke: var(--fr-muted);
        }
        .arc.alpha {
          stroke: var(--fr-force);
          stroke-width: 2.5px;
        }
        text.gamma {
          fill: var(--fr-muted);
        }
        text.alpha {
          fill: var(--fr-force);
        }
        .miss {
          fill: var(--fr-slip);
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </svg>
  )
}

export function ElbowSide() {
  const id = useId()
  const [arm, setArm] = useState<Arm>("long")
  const [d, setD] = useState<number>(ARMS.long.start)
  const [side, setSide] = useState<Side>("righty")
  const [rule, setRule] = useState<AlphaRule>("arccos")
  const { l1, l2, turned, min, max } = ARMS[arm]
  const gamma = turned * DEG
  const cup: Point = [d * Math.cos(gamma), d * Math.sin(gamma)]
  const { alpha } = reach(l1, l2, d)
  const used = shoulderRule(rule, l1, l2, d)
  const computed = postureByRule(rule, l1, l2, d, gamma, side)
  const miss = gap(forward(l1, l2, computed).hand, cup)
  const wrong = miss > 5e-4
  const inside =
    rule === "arccos"
      ? `arccos(${signed(used.inputs[0]!, 3)})`
      : rule === "arcsin"
        ? `arcsin(${signed(used.inputs[0]!, 4)})`
        : `atan2(${signed(used.inputs[0]!, 3)}, ${signed(used.inputs[1]!, 3)})`
  return (
    <FrictionFigure label="팔꿈치의 두 자세와 어깨 쪽 각을 구하는 식">
      <Drawing arm={arm} d={d} side={side} rule={rule} />
      <Legend
        items={[
          { tone: "force", label: "어깨 쪽 각 α", shape: "line" },
          ...(wrong
            ? ([
                { tone: "slip", label: "식대로 놓은 팔", shape: "line" },
                { tone: "stick", label: "컵에 닿는 팔", shape: "line" },
              ] as const)
            : ([
                {
                  tone: "muted",
                  label: "거울에 비친 반대쪽 자세",
                  shape: "dash",
                },
              ] as const)),
        ]}
      />
      <RadioChoices
        name={`${id}-side`}
        label="팔꿈치"
        value={side}
        options={[
          { value: "righty", label: "오른쪽 (righty)" },
          { value: "lefty", label: "왼쪽 (lefty)" },
        ]}
        onChange={setSide}
      />
      <RadioChoices
        name={`${id}-rule`}
        label="α를 구하는 식"
        value={rule}
        options={(Object.keys(RULES) as AlphaRule[]).map((value) => ({
          value,
          label: RULES[value].label,
        }))}
        onChange={setRule}
      />
      <p className="formula">
        {RULES[rule].formula}
        <br />α = {inside} = {degrees(used.angle)}
      </p>
      <RadioChoices
        name={`${id}-arm`}
        label="팔"
        value={arm}
        options={(Object.keys(ARMS) as Arm[]).map((value) => ({
          value,
          label: ARMS[value].label,
        }))}
        onChange={(next) => {
          setArm(next)
          setD(ARMS[next].start)
        }}
      />
      <RangeField
        id={`${id}-distance`}
        label="컵까지의 거리"
        value={d}
        min={min}
        max={max}
        step={0.01}
        display={`${fmt(d)} m`}
        onChange={setD}
      />
      <Verdict tone={wrong ? "slip" : "stick"}>
        {wrong
          ? `이 식은 α를 ${degrees(used.angle)}로 내놓습니다. 삼각형의 α는 ${degrees(alpha)}입니다. 손이 컵에서 ${fmt(100 * miss, 1)} cm 벗어납니다.`
          : "손이 컵에 닿습니다."}
      </Verdict>
      <Values
        items={[
          ["컵의 방향 γ", degrees(gamma)],
          ["식으로 구한 α", degrees(used.angle)],
          [
            side === "righty" ? "어깨 θ₁ = γ − α" : "어깨 θ₁ = γ + α",
            degrees(wrapAngle(computed.theta1)),
          ],
          [
            side === "righty" ? "팔꿈치 θ₂ = 180° − β" : "팔꿈치 θ₂ = β − 180°",
            degrees(computed.theta2),
          ],
        ]}
      />
      <style jsx>{`
        .formula {
          margin: 0.1rem 0 0.5rem;
          padding: 0.35rem 0.6rem;
          border-radius: 0.375rem;
          background: var(--fr-body);
          font-variant-numeric: tabular-nums;
          line-height: 1.6;
        }
      `}</style>
    </FrictionFigure>
  )
}
