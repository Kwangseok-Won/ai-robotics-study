"use client"

/**
 * Lesson 5, latitude and longitude near a pole (Modern Robotics Section 2.3.2, p. 27).
 * The video on that section says that the longitude changes ever faster closer to the
 * north pole and by 180 degrees at the moment of stepping over it. Its picture may not be
 * copied, so this figure computes both statements: a point follows a great circle at
 * constant speed and passes the pole at the angle eps.
 *
 * Left, the hemisphere seen from above the pole, with the meridian through the point as
 * the hand of a clock. Right, longitude and latitude against time. The math is
 * pole-crossing.ts, tested against Octave.
 */

import { lazy, useId, useState } from "react"

import type { Vec2 } from "@workspace/kinematics"
import {
  crossingLatLon,
  crossingPoint,
  longitudeRate,
  longitudeTurn,
  peakLongitudeRate,
} from "@workspace/kinematics/pole-crossing"

import { Choices, DEG, RangeField, fmt } from "./friction-shared"
import { ModelToggle } from "./model-toggle"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints, svgViewBox } from "./svg-number"

const Scene = lazy(() => import("./pole-crossing-scene"))

type EpsChoice = "30" | "10" | "1" | "0.1" | "0"

const EPS_OPTIONS = (["30", "10", "1", "0.1", "0"] as const).map((value) => ({
  value,
  label: `${value}°`,
}))

/** Seconds before and after the closest point; the point moves 1 degree per second. */
const END = 90
/** Half of the shaded stretch, in seconds. */
const HALF = 10

const signed = (value: number, digits: number) =>
  fmt(value, digits).replace("-", "−")
const degrees = (rad: number) => `${signed(rad / DEG, 1)}°`

/**
 * Times for the curves, in seconds. The longitude turns fastest where the path is close
 * to the pole, so equal steps of the longitude are added to equal steps of the time.
 */
function sampleTimes(eps: number): number[] {
  const times = new Set<number>()
  for (let t = -END; t <= END; t += 3) times.add(t)
  for (let lon = -87; lon <= 87; lon += 3)
    times.add(Math.atan(Math.sin(eps) * Math.tan(lon * DEG)) / DEG)
  return [...times].sort((a, b) => a - b)
}

/* --------------------------- The hemisphere from above --------------------- */

/** Width in CSS px of a drawing on a phone of 390 px. */
const PHONE_WIDTH = 324
const VIEW = { left: -1.36, top: -1.19, width: 2.72, height: 2.36 }
const px = (size: number) => (size * VIEW.width) / PHONE_WIDTH

/** Seen from above the pole, with longitude 0 pointing down and east to the right. */
const fromAbove = (radius: number, lon: number): Vec2 => [
  radius * Math.sin(lon),
  radius * Math.cos(lon),
]

