"use client"

import { useMemo, useState } from "react"
import { defineChart, lineY, ruleY } from "@tanstack/charts"
import { Chart, type ChartPoint } from "@tanstack/charts/react"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { tooltip } from "@tanstack/charts/tooltip"
import { formatServo, type ServoViewProps } from "./servo-data"

export default function ServoChart({ rows, step, onSeek }: ServoViewProps) {
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          ruleY([0], { stroke: "#64748b", strokeDasharray: "5 4" }),
          lineY(rows, {
            id: "servo-delta",
            key: "step",
            x: "time",
            y: "delta",
            stroke: "#1d4ed8",
          }),
        ],
        scales: {
          x: {
            scale: scaleLinear,
            axis: { label: "시간 (초)", ticks: { count: 4 } },
          },
          y: {
            scale: scaleLinear,
            nice: 4,
            grid: true,
            axis: { label: "차이 (°)", ticks: { count: 4 } },
          },
        },
        focus: "nearest-x",
        focusRing: { radius: 8, strokeWidth: 2 },
        tooltip: {
          use: tooltip,
          sticky: false,
          format: ({ datum }) =>
            `${datum.time.toFixed(2)}초 · 차이 ${formatServo(datum.delta)}°`,
        },
      }),
    [rows]
  )

  // Each step has one point. Reuse chart layout during playback, keeping
  // the playhead independent of the point under the pointer or keyboard.
  const [points, setPoints] = useState<readonly Pick<ChartPoint, "x" | "y">[]>(
    []
  )
  const current = points[step]
  return (
    <div className="plot">
      <Chart
        definition={definition}
        initialWidth={460}
        height={224}
        ariaLabel="시간에 따른 MuJoCo와 이상적 모델의 joint 각도 오차 차이(°)"
        ariaDescription="방향키로 시점을 살펴보고 Enter 키로 해당 시점으로 이동합니다."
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
          color: #173350;
          color-scheme: light;
          background: white;
          border-radius: 0.75rem;
        }
        .plot :global(svg:focus-visible) {
          outline: 3px solid #9f4e00;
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
          background: #c2410c;
          border: 2px solid white;
        }
      `}</style>
    </div>
  )
}
