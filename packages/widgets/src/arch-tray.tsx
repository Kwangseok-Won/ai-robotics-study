"use client"

/**
 * The arch of three stones on a tray (Example 12.11). The drawing shows forces of the linear
 * program in their friction cones, and the same setting runs in the physics engine Rapier.
 */

import { useCallback, useId, useMemo, useRef, useState } from "react"
import {
  ARCH,
  ARCH_CONTACTS,
  archAcceleration,
  archFriction,
  stoneForces,
} from "@workspace/kinematics/manipulation"
import type { Vec2 } from "@workspace/kinematics"
import type { ArchSample } from "./arch-tray-scene"
import {
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
  toSvg,
  wedge,
} from "./friction-shared"
import { RapierLoader } from "./rapier-loader"
import { svgLine, svgPoints } from "./svg-number"

/** Length of the arrow of a force as large as the whole weight, in sides of a stone. */
const FORCE_SCALE = 2.4
const CONE = 0.75
/** The run is shown this many times slower than it is. */
const SLOW = 4

const load = () => import("./arch-tray-scene")

interface Joint {
  at: Vec2
  /** Direction of the normal into the stone that the force acts on, in radians. */
  axis: number
  force: Vec2
  /** false for a force outside of its friction cone. */
  inside: boolean
}

/**
 * The force at each of the four joints: of the tray on the lower stones and of the lower
 * stones on the upper one. When the friction is too weak, these are the forces that the arch
 * would need.
 */
export function archJoints(mu: number, acceleration: number): Joint[] {
  const forces =
    stoneForces(ARCH, ARCH_CONTACTS, mu, acceleration) ??
    stoneForces(ARCH, ARCH_CONTACTS, archFriction(acceleration), acceleration)!
  return [0, 2, 4, 6].map((first) => {
    const a = ARCH_CONTACTS[first]!
    const b = ARCH_CONTACTS[first + 1]!
    const [fa, fb] = [forces[first]!, forces[first + 1]!]
    const push = fa.normal + fb.normal
    const slide = fa.tangent + fb.tangent
    const share = push > 0 ? fb.normal / push : 0.5
    // The list holds the force on the lower stone. Turn it around for the upper stone.
    const sign = a.other === null ? 1 : -1
    const n: Vec2 = [sign * a.normal[0], sign * a.normal[1]]
    return {
      at: [
        a.at[0] + share * (b.at[0] - a.at[0]),
        a.at[1] + share * (b.at[1] - a.at[1]),
      ],
      axis: Math.atan2(n[1], n[0]),
      force: [push * n[0] - slide * n[1], push * n[1] + slide * n[0]],
      // A joint that opens carries no force.
      inside: push < 5e-3 || Math.abs(slide) <= mu * push + 1e-6,
    }
  })
}