function TopView({ eps, s, label }: { eps: number; s: number; label: string }) {
  const onMap = (angle: number): Vec2 => {
    const [x, y] = crossingPoint(eps, angle)
    return [y, x]
  }
  const along = (from: number, to: number) =>
    svgPoints(
      Array.from({ length: 61 }, (_, i) => onMap(from + ((to - from) * i) / 60))
    )
  const start = -END * DEG
  const { lon } = crossingLatLon(eps, s)
  const turned =
    lon === null
      ? null
      : svgPoints([
          [0, 0],
          ...Array.from({ length: 37 }, (_, i) =>
            fromAbove(0.3, start + ((lon - start) * i) / 36)
          ),
        ])

  return (
    <svg
      className="top"
      viewBox={svgViewBox(VIEW.left, VIEW.top, VIEW.width, VIEW.height)}
      role="img"
      aria-label={label}
    >
      <circle className="ball" {...svgCircle([0, 0], 1)} />
      {[15, 30, 45, 60, 75].map((lat) => (
        <circle
          key={lat}
          className="grid"
          {...svgCircle([0, 0], Math.cos(lat * DEG))}
        />
      ))}
      {[0, 30, 60, 90, 120, 150].map((angle) => (
        <line
          key={angle}
          className="grid"
          {...svgLine(
            fromAbove(1, angle * DEG),
            fromAbove(1, (angle + 180) * DEG)
          )}
        />
      ))}
      <circle className="rim" {...svgCircle([0, 0], 1)} />
      {turned && <polygon className="turned" points={turned} />}
      <polyline className="route" points={along(s, END * DEG)} />
      <polyline className="route done" points={along(start, s)} />
      {lon !== null && (
        <line className="hand" {...svgLine([0, 0], fromAbove(1, lon))} />
      )}
      <circle className="pole" {...svgCircle([0, 0], px(3))} />
      <circle className="point" {...svgCircle(onMap(s), px(6))} />
      {(
        [
          [0, px(-14), "middle", "북극", "name"],
          [0, -Math.cos(60 * DEG), "middle", "위도 60°", "tick"],
          [0, -Math.cos(30 * DEG), "middle", "위도 30°", "tick"],
          [0, 1 + px(12), "middle", "경도 0°", "tick"],
          [1 + px(6), 0, "start", "90°", "tick"],
          [-1 - px(6), 0, "end", "−90°", "tick"],
          [0, -1 - px(11), "middle", "180°", "tick"],
        ] as const
      ).map(([x, y, anchor, text, kind]) => (
        <text
          key={text}
          className={kind}
          x={svgNum(x)}
          y={svgNum(y)}
          dy="0.35em"
          textAnchor={anchor}
          fontSize={svgNum(px(12.5))}
          strokeWidth={svgNum(px(4))}
        >
          {text}
        </text>
      ))}
      <style jsx>{`
        .top {
          display: block;
          width: 100%;
          height: auto;
          max-width: 24rem;
          margin: 0 auto;
        }
        circle,
        line,
        polyline {
          vector-effect: non-scaling-stroke;
        }
        .ball {
          fill: var(--fr-gap);
        }
        .grid,
        .rim {
          fill: none;
          stroke: color-mix(in srgb, currentColor 20%, transparent);
          stroke-width: 1px;
        }
        .rim {
          stroke: color-mix(in srgb, currentColor 55%, transparent);
          stroke-width: 1.5px;
        }
        .turned {
          fill: color-mix(in srgb, var(--fr-accent) 24%, transparent);
        }
        .route {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 2px;
          stroke-dasharray: 5 4;
        }
        .done {
          stroke-width: 3.5px;
          stroke-dasharray: none;
        }
        .hand {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .pole {
          fill: currentColor;
        }
        .point {
          fill: var(--fr-force);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        text {
          fill: currentColor;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
          font-variant-numeric: tabular-nums;
        }
        .tick {
          fill: var(--fr-muted);
        }
        .name {
          font-weight: 600;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------- Angles against time -------------------------- */

const PLOT = {
  width: 324,
  height: 226,
  left: 42,
  right: 10,
  top: 20,
  bottom: 38,
}
const xAt = (t: number) =>
  PLOT.left + ((t + END) / (2 * END)) * (PLOT.width - PLOT.left - PLOT.right)
const yAt = (deg: number) =>
  PLOT.top + ((94 - deg) / 188) * (PLOT.height - PLOT.top - PLOT.bottom)

function AnglePlot({
  eps,
  time,
  label,
}: {
  eps: number
  time: number
  label: string
}) {
  const curve = (times: readonly number[], pick: "lat" | "lon") =>
    svgPoints(
      times.flatMap((t): Vec2[] => {
        const angle = crossingLatLon(eps, t * DEG)[pick]
        return angle === null ? [] : [[xAt(t), yAt(angle / DEG)]]
      })
    )
  const times = sampleTimes(eps)
  const now = crossingLatLon(eps, time * DEG)
  const bottom = PLOT.height - PLOT.bottom
  // Over the pole the longitude has no value at time 0: two pieces with open ends.
  const pieces =
    eps === 0
      ? [
          [-END, 0],
          [0, END],
        ]
      : null

  return (
    <svg
      className="plot"
      viewBox={svgViewBox(0, 0, PLOT.width, PLOT.height)}
      role="img"
      aria-label={label}
    >
      <rect
        className="band"
        x={svgNum(xAt(-HALF))}
        y={svgNum(yAt(94))}
        width={svgNum(xAt(HALF) - xAt(-HALF))}
        height={svgNum(yAt(-94) - yAt(94))}
      />
      <text x={svgNum(xAt(0))} y={svgNum(12)} textAnchor="middle">
        가운데 20초
      </text>
      {[-90, -45, 0, 45, 90].map((deg) => (
        <g key={deg}>
          <line
            className="grid"
            {...svgLine([xAt(-END), yAt(deg)], [xAt(END), yAt(deg)])}
          />
          <text
            x={svgNum(PLOT.left - 6)}
            y={svgNum(yAt(deg))}
            dy="0.35em"
            textAnchor="end"
          >
            {signed(deg, 0)}°
          </text>
        </g>
      ))}
      {[-90, -60, -30, 0, 30, 60, 90].map((t) => (
        <g key={t}>
          <line
            className="axis"
            {...svgLine([xAt(t), bottom], [xAt(t), bottom + 4])}
          />
          <text
            x={svgNum(xAt(t))}
            y={svgNum(bottom + 13)}
            dy="0.35em"
            textAnchor={t === END ? "end" : "middle"}
          >
            {signed(t, 0)}
          </text>
        </g>
      ))}
      <line
        className="axis"
        {...svgLine([xAt(-END), bottom], [xAt(END), bottom])}
      />
      <text x={svgNum(xAt(0))} y={svgNum(PLOT.height - 7)} textAnchor="middle">
        시간 t (초)
      </text>
      <line
        className="now"
        {...svgLine([xAt(time), yAt(94)], [xAt(time), bottom])}
      />
      <polyline className="lat" points={curve(times, "lat")} />
      {pieces ? (
        <>
          <line
            className="jump"
            {...svgLine([xAt(0), yAt(-90)], [xAt(0), yAt(90)])}
          />
          {pieces.map(([from, to]) => {
            const y = yAt(from === 0 ? 90 : -90)
            return (
              <g key={from}>
                <line
                  className="lon"
                  {...svgLine([xAt(from!), y], [xAt(to!), y])}
                />
                <circle className="open" {...svgCircle([xAt(0), y], 7)} />
              </g>
            )
          })}
        </>
      ) : (
        <polyline className="lon" points={curve(times, "lon")} />
      )}
      <text
        className="name lon-name"
        x={svgNum(xAt(64))}
        y={svgNum(yAt(62))}
        dy="0.35em"
        textAnchor="middle"
      >
        경도
      </text>
      <text
        className="name lat-name"
        x={svgNum(xAt(-66))}
        y={svgNum(yAt(43))}
        dy="0.35em"
        textAnchor="middle"
      >
        위도
      </text>
      <circle
        className="lat-dot"
        {...svgCircle([xAt(time), yAt(now.lat / DEG)], 5)}
      />
      {now.lon !== null && (
        <circle
          className="lon-dot"
          {...svgCircle([xAt(time), yAt(now.lon / DEG)], 5)}
        />
      )}
      <style jsx>{`
        .plot {
          display: block;
          width: 100%;
          height: auto;
          max-width: 27rem;
          margin: 0 auto;
        }
        line,
        polyline,
        circle {
          vector-effect: non-scaling-stroke;
        }
        .band {
          fill: color-mix(in srgb, var(--fr-accent) 13%, transparent);
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 16%, transparent);
          stroke-width: 1px;
        }
        .axis {
          stroke: var(--fr-muted);
          stroke-width: 1px;
        }
        .now {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .lon {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .lat {
          fill: none;
          stroke: var(--fr-cone);
          stroke-width: 2.5px;
          stroke-dasharray: 7 4;
        }
        .jump {
          stroke: var(--fr-accent);
          stroke-width: 2px;
          stroke-dasharray: 3 4;
        }
        .open {
          fill: var(--fr-gap);
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .lon-dot,
        .lat-dot {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .lat-dot {
          fill: var(--fr-cone);
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .name {
          font-size: 13px;
          font-weight: 600;
        }
        .lon-name {
          fill: var(--fr-accent);
        }
        .lat-name {
          fill: var(--fr-cone);
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Widget --------------------------------- */

export function PoleCrossing() {
  const id = useId()
  const [choice, setChoice] = useState<EpsChoice>("10")
  const [time, setTime] = useState(-30)

  const eps = Number(choice) * DEG
  const s = time * DEG
  const { lat, lon } = crossingLatLon(eps, s)
  const rate = (value: number) => `${fmt(value, 1)}°/초`
  // At the pole itself neither the longitude nor its rate has a value.
  const lonText = lon === null ? "정해지지 않음" : degrees(lon)
  const speed = lon === null ? "정해지지 않음" : rate(longitudeRate(eps, s))
  const peak = eps === 0 ? "한순간에 180°" : rate(peakLongitudeRate(eps))
  const turn = `${fmt(longitudeTurn(eps, HALF * DEG) / DEG, 1)}°`

  const slider = (name: string) => (
    <RangeField
      id={`${id}-${name}`}
      label="시간 t"
      value={time}
      min={-END}
      max={END}
      step={1}
      display={`${signed(time, 0)}초`}
      onChange={setTime}
    />
  )

  const now = `지금 위도는 ${degrees(lat)}, 경도는 ${lonText}입니다.`
  return (
    <RebuiltFigure
      label="북극 가까이를 지나는 점의 위도와 경도 그림"
      title="북극 가까이를 지나는 점의 위도와 경도"
      source={{
        name: "Modern Robotics 2.3.2절 영상과 대본",
        href: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/2-3-2-configuration-space-representation/",
      }}
      note="점의 경로와 빠르기 1°/초, ε의 값은 이 수업이 정했습니다."
    >
      <div className="lab">
        <div>
          <Choices
            label="북극까지 ε"
            value={choice}
            options={EPS_OPTIONS}
            onChange={setChoice}
          />
          {slider("time")}
        </div>
        <div className="views">
          <TopView
            eps={eps}
            s={s}
            label={`북극 위에서 내려다본 북반구입니다. 점은 북극에 가장 가까울 때 ${choice}° 떨어진 곳을 지납니다. ${now}`}
          />
          <AnglePlot
            eps={eps}
            time={time}
            label={`시간에 따른 경도와 위도의 그래프입니다. 경도는 −90°에서 90°로 바뀌고, 그 가운데 20초 동안 ${turn} 바뀝니다. ${now}`}
          />
        </div>
        <div className="values">
          <dl className="now">
            <div>
              <dt>위도</dt>
              <dd>{degrees(lat)}</dd>
            </div>
            <div>
              <dt>경도</dt>
              <dd>{lonText}</dd>
            </div>
            <div>
              <dt>경도가 바뀌는 속도</dt>
              <dd>{speed}</dd>
            </div>
          </dl>
          <dl className="whole">
            <div>
              <dt>가장 빠를 때 (t = 0초)</dt>
              <dd>{peak}</dd>
            </div>
            <div>
              <dt>가운데 20초 동안 바뀐 경도</dt>
              <dd>{turn}</dd>
            </div>
          </dl>
        </div>
        <ModelToggle>
          <Scene eps={eps} s={s} header={slider("time-3d")} />
        </ModelToggle>
      </div>
      <style jsx>{`
        .views {
          display: grid;
          gap: 0.75rem;
          margin: 0.6rem 0;
          align-items: center;
        }
        @container (min-width: 640px) {
          .views {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr);
            gap: 1rem;
          }
        }
        .values {
          display: grid;
          gap: 0.4rem 1.5rem;
          font-variant-numeric: tabular-nums;
        }
        dl {
          display: grid;
          gap: 0.75rem;
          margin: 0;
        }
        .now {
          grid-template-columns: minmax(0, 0.65fr) minmax(0, 1fr) minmax(
              0,
              1.35fr
            );
        }
        .whole {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
        }
        @container (min-width: 640px) {
          .values {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr);
          }
        }
        dt {
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
        dd {
          margin: 0;
          font-weight: 600;
        }
      `}</style>
    </RebuiltFigure>
  )
}
