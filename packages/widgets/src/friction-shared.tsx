"use client"

/**
 * Shared pieces of the friction widgets of Lesson 7 (Modern Robotics Section 12.2):
 * the root figure with its colours, number formats, controls, readouts and SVG
 * geometry helpers. The friction math lives in @workspace/kinematics (friction.ts),
 * where it is tested against Octave; these helpers only draw and format.
 */

import { Fragment, type ReactNode } from "react"

import type { Vec2 } from "@workspace/kinematics"

import { svgLine, svgPoints } from "./svg-number"

/** Radians per degree. */
export const DEG = Math.PI / 180

/* ----------------------------- Number display ----------------------------- */

/** Fixed digits without "-0"; "∞" and "-∞" for infinities, "NaN" for NaN. */
export function fmt(value: number, digits = 2): string {
  if (Number.isNaN(value)) return "NaN"
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "-∞"
  const v = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value
  return v.toFixed(digits)
}

/**
 * The decimals, at least `digits` and at most `most`, that write a and b as two
 * different numbers, so that a value just past a threshold never reads the same as
 * the threshold. Two equal numbers get `most`.
 */
export function decimalsApart(
  a: number,
  b: number,
  digits: number,
  most: number
): number {
  let d = digits
  while (d < most && fmt(a, d) === fmt(b, d)) d++
  return d
}

/** An angle given in radians, written in degrees: "26.6°". */
export function fmtDeg(radians: number, digits = 1): string {
  return `${fmt(radians / DEG, digits)}°`
}

/** A force in newtons: "5.00 N". */
export function fmtN(value: number, digits = 2): string {
  return `${fmt(value, digits)} N`
}

/* ------------------------------ SVG geometry ------------------------------ */

/** Model coordinates (y up) to SVG coordinates (y down). */
export const toSvg = (p: Vec2): Vec2 => [p[0], -p[1]]

export interface ArrowGeometry {
  /** x1, y1, x2, y2 of the shaft, from the tail to the base of the head. */
  line: { x1: number; y1: number; x2: number; y2: number }
  /** points attribute of the head, a triangle with its tip at `to`. */
  head: string
}

/**
 * An arrow from `from` to `to` in the coordinates of the SVG it is drawn in. The head
 * is `size` long, or 60 % of a shorter arrow, and 0.9 times as wide as it is long.
 * null when the arrow has no length. Every number goes through svgNum.
 */
export function arrow(
  from: Vec2,
  to: Vec2,
  size: number
): ArrowGeometry | null {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const length = Math.hypot(dx, dy)
  if (!(length > 1e-9)) return null
  const ux = dx / length
  const uy = dy / length
  const h = Math.min(size, 0.6 * length)
  const base: Vec2 = [to[0] - ux * h, to[1] - uy * h]
  const w = 0.45 * h
  return {
    line: svgLine(from, base),
    head: svgPoints([
      to,
      [base[0] - uy * w, base[1] + ux * w],
      [base[0] + uy * w, base[1] - ux * w],
    ]),
  }
}

/**
 * The side view of a friction cone cut at the normal force `height` (Figure
 * 12.18(b)): the apex and the two points height (n - mu t) and height (n + mu t),
 * where n is the unit vector at the angle `axis` and t is n turned a quarter
 * counterclockwise. Model coordinates (y up), angles in radians.
 */
export function coneTriangle(
  apex: Vec2,
  axis: number,
  mu: number,
  height: number
): [Vec2, Vec2, Vec2] {
  const n: Vec2 = [Math.cos(axis), Math.sin(axis)]
  const t: Vec2 = [-n[1], n[0]]
  return [
    apex,
    [
      apex[0] + height * (n[0] - mu * t[0]),
      apex[1] + height * (n[1] - mu * t[1]),
    ],
    [
      apex[0] + height * (n[0] + mu * t[0]),
      apex[1] + height * (n[1] + mu * t[1]),
    ],
  ]
}

/**
 * A planar friction cone drawn as a circular sector: the apex, then `segments` + 1
 * points on the arc of radius `length` from axis - alpha to axis + alpha. Model
 * coordinates (y up), angles in radians.
 */
export function wedge(
  apex: Vec2,
  axis: number,
  alpha: number,
  length: number,
  segments = 24
): Vec2[] {
  const points: Vec2[] = [apex]
  for (let i = 0; i <= segments; i++) {
    const a = axis - alpha + (2 * alpha * i) / segments
    points.push([
      apex[0] + length * Math.cos(a),
      apex[1] + length * Math.sin(a),
    ])
  }
  return points
}

/** Safe element id for patterns and clip paths (React ids hold ":" and "«"). */
export function svgId(reactId: string, suffix: string): string {
  return `fr${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}-${suffix}`
}

/** Pointer position in the SVG's own coordinates, or null before layout. */
export function svgPointer(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number
): Vec2 | null {
  const ctm = svg.getScreenCTM()
  if (!ctm) return null
  const q = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse())
  return [q.x, q.y]
}

/* ------------------------------- Root figure ------------------------------- */

