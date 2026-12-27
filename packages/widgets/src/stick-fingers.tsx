"use client"

/**
 * A stick on two fingers that move slowly (Example 12.10 and Exercise 12.29). The learner moves
 * the right finger and sees the loads, the friction that each finger can give and the finger on
 * which the stick slips.
 */

import { useId, useState } from "react"
import {
  STICK_LENGTH,
  STICK_START,
  STICK_STOP,
  fingerLoads,
  moveRightFinger,
  type FingerFriction,
  type StickState,
} from "@workspace/kinematics/manipulation"
import {
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

type Surface = "equal" | "rough" | "sticky"

const SURFACES: Record<Surface, { label: string; friction: FingerFriction }> = {
  equal: {
    label: "두 손가락이 같음",
    friction: { left: 0.5, right: 0.5, ratio: 1 },
  },
  rough: {
    label: "왼쪽이 2배 거침",
    friction: { left: 1, right: 0.5, ratio: 1 },
  },
  sticky: {
    label: "정지 마찰이 1.5배 큼",
    friction: { left: 0.5, right: 0.5, ratio: 1.5 },
  },
}

const cm = (metres: number) => `${fmt(100 * metres, 1)} cm`
const percent = (share: number) => `${fmt(100 * share, 0)} %`

interface Trace {
  /** Distance that the right finger has moved in and out so far, in metres. */
  moved: number
  right: number
  center: number
}

const START: Trace[] = [
  { moved: 0, right: STICK_START.right, center: STICK_START.center },
]

/** The part of the first way that the drawing can enlarge: places and way in cm. */
const ZOOM = { x: 9, width: 20, from: 32, to: 46 }

/** One unit of the drawing is 1 cm. The lower half repeats the places of the upper half. */
function Drawing({
  stick,
  trace,
  magnify,
}: {
  stick: StickState
  trace: Trace[]
  /** Shows the end of the first way enlarged, where the centre moves in steps. */
  magnify: boolean
}) {
  const load = fingerLoads(stick)
  const tail = (stick.center - STICK_LENGTH / 2) * 100
  const end = trace.at(-1)!.moved
  const down = (moved: number) => 18 + (44 * moved) / Math.max(0.48, end)
  const line = (place: (t: Trace) => number, y = down) =>
    svgPoints(trace.map((t) => [100 * place(t), y(t.moved)]))
  const paths = [
    { side: "left", place: () => stick.left },
    { side: "right", place: (t: Trace) => t.right },
    { side: "middle", place: (t: Trace) => t.center },
  ]
  return (
    <svg
      viewBox="-42 -34 151 106"
      role="img"
      aria-label={`막대의 중심은 ${cm(stick.center)}, 오른쪽 손가락은 ${cm(stick.right)}에 있습니다. 왼쪽 손가락이 무게의 ${percent(load.left)}를 받칩니다.`}
    >
      {[0, 20, 40, 60, 80, 100].map((x) => (
        <g key={x}>
          <line className="grid" x1={x} x2={x} y1="14" y2="63" />
          <text x={x} y="69.5">
            {x}
            {x === 100 && " cm"}
          </text>
        </g>
      ))}
      <rect className="stick" x={svgNum(tail)} y="-3" width="100" height="3" />
      {Array.from({ length: 9 }, (_, i) => tail + 10 * (i + 1)).map((x, i) => (
        <line key={i} className="tick" {...svgLine([x, -3], [x, -1.4])} />
      ))}
      <rect
        className="center"
        x={svgNum(stick.center * 100 - 0.8)}
        y="-3.8"
        width="1.6"
        height="4.6"
      />
      {(["left", "right"] as const).map((side) => {
        const x = 100 * stick[side]
        const up = arrow([x, -4], [x, -4 - 27 * load[side]], 3.5)
        return (
          <g key={side} className={side}>
            <circle className="solid" cx={svgNum(x)} cy="2.2" r="2" />
            {up && (
              <>
                <line className="load" {...up.line} />
                <polygon className="solid" points={up.head} />
              </>
            )}
          </g>
        )
      })}
      {paths.map(({ side, place }) => (
        <polyline key={side} className={`path ${side}`} points={line(place)} />
      ))}
      {magnify && (
        <g className="zoom">
          <rect
            className="window"
            x={ZOOM.x}
            y={svgNum(down(ZOOM.from / 100))}
            width={ZOOM.width}
            height={svgNum(down(ZOOM.to / 100) - down(ZOOM.from / 100))}
          />
          <svg
            x="63"
            y="17"
            width="38"
            height="43"
            viewBox={`${ZOOM.x} ${ZOOM.from} ${ZOOM.width} ${ZOOM.to - ZOOM.from}`}
            preserveAspectRatio="none"
          >
            <rect
              className="glass"
              x={ZOOM.x}
              y={ZOOM.from}
              width={ZOOM.width}
              height={ZOOM.to - ZOOM.from}
            />
            {paths.map(({ side, place }) => (
              <polyline
                key={side}
                className={`path near ${side}`}
                points={line(place, (moved) => 100 * moved)}
              />
            ))}
          </svg>
        </g>
      )}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 36rem;
          margin: 0 auto;
        }
        text {
          fill: var(--fr-muted);
          font-size: 5.6px;
          text-anchor: middle;
        }
        .grid {
          stroke: var(--fr-border);
          stroke-width: 0.4;
        }
        .stick {
          fill: var(--study-orange);
          stroke: var(--study-orange);
          stroke-width: 0.4;
        }
        .tick {
          stroke: var(--study-orange);
          stroke-width: 0.4;
        }
        .center {
          fill: var(--fr-slip);
        }
        .left {
          color: var(--fr-contact1);
        }
        .right {
          color: var(--fr-contact2);
        }
        .middle {
          color: var(--fr-slip);
        }
        .solid {
          fill: currentColor;
        }
        .load {
          stroke: currentColor;
          stroke-width: 1.4;
        }
        .path {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.1;
          stroke-linejoin: round;
        }
        .near {
          stroke-width: 2.5px;
          vector-effect: non-scaling-stroke;
        }
        .window,
        .glass {
          fill: none;
          stroke: var(--fr-muted);
          stroke-width: 1px;
          vector-effect: non-scaling-stroke;
        }
        .glass {
          fill: var(--fr-gap);
          stroke-width: 2px;
        }
        @container (min-width: 480px) {
          text {
            font-size: 3.6px;
          }
        }
      `}</style>
    </svg>
  )
}

/** The friction at one finger as part of the most that this finger can give now. */
function Grip({
  side,
  used,
  most,
  slips,
}: {
  side: "left" | "right"
  used: number
  most: number
  slips: boolean
}) {
  // The longest bar belongs to the whole weight on the finger with the highest friction.
  const wide = (v: number) => `${fmt(Math.min(100, 100 * v), 1)}%`
  return (
    <div className={side}>
      <span>{side === "left" ? "왼쪽" : "오른쪽"}</span>
      <span className="bar">
        <span className="most" style={{ width: wide(most) }} />
        <span className="used" style={{ width: wide(used) }} />
      </span>
      <b>{slips ? "미끄러짐" : "붙어 있음"}</b>
      <style jsx>{`
        div {
          display: grid;
          grid-template-columns: 3.2rem minmax(0, 1fr) 4.4rem;
          gap: 0.5rem;
          align-items: center;
          margin: 0.3rem 0;
        }
        .left {
          --side: var(--fr-contact1);
        }
        .right {
          --side: var(--fr-contact2);
        }
        .bar {
          position: relative;
          height: 1.1rem;
        }
        .most,
        .used {
          position: absolute;
          inset-block: 0;
          left: 0;
          box-sizing: border-box;
          border-radius: 0.2rem;
        }
        .most {
          border: 2px solid var(--side);
        }
        .used {
          background: var(--side);
          opacity: 0.75;
        }
        b {
          text-align: right;
        }
      `}</style>
    </div>
  )
}

export function StickFingers() {
  const id = useId()
  const [surface, setSurface] = useState<Surface>("equal")
  const [stick, setStick] = useState(STICK_START)
  const [trace, setTrace] = useState(START)
  const { friction } = SURFACES[surface]
  const load = fingerLoads(stick)

  const reset = (next: Surface) => {
    setSurface(next)
    setStick(STICK_START)
    setTrace(START)
  }
  const move = (to: number) => {
    const step = moveRightFinger(stick, to, friction)
    const passed = step.path.slice(1).reduce<Trace[]>((list, s) => {
      const last = list.at(-1) ?? trace.at(-1)!
      list.push({
        moved: last.moved + Math.abs(s.right - last.right),
        right: s.right,
        center: s.center,
      })
      return list
    }, [])
    setTrace([...trace, ...passed])
    setStick(step.stick)
  }

  const slips = {
    left: stick.holds === "right" || stick.holds === "neither",
    right: stick.holds === "left" || stick.holds === "neither",
  }
  // The finger that slips gives its kinetic friction, and the other one gives the same.
  const kinetic = {
    left: friction.left * load.left,
    right: friction.right * load.right,
  }
  const used = slips.left ? kinetic.left : slips.right ? kinetic.right : 0
  const most = (side: "left" | "right") =>
    kinetic[side] * (slips[side] ? 1 : friction.ratio)
  return (
    <FrictionFigure label="두 손가락 위의 막대">
      <Drawing stick={stick} trace={trace} magnify={surface === "sticky"} />
      <Legend
        items={[
          { tone: "contact1", label: "멈춘 왼쪽 손가락" },
          { tone: "contact2", label: "움직이는 오른쪽 손가락" },
          { tone: "slip", label: "막대의 중심" },
        ]}
      />
      <RangeField
        id={`${id}-right`}
        label="오른쪽 손가락"
        value={stick.right}
        min={STICK_STOP}
        max={STICK_START.right}
        step={0.005}
        display={cm(stick.right)}
        onChange={move}
      />
      <Verdict tone="neutral">
        {stick.holds === "both"
          ? "막대가 두 손가락 위에 멈춰 있습니다."
          : stick.holds === "neither"
            ? "막대가 두 손가락 위에서 미끄러집니다."
            : stick.holds === "right"
              ? "막대가 오른쪽 손가락을 따라갑니다."
              : "막대가 왼쪽 손가락 위에 멈춰 있습니다."}
      </Verdict>
      <div className="grips" role="group" aria-label="마찰력과 가장 큰 마찰력">
        <p>마찰력: 칠한 부분은 지금 내는 힘, 테두리는 낼 수 있는 가장 큰 힘</p>
        {(["left", "right"] as const).map((side) => (
          <Grip
            key={side}
            side={side}
            used={used}
            most={most(side)}
            slips={slips[side]}
          />
        ))}
      </div>
      <Values
        items={[
          ["왼쪽 손가락이 받치는 무게", percent(load.left)],
          ["오른쪽 손가락이 받치는 무게", percent(load.right)],
          ["막대의 중심", cm(stick.center)],
        ]}
      />
      <RadioChoices
        name={`${id}-surface`}
        label="마찰"
        value={surface}
        options={(Object.keys(SURFACES) as Surface[]).map((value) => ({
          value,
          label: SURFACES[value].label,
        }))}
        onChange={reset}
      />
      <button type="button" onClick={() => reset(surface)}>
        처음으로
      </button>
      <style jsx>{`
        .grips p {
          margin: 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        button {
          min-height: 2.5rem;
          margin-top: 0.5rem;
          padding: 0 0.9rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
      `}</style>
    </FrictionFigure>
  )
}
