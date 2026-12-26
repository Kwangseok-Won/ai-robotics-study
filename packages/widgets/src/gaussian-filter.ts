// Rows run from the bottom of the camera frame up. Brightness is linear.
export type Frame = readonly (readonly number[])[]
export type Phase = 0 | 1

// A striped panel beside a right-facing arrow and an isolated bright dot.
export const cameraFrame: Frame = Array.from({ length: 16 }, (_, y) =>
  Array.from({ length: 32 }, (_, x) => {
    if (x < 16) return x % 2 === 0 ? 1 : 0
    const shaft = x >= 19 && x < 24 && Math.abs(y - 6) <= 1
    const head = x >= 24 && x <= 28 - Math.abs(y - 6)
    return shaft || head || (x === 24 && y === 13) ? 1 : 0
  })
)

export const binomialSigma = 1 / Math.sqrt(2 * Math.LN2)
export const blurWidths = Array.from({ length: 11 }, (_, i) =>
  i === 7 ? binomialSigma : (10 + i) / 20
)

export function kernel(sigma: number) {
  const neighbor =
    sigma === binomialSigma ? 0.5 : Math.exp(-1 / (2 * sigma ** 2))
  const sum = 1 + 2 * neighbor
  return [neighbor / sum, 1 / sum, neighbor / sum] as const
}

// Reflect the missing neighbor across the border pixel. Two passes are
// equivalent to the outer product of the two one-dimensional kernels.
export function blur(frame: Frame, weights: ReturnType<typeof kernel>) {
  const mix = (row: readonly number[], i: number) =>
    weights[0] * (row[i - 1] ?? row[1]!) +
    weights[1] * row[i]! +
    weights[2] * (row[i + 1] ?? row[i - 1]!)
  const rows = frame.map((row) => row.map((_, i) => mix(row, i)))
  const columns = rows[0]!.map((_, x) => rows.map((row) => row[x]!))
  return rows.map((row, y) => row.map((_, x) => mix(columns[x]!, y)))
}

export function halve(frame: Frame, phase: Phase) {
  return frame
    .filter((_, y) => y % 2 === 0)
    .map((row) => row.filter((_, x) => x % 2 === phase))
}

export function blurSamples() {
  return blurWidths.map((sigma) => {
    const [side, center] = kernel(sigma)
    return [sigma, Math.abs(center - 2 * side), center, 2 * side, center ** 2]
  })
}