function Drawing({ mu, acceleration }: { mu: number; acceleration: number }) {
  const joints = useMemo(() => archJoints(mu, acceleration), [mu, acceleration])
  const push = arrow([1.9, 0.62], [1.9 - 2.6 * acceleration, 0.62], 0.2)
  return (
    <svg
      viewBox="-3.3 -2.5 6.6 3.4"
      role="img"
      aria-label={`쟁반 위의 돌 세 개. 네 접촉의 힘 가운데 ${joints.filter((j) => !j.inside).length}개가 마찰 원뿔 밖에 있습니다.`}
    >
      {ARCH.map(({ corners }, i) => (
        <polygon
          key={i}
          className="stone"
          points={svgPoints(corners.map(toSvg))}
        />
      ))}
      <rect className="tray" x="-3" y="0" width="6" height="0.2" rx="0.06" />
      {push && (
        <g className="push">
          <line {...push.line} />
          <polygon points={push.head} />
        </g>
      )}
      {joints.map(({ at, axis, force, inside }, i) => {
        const shaft =
          Math.hypot(...force) > 5e-3 &&
          arrow(
            toSvg(at),
            toSvg([
              at[0] + FORCE_SCALE * force[0],
              at[1] + FORCE_SCALE * force[1],
            ]),
            0.2
          )
        return (
          <g key={i} className={inside ? "inside" : "outside"}>
            <polygon
              className="cone"
              points={svgPoints(
                wedge(at, axis, Math.atan(mu), CONE).map(toSvg)
              )}
            />
            <line
              className="axis"
              {...svgLine(
                toSvg(at),
                toSvg([
                  at[0] + CONE * Math.cos(axis),
                  at[1] + CONE * Math.sin(axis),
                ])
              )}
            />
            {shaft && (
              <>
                <line className="force" {...shaft.line} />
                <polygon className="tip" points={shaft.head} />
              </>
            )}
          </g>
        )
      })}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 34rem;
          margin: 0 auto;
        }
        .stone {
          fill: var(--fr-body);
          stroke: var(--fr-muted);
          stroke-width: 0.03;
        }
        .tray {
          fill: var(--fr-faint);
        }
        .cone {
          fill: color-mix(in srgb, var(--fr-cone) 28%, transparent);
          stroke: var(--fr-cone);
          stroke-width: 0.02;
        }
        .axis {
          stroke: var(--fr-cone);
          stroke-width: 0.02;
          stroke-dasharray: 0.07 0.07;
        }
        .force {
          stroke: var(--fr-stick);
          stroke-width: 0.07;
        }
        .tip {
          fill: var(--fr-stick);
        }
        .outside .force {
          stroke: var(--fr-slip);
        }
        .outside .tip {
          fill: var(--fr-slip);
        }
        .push line {
          stroke: var(--fr-tangent);
          stroke-width: 0.07;
        }
        .push polygon {
          fill: var(--fr-tangent);
        }
      `}</style>
    </svg>
  )
}

export function ArchTray({ baseUrl }: { baseUrl?: string }) {
  const id = useId()
  const [mu, setMu] = useState(0.5)
  const [acceleration, setAcceleration] = useState(0)
  const [run, setRun] = useState(0)
  const [running, setRunning] = useState(false)
  const [sample, setSample] = useState<ArchSample | null>(null)
  const drawn = useRef(0)
  const needed = useMemo(() => archFriction(acceleration), [acceleration])
  const limit = useMemo(() => archAcceleration(mu), [mu])
  const holds = needed <= mu

  const reset = (start: boolean) => {
    setSample(null)
    setRun((n) => n + 1)
    setRunning(start)
  }
  const onStep = useCallback((s: ArchSample) => {
    // The page follows the picture about 20 times per second.
    const now = performance.now()
    if (now - drawn.current > 50 || s.over) {
      drawn.current = now
      setSample(s)
    }
    if (s.over) setRunning(false)
  }, [])

  const fell = sample?.fell ?? null
  return (
    <FrictionFigure label="쟁반 위의 돌 아치">
      <Drawing mu={mu} acceleration={acceleration} />
      <Legend
        items={[
          { tone: "cone", label: "마찰 원뿔" },
          { tone: "stick", label: "원뿔 안의 힘", shape: "line" },
          { tone: "slip", label: "원뿔 밖의 힘", shape: "line" },
          { tone: "tangent", label: "쟁반의 가속도", shape: "line" },
        ]}
      />
      <RangeField
        id={`${id}-mu`}
        label="마찰 계수 μ"
        value={mu}
        min={0.2}
        max={1}
        step={0.01}
        display={fmt(mu)}
        onChange={(v) => {
          setMu(v)
          reset(false)
        }}
      />
      <RangeField
        id={`${id}-acceleration`}
        label="쟁반의 가속도"
        value={acceleration}
        min={0}
        max={0.8}
        step={0.01}
        display={`${fmt(acceleration)} g`}
        onChange={(v) => {
          setAcceleration(v)
          reset(false)
        }}
      />
      <Verdict tone={holds ? "stick" : "slip"}>
        {holds
          ? "계산: 아치가 버팁니다. 네 힘이 모두 마찰 원뿔 안에 있습니다."
          : "계산: 아치가 무너집니다. 필요한 힘이 마찰 원뿔 밖에 있습니다."}
      </Verdict>
      <Values
        items={[
          ["이 가속도에 필요한 마찰 계수", fmt(needed, 3)],
          [
            "이 마찰 계수로 버티는 가속도",
            limit > 0 ? `${fmt(limit, 3)} g까지` : "서 있지 못함",
          ],
        ]}
      />
      <RapierLoader
        reset={() => reset(false)}
        baseUrl={baseUrl}
        load={load}
        scene={{
          run,
          running,
          rate: 1 / SLOW,
          mu,
          acceleration,
          onStep,
          label: `쟁반 위의 돌 세 개를 물리 엔진으로 움직인 Scene. ${fell === null ? "아치가 서 있습니다." : "아치가 무너졌습니다."}`,
        }}
      >
        <button type="button" className="go" onClick={() => reset(true)}>
          {sample ? "다시 실험" : "실험 시작"}
        </button>
        <Verdict
          tone={
            fell !== null ? "slip" : sample && !running ? "stick" : "neutral"
          }
        >
          {fell !== null
            ? `Rapier: 시작하고 ${fmt(fell)}초 뒤에 무너졌습니다.`
            : !sample
              ? "Rapier: 위의 설정으로 실험할 준비가 되었습니다."
              : running
                ? `Rapier: 실제보다 ${SLOW}배 느리게 보여 줍니다. ${fmt(sample.time, 1)}초`
                : "Rapier: 1초가 지나도 무너지지 않았습니다."}
        </Verdict>
        <style jsx>{`
          .go {
            display: block;
            min-height: 2.5rem;
            margin: 0.6rem 0;
            padding: 0 0.9rem;
            border: 1px solid var(--fr-accent);
            border-radius: 0.375rem;
            background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
            color: inherit;
            font: inherit;
            font-weight: 600;
            cursor: pointer;
          }
        `}</style>
      </RapierLoader>
    </FrictionFigure>
  )
}