/**
 * Root of every friction widget. Colours are custom properties: the light values
 * first, the dark values for both sites' dark themes (Next.js class="dark",
 * Docusaurus data-theme="dark") after them. Text and guide lines mix currentColor.
 * Descendants use them as var(--fr-...) in their own style blocks.
 */
export function FrictionFigure({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <figure className="fr-root" aria-label={label}>
      {children}
      <style jsx>{`
        .fr-root {
          --fr-border: color-mix(in srgb, currentColor 18%, transparent);
          --fr-muted: color-mix(in srgb, currentColor 74%, transparent);
          --fr-faint: color-mix(in srgb, currentColor 30%, transparent);
          --fr-surface: color-mix(in srgb, currentColor 4%, transparent);
          --fr-body: color-mix(in srgb, currentColor 10%, transparent);
          --fr-gap: #ffffff;
          --fr-accent: #2563eb;
          --fr-cone: #0d9488;
          --fr-inscribed: #2563eb;
          --fr-circumscribed: #b45309;
          --fr-force: #be185d;
          --fr-normal: #0369a1;
          --fr-tangent: #ea580c;
          --fr-weight: #475569;
          --fr-contact1: #2563eb;
          --fr-contact2: #c026d3;
          --fr-stick: #15803d;
          --fr-slip: #dc2626;
          --fr-heat-0: #f7fcf0;
          --fr-heat-1: #bae4bc;
          --fr-heat-2: #7bccc4;
          --fr-heat-3: #2b8cbe;
          --fr-heat-4: #084081;
          container-type: inline-size;
          margin: 1.5rem 0;
          padding: 1rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.75rem;
          background: var(--fr-surface);
          font-size: 0.9rem;
          word-break: keep-all;
          overflow-wrap: anywhere;
        }
        :global(.dark) .fr-root,
        :global([data-theme="dark"]) .fr-root {
          --fr-gap: #18181b;
          --fr-accent: #60a5fa;
          --fr-cone: #2dd4bf;
          --fr-inscribed: #60a5fa;
          --fr-circumscribed: #fbbf24;
          --fr-force: #f472b6;
          --fr-normal: #38bdf8;
          --fr-tangent: #fb923c;
          --fr-weight: #94a3b8;
          --fr-contact1: #60a5fa;
          --fr-contact2: #e879f9;
          --fr-stick: #4ade80;
          --fr-slip: #f87171;
          --fr-heat-0: #0b1f33;
          --fr-heat-1: #0c4a6e;
          --fr-heat-2: #0e7490;
          --fr-heat-3: #22d3ee;
          --fr-heat-4: #a5f3fc;
        }
      `}</style>
    </figure>
  )
}

/* -------------------------------- Controls -------------------------------- */

/** A native range input with its label and the value as text. */
export function RangeField({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  disabled = false,
  onChange,
}: {
  id: string
  label: ReactNode
  value: number
  min: number
  max: number
  step: number
  display: ReactNode
  disabled?: boolean
  onChange: (value: number) => void
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => {
          const v = Number(e.target.value)
          if (Number.isFinite(v)) onChange(Math.max(min, Math.min(max, v)))
        }}
      />
      <output htmlFor={id}>{display}</output>
      <style jsx>{`
        .field {
          display: grid;
          grid-template-columns: minmax(6.5rem, auto) minmax(0, 1fr) 4.75rem;
          gap: 0.5rem;
          align-items: center;
          margin: 0.35rem 0;
        }
        input {
          width: 100%;
          margin: 0;
          accent-color: var(--fr-accent);
        }
        output {
          text-align: right;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        @container (max-width: 360px) {
          .field {
            grid-template-columns: minmax(0, 1fr) 4.75rem;
          }
          label {
            grid-column: 1 / -1;
          }
        }
      `}</style>
    </div>
  )
}

/**
 * A row of buttons, such as presets. The button whose value equals `value` is shown
 * pressed (aria-pressed); `value` may be null when no button matches the state.
 */
