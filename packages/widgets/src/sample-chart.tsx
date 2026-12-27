"use client"

import { useMemo, useState } from "react"
import { defineChart, barX, dot, lineY, ruleY } from "@tanstack/charts"
import { Chart, type ChartPoint } from "@tanstack/charts/react"
import { scaleBand } from "@tanstack/charts/scales/band"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { tooltip } from "@tanstack/charts/tooltip"
import {
  displayX,
  formatValue,
  heading,
  type Sample,
  type SampleView,
} from "./sample-data"

// Keep paint in CSS so neither the layout nor the focused point changes.
// Tick labels already use the palette's muted text, so keep them opaque.
const theme = { foreground: "var(--study-ink)", muted: "var(--study-muted)" }
const tickLabels = { opacity: 1 }
const numericAxis = (label: string) => ({
  label,
  ticks: { count: 4 },
  tickLabels,
})

export default function SampleChart({
  samples,
  step,
  onSeek,
  columns,
  chart,
  title,
  servo,
}: SampleView) {
  const x = columns[0]!
  const y = columns[1]!
  const definition = useMemo(() => {
    const hint = {
      use: tooltip,
      sticky: false,
      format: ({ datum }: { datum: Sample }) =>
        `${displayX(datum, x)}${x.unit ?? ""} · ${y.label} ${formatValue(datum.y, y.digits)}${y.unit ?? ""}`,
    }
    if (chart === "bars") {
      return defineChart({
        theme,
        marks: [
          barX(samples, {
            x: "y",
            y: (s) => s.label!,
            key: "step",
            fill: "var(--study-blue)",
          }),
        ],
        scales: {
          x: {
            scale: scaleLinear,
            axis: numericAxis(heading(y)),
          },
          y: {
            scale: () => scaleBand<string>().padding(0.2),
            axis: { tickLabels },
          },
        },
        focus: "nearest-y",
        tooltip: hint,
      })
    }
    const coords = { x: "x", y: "y", key: "step" } as const
    // A fixed ray or a stationary arm can differ only in floating point
    // roundoff. Avoid magnifying those differences into apparent motion.
    const low = Math.min(...samples.map((row) => row.y))
    const high = Math.max(...samples.map((row) => row.y))
    const pad = Math.max(Math.abs(high) * 0.05, 10 ** -(y.digits ?? 3))
    const constant = high - low < 10 ** -(y.digits ?? 3) * 0.5
    return defineChart({
      theme,
      marks: [
        ...(servo
          ? [
              ruleY([0], {
                stroke: "var(--study-muted)",
                strokeDasharray: "5 4",
              }),
            ]
          : []),
        chart === "points"
          ? dot(samples, { ...coords, r: 4, fill: "var(--study-blue)" })
          : lineY(samples, {
              ...coords,
              stroke: "var(--study-blue)",
              points: samples.length <= 25,
            }),
      ],
      scales: {
        x: {
          scale: scaleLinear,
          axis: numericAxis(heading(x)),
        },
        y: {
          scale: scaleLinear,
          ...(constant ? { domain: [low - pad, high + pad] } : {}),
          nice: 4,
          grid: { stroke: "var(--study-grid)", strokeOpacity: 1 },
          axis: numericAxis(heading(y)),
        },
      },
      focus: chart === "points" ? undefined : "nearest-x",
      focusRing: { radius: 8, strokeWidth: 2 },
      tooltip: hint,
    })
  }, [samples, chart, x, y, servo])
  // Each step has one point. Reuse chart layout during playback, keeping
  // the playhead independent of the point under the pointer or keyboard.
  const [points, setPoints] = useState<
    readonly Pick<ChartPoint<Sample>, "x" | "y" | "datum">[]
  >([])
  const current = points.find((point) => point.datum.step === step)
  return (
    <div className="plot">
      <Chart<Sample, number, number | string>
        definition={definition}
        initialWidth={460}
        height={chart === "bars" ? 312 : 224}
        ariaLabel={
          servo
            ? "시간에 따른 MuJoCo와 이상적 모델의 joint 각도 오차 차이(°)"
            : title
        }
        ariaDescription="방향키로 값을 살펴보고 Enter 키로 선택합니다."
        onRender={({ scene }) => setPoints(scene.points)}
        onSelect={(point) => {
          if (point) onSeek(point.datum.step)
        }}
      />
      {current && (
        <span aria-hidden="true" style={{ left: current.x, top: current.y }} />
      )}
      <style jsx>{`
        .plot {
          position: relative;
          min-width: 0;
          --ts-chart-tooltip-background: var(--study-panel);
          --ts-chart-tooltip-color: var(--study-ink);
          --ts-chart-tooltip-border: 1px solid var(--study-line);
          color: var(--study-ink);
          background: var(--study-bg);
          border-radius: 0.75rem;
        }
        .plot :global(svg:focus-visible) {
          outline: 3px solid var(--study-accent);
          outline-offset: 2px;
        }
        span {
          position: absolute;
          pointer-events: none;
          transform: translate(-50%, -50%);
          box-sizing: border-box;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: var(--study-orange);
          border: 2px solid var(--study-bg);
        }
      `}</style>
    </div>
  )
}
