"use client"
import { useId, type ReactNode } from "react"
import { arrow, RadioChoices } from "./friction-shared"
import { svgLine, svgNum } from "./svg-number"

export const blue = "var(--fr-accent)",
  red = "var(--fr-force)",
  green = "var(--fr-stick)",
  muted = "var(--fr-muted)",
  faint = "var(--fr-faint)",
  paper = "var(--fr-gap)",
  ink = "currentColor"
export type Point = [number, number]

export function Segment({
  a,
  b,
  color = muted,
  dashed = false,
  tip = false,
  width = 2,
}: {
  a: Point
  b: Point
  color?: string
  dashed?: boolean
  tip?: boolean
  width?: number
}) {
  const shape = tip ? arrow(a, b, 9) : null
  const line = shape?.line ?? svgLine(a, b)
  return (
    <>
      <line
        {...line}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? "5 4" : undefined}
      />
      {shape && <polygon fill={color} points={shape.head} />}
    </>
  )
}

export function Tag({
  x,
  y,
  w = 0,
  color = ink,
  children,
}: {
  x: number
  y: number
  w?: number
  color?: string
  children: ReactNode
}) {
  return (
    <g>
      {w > 0 && (
        <rect
          x={svgNum(x - w / 2)}
          y={svgNum(y - 15)}
          width={w}
          height="30"
          rx="7"
          fill={paper}
          stroke={color}
          strokeWidth="1.5"
        />
      )}
      <text x={svgNum(x)} y={svgNum(y)} dy="0.34em" fill={color}>
        {children}
      </text>
    </g>
  )
}

export function Picture({
  height,
  desc,
  children,
}: {
  height: number
  desc: string
  children: ReactNode
}) {
  return (
    <svg
      role="img"
      aria-label={desc}
      viewBox={`0 0 320 ${height}`}
      textAnchor="middle"
      fontSize="15"
      fill={ink}
      style={{
        display: "block",
        margin: "0 auto",
        width: "100%",
        maxWidth: "480px",
      }}
    >
      <title>{desc}</title>
      {children}
    </svg>
  )
}

export function Switch({
  options,
  value,
  set,
}: {
  options: string[]
  value: number
  set: (index: number) => void
}) {
  return (
    <RadioChoices
      name={useId()}
      label="비교"
      options={options.map((label, i) => ({ value: String(i), label }))}
      value={String(value)}
      onChange={(v) => set(Number(v))}
    />
  )
}
