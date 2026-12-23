"use client"

/**
 * A block on two fingers that accelerate to the left (Example 12.9). The learner changes the
 * acceleration and the friction and sees when the force that the lower finger has to give lies
 * in its friction cone.
 */

import { useId, useState } from "react"
import {
  CARRIED_BLOCK,
  carriedBlock,
  carryingRange,
} from "@workspace/kinematics/manipulation"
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
import { svgLine, svgNum, svgPoints } from "./svg-number"

/** Length of an arrow for a force as large as the weight, in the units of the textbook. */
const SCALE = 1.1
const CONE = 2.2

function Drawing({ acceleration, mu }: { acceleration: number; mu: number }) {
  const { lower, upper, corners } = CARRIED_BLOCK
  const { friction, push, holds } = carriedBlock(acceleration, mu)
  // The lines of the push and of the weight with the inertial force meet here. The force of
  // the lower finger has to pass through the same point.
  const meet: [number, number] = [-acceleration * upper[1], upper[1]]
  const arrows = [
    { key: "weight", from: [0, 0], by: [acceleration, -1] },
    { key: "push", from: upper, by: [-push, 0] },
    { key: holds ? "held" : "lost", from: lower, by: [friction, 1] },
  ] as const
  const move = arrow([2.6, 2.4], [2.6 - 0.7 * acceleration, 2.4], 0.4)
  return (
    <svg
      viewBox="-6.6 -2.6 13.4 5.5"
      role="img"
      aria-label={`두 손가락 위의 물체. 아래 손가락의 힘은 마찰 원뿔 ${holds ? "안" : "밖"}에 있습니다.`}
    >
      <polygon className="block" points={svgPoints(corners.map(toSvg))} />
      <polygon
        className="cone"
        points={svgPoints(
          wedge(lower, Math.PI / 2, Math.atan(mu), CONE).map(toSvg)
        )}
      />
      <circle className="finger" cx={lower[0]} cy={-lower[1] + 0.4} r="0.4" />
      <circle className="finger" cx={upper[0] + 0.4} cy={-upper[1]} r="0.4" />
      <line className="guide" {...svgLine(toSvg(upper), toSvg(meet))} />
      <line className="guide" {...svgLine([0, 0], toSvg(meet))} />
      <line className="guide" {...svgLine(toSvg(lower), toSvg(meet))} />
      {arrows.map(({ key, from, by }) => {
        const shape = arrow(
          toSvg([from[0], from[1]]),
          toSvg([from[0] + SCALE * by[0], from[1] + SCALE * by[1]]),
          0.4
        )
        return (
          shape && (
            <g key={key} className={key}>
              <line className="shaft" {...shape.line} />
              <polygon className="tip" points={shape.head} />
            </g>
          )
        )
      })}
      <circle className="mass" r="0.18" />
      <circle
        className="meet"
        cx={svgNum(meet[0])}
        cy={svgNum(-meet[1])}
        r="0.2"
      />
      {move && (
        <g className="move">
          <line className="shaft" {...move.line} />
          <polygon className="tip" points={move.head} />
        </g>
      )}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 36rem;
          margin: 0 auto;
        }
        .block {
          fill: var(--fr-body);
          stroke: var(--fr-muted);
          stroke-width: 0.06;
        }
        .cone {
          fill: color-mix(in srgb, var(--fr-cone) 28%, transparent);
          stroke: var(--fr-cone);
          stroke-width: 0.05;
        }
        .finger {
          fill: var(--fr-weight);
        }
        .guide {
          stroke: var(--fr-muted);
          stroke-width: 0.05;
          stroke-dasharray: 0.16 0.16;
        }
        .shaft {
          stroke: currentColor;
          stroke-width: 0.14;
        }
        .tip,
        .mass {
          fill: currentColor;
        }
        .weight {
          color: var(--fr-circumscribed);
        }
        .push {
          color: var(--fr-normal);
        }
        .held {
          color: var(--fr-stick);
        }
        .lost {
          color: var(--fr-slip);
        }
        .move {
          color: var(--fr-tangent);
        }
        .meet {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 0.08;
        }
      `}</style>
    </svg>
  )
}

export function CarriedBlock() {
  const id = useId()
  const [acceleration, setAcceleration] = useState(0)
  const [mu, setMu] = useState(1)
  const { friction, push, holds } = carriedBlock(acceleration, mu)
  const [least, most] = carryingRange(mu)
  const toward =
    Math.abs(friction) < 0.005 ? "" : friction > 0 ? "오른쪽으로 " : "왼쪽으로 "
  return (
    <FrictionFigure label="두 손가락으로 나르는 물체">
      <Drawing acceleration={acceleration} mu={mu} />
      <Legend
        items={[
          { tone: "cone", label: "아래 손가락의 마찰 원뿔" },
          {
            tone: holds ? "stick" : "slip",
            label: "아래 손가락의 힘",
            shape: "line",
          },
          { tone: "normal", label: "위 손가락이 미는 힘", shape: "line" },
          {
            tone: "circumscribed",
            label: "무게와 관성력의 합",
            shape: "line",
          },
          { tone: "tangent", label: "손의 가속도", shape: "line" },
        ]}
      />
      <RangeField
        id={`${id}-acceleration`}
        label="왼쪽으로 가속"
        value={acceleration}
        min={0}
        max={6}
        step={0.1}
        display={`${fmt(acceleration, 1)} g`}
        onChange={setAcceleration}
      />
      <RangeField
        id={`${id}-mu`}
        label="마찰 계수 μ"
        value={mu}
        min={0}
        max={1.6}
        step={0.05}
        display={fmt(mu)}
        onChange={setMu}
      />
      <Verdict tone={holds ? "stick" : "slip"}>
        {holds
          ? "물체가 두 손가락 위에 그대로 있습니다."
          : "물체가 손가락 위에서 움직입니다."}
      </Verdict>
      <Values
        items={[
          ["필요한 마찰력", `${toward}무게의 ${fmt(Math.abs(friction))}배`],
          ["위 손가락이 미는 힘", `무게의 ${fmt(push)}배`],
          [
            "물체를 나를 수 있는 가속도",
            `${fmt(Math.max(0, least), 1)} g부터 ${fmt(most, 1)} g까지`,
          ],
        ]}
      />
    </FrictionFigure>
  )
}
