"use client"

/**
 * A robot looks at a pillar from two places and knows each direction only within a tolerance.
 * The reader moves the pillar away, changes the baseline and the tolerance, and sees how the
 * region where the pillar can stand turns from a small diamond into a long needle.
 */

import { useId, useState } from "react"
import {
  bearingRegion,
  closingDistance,
  type Point,
} from "@workspace/kinematics/triangulation"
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
import { svgLine, svgNum, svgPoints } from "./svg-number"

const WIDTH = 340
const GROUND = 322
const TOP = 14
const CENTRE = 160
/** Where the length of the region is written. */
const RULER = 300

const presets = ["1", "5", "10"] as const

/** A length below one metre in centimetres, otherwise in metres. */
function length(metres: number) {
  if (!Number.isFinite(metres)) return "끝이 없음"
  return metres < 1 ? `${fmt(100 * metres, 1)} cm` : `${fmt(metres)} m`
}

/** A round length for the scale bar that is 30 to 75 units long on screen. */
function barLength(scale: number) {
  return [5, 2, 1, 0.5, 0.2, 0.1].find((metres) => metres * scale <= 75) ?? 0.1
}

function TopView({
  distance,
  baseline,
  tolerance,
  label,
}: {
  distance: number
  baseline: number
  tolerance: number
  label: string
}) {
  const region = bearingRegion(distance, baseline, tolerance)
  const scale = Math.min(190 / distance, 250 / baseline)
  const at = ([x, y]: Point): Point => [CENTRE + scale * x, GROUND - scale * y]
  const ceiling = (GROUND - TOP) / scale
  const left: Point = [-baseline / 2, 0]
  const right: Point = [baseline / 2, 0]
  /** The point at the top edge on a ray that leaves a camera under `angle`. */
  const onRay = (from: Point, angle: number, side: 1 | -1): Point => [
    from[0] + (side * ceiling) / Math.tan(angle),
    ceiling,
  ]
  const steep = region.alpha + tolerance
  const flat = region.alpha - tolerance
  const closed = region.far !== null && region.far[1] <= ceiling
  const outline = closed
    ? [region.near, region.left, region.far!, region.right]
    : [
        region.near,
        region.left,
        onRay(left, steep, 1),
        onRay(right, steep, -1),
        region.right,
      ]
  const pillar = at([0, distance])
  const tip = closed ? at(region.far!)[1] : TOP
  const foot = at(region.near)[1]
  const bar = barLength(scale)
  const arcs = scale * baseline >= 60
  const arc = (from: Point, side: 1 | -1) => {
    const r = 17
    const [x, y] = at(from)
    const end: Point = [
      x + side * r * Math.cos(region.alpha),
      y - r * Math.sin(region.alpha),
    ]
    return `M${svgNum(x + side * r)} ${svgNum(y)}A${r} ${r} 0 0 ${side === 1 ? 0 : 1} ${svgNum(end[0])} ${svgNum(end[1])}`
  }
  const angle = `${fmt(region.alpha / DEG, 1)}°`
  return (
    <svg viewBox={`0 0 ${WIDTH} 372`} role="img" aria-label={label}>
      <polygon
        className="first"
        points={svgPoints(
          [left, onRay(left, flat, 1), onRay(left, steep, 1)].map(at)
        )}
      />
      <polygon
        className="second"
        points={svgPoints(
          [right, onRay(right, steep, -1), onRay(right, flat, -1)].map(at)
        )}
      />
      <polygon className="region" points={svgPoints(outline.map(at))} />
      <line className="ground" {...svgLine(at(left), at(right))} />
      {arcs && (
        <>
          <path className="arc" d={arc(left, 1)} />
          <path className="arc" d={arc(right, -1)} />
        </>
      )}
      <rect
        className="camera"
        x={svgNum(at(left)[0] - 4)}
        y={GROUND - 4}
        width="8"
        height="8"
      />
      <rect
        className="camera"
        x={svgNum(at(right)[0] - 4)}
        y={GROUND - 4}
        width="8"
        height="8"
      />
      <text x={svgNum(at(left)[0] - 9)} y={GROUND + 5} textAnchor="end">
        {angle}
      </text>
      <text x={svgNum(at(right)[0] + 9)} y={GROUND + 5}>
        {angle}
      </text>
      <text className="strong" x={CENTRE} y={GROUND + 24} textAnchor="middle">
        기준선 {fmt(baseline, 1)} m
      </text>
      <text className="note" x={CENTRE} y={GROUND + 42} textAnchor="middle">
        카메라가 본 두 자리
      </text>
      <circle
        className="pillar"
        cx={svgNum(pillar[0])}
        cy={svgNum(pillar[1])}
        r="7"
      />
      <text
        className="strong"
        x={svgNum(pillar[0] - 13)}
        y={svgNum(pillar[1] + 4)}
        textAnchor="end"
      >
        기둥
      </text>
      <g className="ruler">
        <line {...svgLine([RULER, tip], [RULER, foot])} />
        <line {...svgLine([RULER - 5, foot], [RULER + 5, foot])} />
        {closed ? (
          <line {...svgLine([RULER - 5, tip], [RULER + 5, tip])} />
        ) : (
          <path
            d={`M${RULER - 5} ${TOP + 7}L${RULER} ${TOP}L${RULER + 5} ${TOP + 7}`}
          />
        )}
        <line
          className="lead"
          {...svgLine([pillar[0] + 8, foot], [RULER - 8, foot])}
        />
        {closed && (
          <line
            className="lead"
            {...svgLine([pillar[0] + 8, tip], [RULER - 8, tip])}
          />
        )}
      </g>
      <text
        className="strong"
        x={RULER - 8}
        y={svgNum(Math.max(TOP + 20, (tip + foot) / 2 + 4))}
        textAnchor="end"
      >
        {length(region.length)}
      </text>
      <g className="scale">
        <path d={`M12 30V24H${svgNum(12 + bar * scale)}V30`} />
        <text x="12" y="18">
          {bar < 1 ? `${fmt(100 * bar, 0)} cm` : `${fmt(bar, 0)} m`}
        </text>
      </g>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .strong {
          font-weight: 600;
        }
        .note {
          fill: var(--fr-muted);
          font-size: 13px;
        }
        .first {
          fill: color-mix(in srgb, var(--fr-normal) 16%, transparent);
          stroke: var(--fr-normal);
          stroke-width: 1;
        }
        .second {
          fill: color-mix(in srgb, var(--fr-tangent) 16%, transparent);
          stroke: var(--fr-tangent);
          stroke-width: 1;
        }
        .region {
          fill: color-mix(in srgb, var(--fr-contact2) 55%, transparent);
          stroke: var(--fr-contact2);
          stroke-width: 1.5;
          stroke-linejoin: round;
        }
        .ground {
          stroke: currentColor;
          stroke-width: 2;
        }
        .camera {
          fill: currentColor;
        }
        .arc {
          fill: none;
          stroke: currentColor;
          stroke-width: 1;
        }
        .pillar {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.5;
        }
        .ruler line,
        .ruler path {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.5;
        }
        .ruler .lead {
          stroke: var(--fr-faint);
          stroke-width: 1;
          stroke-dasharray: 3 4;
        }
        .scale path {
          fill: none;
          stroke: currentColor;
        }
        .scale text {
          fill: var(--fr-muted);
          font-size: 13px;
        }
      `}</style>
    </svg>
  )
}

export function TwoBearings() {
  const id = useId()
  const [distance, setDistance] = useState(1)
  const [baseline, setBaseline] = useState(0.5)
  const [degrees, setDegrees] = useState(0.5)
  const tolerance = degrees * DEG
  const region = bearingRegion(distance, baseline, tolerance)
  const [near, far] = region.range
  const open = region.far === null
  const preset = presets.find((value) => Number(value) === distance) ?? null
  // A range shorter than 2 cm would show the same two numbers with two decimals.
  const digits = region.length < 0.02 ? 3 : 2
  const summary = open
    ? `두 방향이 만나지 않을 수도 있습니다. 기둥이 ${fmt(near)} m보다 멀다는 것만 압니다.`
    : `기둥은 ${fmt(near, digits)} m와 ${fmt(far, digits)} m 사이에 있습니다. 이 범위의 길이는 ${length(region.length)}입니다.`
  return (
    <FrictionFigure label="두 자리에서 잰 각도로 기둥까지의 거리 구하기">
      <Choices
        label="기둥까지의 거리 고르기"
        value={preset}
        options={presets.map((value) => ({ value, label: `${value} m` }))}
        onChange={(value) => setDistance(Number(value))}
      />
      <div className="layout">
        <div>
          <TopView
            distance={distance}
            baseline={baseline}
            tolerance={tolerance}
            label={`위에서 본 그림. 기준선 ${fmt(baseline, 1)} m의 양 끝에서 ${fmt(distance, 1)} m 앞의 기둥을 ${fmt(region.alpha / DEG, 1)}°로 봅니다. ${summary}`}
          />
          <RangeField
            id={`${id}-distance`}
            label="기둥까지의 거리"
            value={distance}
            min={1}
            max={10}
            step={0.5}
            display={`${fmt(distance, 1)} m`}
            onChange={setDistance}
          />
          <RangeField
            id={`${id}-baseline`}
            label="기준선의 길이"
            value={baseline}
            min={0.1}
            max={1}
            step={0.1}
            display={`${fmt(baseline, 1)} m`}
            onChange={setBaseline}
          />
          <RangeField
            id={`${id}-tolerance`}
            label="각도의 오차"
            value={degrees}
            min={0.1}
            max={2}
            step={0.1}
            display={`±${fmt(degrees, 1)}°`}
            onChange={setDegrees}
          />
          <Legend
            items={[
              { tone: "normal", label: "첫 번째 자리에서 본 방향" },
              { tone: "tangent", label: "두 번째 자리에서 본 방향" },
              { tone: "contact2", label: "기둥이 있을 수 있는 곳" },
            ]}
          />
        </div>
        <div>
          <Verdict tone={open ? "slip" : "neutral"}>{summary}</Verdict>
          <Values
            items={[
              [
                "기준선과 방향 사이의 각",
                `${fmt(region.alpha / DEG, 1)}° ± ${fmt(degrees, 1)}°`,
              ],
              ["기둥에서 두 방향이 만나는 각", `${fmt(region.apex / DEG, 1)}°`],
              ["가능한 범위의 길이", length(region.length)],
              [
                "범위가 닫히는 가장 먼 거리",
                `${fmt(closingDistance(baseline, tolerance))} m`,
              ],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
