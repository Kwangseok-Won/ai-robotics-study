"use client"

import { usePlayback } from "./mj-shared"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

type Point = readonly [number, number]

interface Pose {
  time: number
  tip: Point
  elbow?: Point
  railEnd?: Point
}

// Two runs of the same mechanism, sampled at the same times. Keep the same
// clock and the same world-to-screen scale for both traces.
export function MotionComparison<T extends Pose>({
  title,
  question,
  runs,
  describe,
}: {
  title: string
  question: string
  runs: [[string, T[]], [string, T[]]]
  describe: (frame: T) => string
}) {
  const { step, controls } = usePlayback(runs[0][1].length - 1, 0.055)
  const { time, railEnd } = runs[0][1][step]!
  const scale = railEnd ? 94 : 131
  const origin: Point = [24, railEnd ? 169 : 241]
  const project = ([x, y]: Point): Point => [
    origin[0] + scale * x,
    origin[1] - scale * y,
  ]
  const now = time.toFixed(2) + " s"
  return (
    <section aria-label={title} style={{ display: "grid", gap: "0.55rem" }}>
      <strong>{question}</strong>
      {controls}
      <svg
        className="mj-plot"
        viewBox={railEnd ? "0 0 310 196" : "0 0 310 270"}
        role="img"
        aria-label={title + " · " + now}
        fill="var(--study-ink)"
        fontSize="14"
      >
        <text x="14" y="21">
          {now}
        </text>
        <path
          d={`M24 36V${origin[1]}H296`}
          fill="none"
          stroke="var(--study-line)"
        />
        <text x="9" y="44">
          y
        </text>
        <text x="288" y={origin[1] + 18}>
          x
        </text>
        {railEnd && (
          <line
            {...svgLine(origin, project(railEnd))}
            strokeWidth="10"
            stroke="var(--study-grid)"
          />
        )}
        {runs.map(([name, frames], i) => {
          const { tip, elbow } = frames[step]!
          const point = project(tip)
          const dashed = i === 1
          return (
            <g
              key={name}
              stroke={dashed ? "var(--study-orange)" : "var(--study-blue)"}
              fill="none"
              strokeDasharray={dashed ? "5 4" : undefined}
            >
              <polyline
                strokeWidth="2.5"
                points={svgPoints(
                  frames.slice(0, step + 1).map((f) => project(f.tip))
                )}
              />
              {elbow && (
                <>
                  <polyline
                    strokeWidth={dashed ? 4 : 7}
                    points={svgPoints([origin, project(elbow), point])}
                  />
                  <circle
                    {...svgCircle(project(elbow), 5)}
                    fill="var(--study-bg)"
                    strokeDasharray="none"
                    strokeWidth="2"
                  />
                </>
              )}
              <circle
                {...svgCircle(point, dashed ? 9 : 5)}
                strokeWidth="3"
                strokeDasharray="none"
                fill={dashed ? "none" : "var(--study-blue)"}
              />
            </g>
          )
        })}
        <circle {...svgCircle(origin, 6)} />
      </svg>
      <div className="mj-readout">
        {runs.map(([name, frames], i) => (
          <div
            key={name}
            style={{
              color: i === 1 ? "var(--study-orange)" : "var(--study-blue)",
            }}
          >
            <b>
              {name} ({i === 1 ? "점선" : "실선"})
            </b>
            <div>{describe(frames[step]!)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