export function Choices<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T | null
  options: readonly { value: T; label: ReactNode }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="choices" role="group" aria-label={label}>
      <span className="choices-label">{label}</span>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="choice"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
      <style jsx>{`
        .choices {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 0.5rem;
          margin: 0.45rem 0;
        }
        .choices-label {
          min-width: 3rem;
        }
        .choice {
          padding: 0.2rem 0.5rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
          cursor: pointer;
        }
        .choice[aria-pressed="true"] {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}

/** Radio buttons for one choice among a few, such as the scene of a widget. */
export function RadioChoices<T extends string>({
  name,
  label,
  value,
  options,
  onChange,
}: {
  /** Name shared by the inputs: pass a useId() based string. */
  name: string
  label: string
  value: T
  options: readonly { value: T; label: ReactNode }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="radios" role="radiogroup" aria-label={label}>
      <span className="radios-label">{label}</span>
      {options.map((o) => (
        <label key={o.value} className="radio">
          <input
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          {o.label}
        </label>
      ))}
      <style jsx>{`
        .radios {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 0.9rem;
          margin: 0.45rem 0;
        }
        .radios-label {
          min-width: 3rem;
        }
        .radio {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }
        .radio input {
          accent-color: var(--fr-accent);
        }
      `}</style>
    </div>
  )
}

/** The playback controls of mj-shared.tsx in the look of these widgets. */
export function Playback({ children }: { children: ReactNode }) {
  return (
    <div className="playback">
      {children}
      <style jsx>{`
        .playback {
          max-width: 27rem;
          margin: 0.5rem auto 0;
        }
        .playback :global(.mj-row) {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        .playback :global(.mj-row button) {
          flex: 1 1 auto;
          min-height: 2.5rem;
          padding: 0 0.5rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        .playback :global(.mj-row .mj-key) {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          font-weight: 600;
        }
        .playback :global(.mj-row button:disabled) {
          opacity: 0.55;
          cursor: default;
        }
        .playback :global(input) {
          width: 100%;
          margin: 0.6rem 0 0;
          accent-color: var(--fr-accent);
        }
      `}</style>
    </div>
  )
}

/* -------------------------------- Readouts -------------------------------- */

/** Colours of the custom properties, for legends and verdicts. */
export type Tone =
  | "cone"
  | "inscribed"
  | "circumscribed"
  | "force"
  | "normal"
  | "tangent"
  | "weight"
  | "contact1"
  | "contact2"
  | "stick"
  | "slip"
  | "accent"
  | "muted"

/**
 * The main result in words, with a coloured bar: "stick" for a state that holds
 * (sticking, force closure), "slip" for one that fails, "neutral" otherwise. The
 * words carry the meaning; the colour only repeats it.
 */
export function Verdict({
  tone,
  children,
}: {
  tone: "stick" | "slip" | "neutral"
  children: ReactNode
}) {
  return (
    <p className={`verdict ${tone}`}>
      {children}
      <style jsx>{`
        .verdict {
          margin: 0 0 0.5rem;
          padding: 0.35rem 0.6rem;
          border-left: 4px solid var(--fr-faint);
          border-radius: 0.25rem;
          background: color-mix(in srgb, currentColor 5%, transparent);
          font-weight: 600;
        }
        .stick {
          border-left-color: var(--fr-stick);
          background: color-mix(in srgb, var(--fr-stick) 12%, transparent);
        }
        .slip {
          border-left-color: var(--fr-slip);
          background: color-mix(in srgb, var(--fr-slip) 12%, transparent);
        }
      `}</style>
    </p>
  )
}

/** Terms and values as a two-column list that stacks on narrow screens. */
export function Facts({
  items,
}: {
  items: readonly { term: ReactNode; value: ReactNode }[]
}) {
  return (
    <dl className="facts">
      {items.map((item, i) => (
        <Fragment key={i}>
          <dt>{item.term}</dt>
          <dd>{item.value}</dd>
        </Fragment>
      ))}
      <style jsx>{`
        .facts {
          display: grid;
          grid-template-columns: minmax(0, auto) minmax(0, 1fr);
          gap: 0.3rem 0.75rem;
          margin: 0;
          font-variant-numeric: tabular-nums;
        }
        dt {
          color: var(--fr-muted);
        }
        dd {
          margin: 0;
        }
        @container (max-width: 420px) {
          .facts {
            grid-template-columns: minmax(0, 1fr);
            gap: 0.1rem;
          }
          dd {
            margin-bottom: 0.35rem;
          }
        }
      `}</style>
    </dl>
  )
}

/** Short terms and values, one pair per line at every width. */
export function Values({
  items,
}: {
  items: readonly (readonly [string, string])[]
}) {
  return (
    <dl>
      {items.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      <style jsx>{`
        dl {
          margin: 0;
          font-variant-numeric: tabular-nums;
        }
        div {
          display: flex;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.12rem 0;
        }
        dt {
          color: var(--fr-muted);
          font-weight: normal;
        }
        dd {
          margin: 0;
          font-weight: 600;
        }
      `}</style>
    </dl>
  )
}

/**
 * Legend of a drawing. `shape` draws the swatch as a filled square, a short thick
 * line or a dashed line in the colour of `tone`.
 */
export function Legend({
  items,
}: {
  items: readonly {
    tone: Tone
    label: ReactNode
    shape?: "fill" | "line" | "dash"
  }[]
}) {
  return (
    <div className="legend">
      {items.map((item, i) => (
        <span key={i} className="item">
          <span
            className={`swatch ${item.shape ?? "fill"}`}
            style={{ color: `var(--fr-${item.tone})` }}
          />
          {item.label}
        </span>
      ))}
      <style jsx>{`
        .legend {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem 0.75rem;
          margin-top: 0.4rem;
          font-size: 0.8rem;
        }
        .item {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }
        .swatch {
          display: inline-block;
          flex: none;
          width: 0.95rem;
        }
        .fill {
          height: 0.85rem;
          border-radius: 0.2rem;
          border: 1px solid currentColor;
          background: color-mix(in srgb, currentColor 35%, transparent);
        }
        .line {
          height: 0;
          border-top: 3px solid currentColor;
        }
        .dash {
          height: 0;
          border-top: 2px dashed currentColor;
        }
      `}</style>
    </div>
  )
}
