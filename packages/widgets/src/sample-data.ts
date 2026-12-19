// Row order is the physical experiment's sweep, independent of table sorting.
// The first two values are the plotted pair. Later values add context to the grid.
export type SampleColumn = { label: string; unit?: string; digits?: number }
export type SampleOptions = {
  title: string
  description: string
  columns: readonly SampleColumn[]
  chart?: "line" | "points" | "bars"
  labels?: readonly string[]
  details?: readonly string[]
  highlight?: "min" | "max" | "absolute"
  servo?: boolean
}
export type Selection = { step: number; onSeek: (step: number) => void }
export type Sample = {
  step: number
  x: number
  y: number
  values: number[]
  label?: string
}
export type SampleView = SampleOptions & Selection & { samples: Sample[] }

export function prepareSamples(rows: number[][], labels?: readonly string[]) {
  return rows.map((values, step): Sample => ({
    step,
    x: values[0]!,
    y: values[1]!,
    values,
    label: labels?.[step],
  }))
}

export function summarize(
  samples: Sample[],
  highlight: SampleOptions["highlight"]
) {
  const score = (y: number) =>
    highlight === "min" ? -y : highlight === "absolute" ? Math.abs(y) : y
  const peak = samples.reduce((a, b) => (score(b.y) > score(a.y) ? b : a))
  // Keep both endpoints even for short sweeps and non-integral quarters.
  const ids = new Set(
    [0, 1, 2, 3, 4].map((i) => Math.round((i * (samples.length - 1)) / 4))
  )
  ids.add(peak.step)
  const landmarks =
    samples.length <= 9 ? samples : samples.filter((s) => ids.has(s.step))
  return { peak, landmarks }
}

export function heading(column: SampleColumn) {
  return column.unit ? `${column.label} (${column.unit})` : column.label
}
export function formatValue(value: number, digits = 3) {
  const text = value.toFixed(digits)
  return text.startsWith("-") && Number(text) === 0 ? text.slice(1) : text
}
export function displayX(row: Sample, column: SampleColumn) {
  return row.label ?? formatValue(row.x, column.digits)
}
