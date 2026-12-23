"use client"

/**
 * A knock runs along a cable of 2 m. The reader changes the tension and the far end and
 * reads when the top of the bump passes the 1 m mark and the end: twice the distance
 * takes twice the time, and four times the tension makes the bump twice as fast.
 */

import { useId, useState } from "react"

import {
  CABLE,
  cableHeight,
  cableTimes,
  waveSpeed,
  type FarEnd,
} from "@workspace/kinematics/heat-and-waves"

import {
  Choices,
  FrictionFigure,
  Playback,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
  svgId,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import { svgLine, svgNum, svgPoints } from "./svg-number"

/** Metres that the bump travels between two frames, and the last frame (3.6 m). */
const HOP = 0.025
const LAST = 144
/** Seconds on the screen for one frame at 50 N; other tensions scale with the speed. */
const FRAME_SECONDS = 0.06
const TENSIONS = ["50", "100", "200"] as const
const ENDS: { value: FarEnd; label: string }[] = [
  { value: "fixed", label: "고정" },
  { value: "free", label: "자유" },
]
const PLACES = [
  { value: "40", label: "1 m 표시" },
  { value: "80", label: "오른쪽 끝" },
  { value: "120", label: "돌아온 1 m" },
] as const

/** SVG units: 140 per metre along the cable, 2.8 per millimetre of height (20 times). */
const X0 = 30
const ALONG = 140
const BASE = 96
const UP = 2800
const at = (x: number, height: number): [number, number] => [
  X0 + ALONG * x,
  BASE - UP * height,
]
/** Points of the cable every 12.5 mm. */
const SAMPLES = Array.from({ length: 161 }, (_, i) => (i * CABLE.length) / 160)

const minus = (text: string) => text.replace("-", "−")
/** A height in metres as "10.00 mm 위", "10.00 mm 아래" or "0.00 mm". */
function side(height: number): string {
  const text = fmt(Math.abs(height) * 1e3, 2)
  if (text === "0.00") return "0.00 mm"
  return `${text} mm ${height > 0 ? "위" : "아래"}`
}

function Picture({
  travelled,
  end,
  label,
}: {
  travelled: number
  end: FarEnd
  label: string
}) {
  const id = useId()
  const right = at(CABLE.length, cableHeight(CABLE.length, travelled, end))
  const hand = at(0, cableHeight(0, travelled, end))
  const mark = at(CABLE.mark, cableHeight(CABLE.mark, travelled, end))
  return (
    <svg viewBox="0 0 340 196" role="img" aria-label={label}>
      <defs>
        <pattern
          id={svgId(id, "wall")}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <path className="hatch" d="M0 5L5 0" />
        </pattern>
      </defs>
      <text className="title" x="0" y="12">
        줄의 모양 (높이는 20배로 키운 그림)
      </text>
      {[0.01, -0.01].map((height) => (
        <g key={height}>
          <line
            className="grid"
            {...svgLine(at(0, height), at(CABLE.length, height))}
          />
          <text x={X0 - 5} y={svgNum(at(0, height)[1] + 4)} textAnchor="end">
            {minus(fmt(height * 1e3, 0))}
          </text>
        </g>
      ))}
      <text x={X0 - 5} y={BASE + 4} textAnchor="end">
        0
      </text>
      <text x="0" y="30">
        mm
      </text>
      <line className="rest" {...svgLine(at(0, 0), at(CABLE.length, 0))} />
      <line
        className="marker"
        {...svgLine(at(CABLE.mark, 0.021), at(CABLE.mark, -0.021))}
      />
      {end === "fixed" ? (
        <rect
          className="wall"
          x={svgNum(right[0])}
          y={svgNum(at(0, 0.014)[1])}
          width="9"
          height={svgNum(UP * 0.028)}
          fill={`url(#${svgId(id, "wall")})`}
        />
      ) : (
        <line
          className="pole"
          {...svgLine(at(CABLE.length, 0.023), at(CABLE.length, -0.023))}
        />
      )}
      <polyline
        className="cable"
        points={svgPoints(
          SAMPLES.map((x) => at(x, cableHeight(x, travelled, end)))
        )}
      />
      <circle className="dot" cx={svgNum(mark[0])} cy={svgNum(mark[1])} r="4" />
      <circle
        className="hand"
        cx={svgNum(hand[0])}
        cy={svgNum(hand[1])}
        r="5"
      />
      {end === "free" && (
        <circle
          className="ring"
          cx={svgNum(right[0])}
          cy={svgNum(right[1])}
          r="5"
        />
      )}
      {[0, 0.5, 1, 1.5, 2].map((x) => (
        <text key={x} x={svgNum(at(x, 0)[0])} y="178" textAnchor="middle">
          {x === 2 ? "2 m" : x}
        </text>
      ))}
      <text x={X0} y="193" textAnchor="middle">
        손
      </text>
      <text x={svgNum(at(CABLE.mark, 0)[0])} y="193" textAnchor="middle">
        표시
      </text>
      <text x={svgNum(at(CABLE.length, 0)[0] + 9)} y="193" textAnchor="end">
        {end === "fixed" ? "고정한 끝" : "자유로운 끝"}
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          fill: currentColor;
          font-size: 12.5px;
          font-weight: 600;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .rest {
          stroke: var(--fr-faint);
          stroke-width: 1px;
          stroke-dasharray: 2 3;
        }
        .marker {
          stroke: var(--fr-muted);
          stroke-width: 1px;
          stroke-dasharray: 5 4;
        }
        .hatch {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .wall {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .pole {
          stroke: var(--fr-weight);
          stroke-width: 2px;
        }
        .cable {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .dot {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .hand {
          fill: var(--fr-weight);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .ring {
          fill: var(--fr-gap);
          stroke: var(--fr-weight);
          stroke-width: 2.5px;
        }
      `}</style>
    </svg>
  )
}

export function WaveCable() {
  const id = useId()
  const [tension, setTension] = useState(50)
  const [end, setEnd] = useState<FarEnd>("fixed")
  const times = cableTimes(tension)
  const { step, setStep, controls } = usePlayback(
    LAST,
    (FRAME_SECONDS * waveSpeed(50)) / times.speed
  )
  const travelled = step * HOP
  const now = travelled / times.speed
  const mark = cableHeight(CABLE.mark, travelled, end)
  const far = cableHeight(CABLE.length, travelled, end)
  const ms = (seconds: number) => `${fmt(seconds * 1e3, 1)}\u00a0ms`
  const verdict = `봉우리는 1\u00a0m 표시를 ${ms(times.atMark)}에, 2\u00a0m 끝을 ${ms(times.atEnd)}에 지납니다.`
  return (
    <FrictionFigure label="줄을 따라 달리는 봉우리 실습">
      <RangeField
        id={`${id}-tension`}
        label="줄을 당기는 힘"
        value={tension}
        min={25}
        max={200}
        step={5}
        display={`${tension} N`}
        onChange={setTension}
      />
      <Choices
        label="당기는 힘"
        value={TENSIONS.find((t) => Number(t) === tension) ?? null}
        options={TENSIONS.map((value) => ({ value, label: `${value} N` }))}
        onChange={(value) => setTension(Number(value))}
      />
      <RadioChoices
        name={`${id}-end`}
        label="오른쪽 끝"
        value={end}
        options={ENDS}
        onChange={setEnd}
      />
      <Verdict tone="neutral">{verdict}</Verdict>
      <div className="layout">
        <div>
          <Picture
            travelled={travelled}
            end={end}
            label={`길이 2 m인 줄을 ${tension} N으로 당기고 왼쪽 끝을 튕긴 그림. ${ms(now)}에 봉우리가 ${fmt(travelled, 2)} m를 갔고, 1 m 표시의 높이는 ${side(mark)}, 오른쪽 끝의 높이는 ${side(far)}입니다.`}
          />
          <Playback>{controls}</Playback>
          <Choices
            label="자리"
            value={PLACES.find((p) => Number(p.value) === step)?.value ?? null}
            options={PLACES}
            onChange={(value) => setStep(Number(value))}
          />
        </div>
        <Values
          items={[
            ["파동의 속력", `${fmt(times.speed, 1)} m/s`],
            ["시간", ms(now)],
            ["봉우리가 간 거리", `${fmt(travelled, 2)} m`],
            ["1 m 표시의 높이", side(mark)],
            ["오른쪽 끝의 높이", side(far)],
          ]}
        />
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
            grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
