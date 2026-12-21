import { limitedPlan } from "./lqr-mpc"

export type MovePair = [number, number]
export const qpLimits = [1, 1.5, 2, 2.5, 3] as const

// The constant 64 is dropped by the QP solver but belongs in every cost comparison.
export function jointCost(a: number, b: number) {
  return 16 + 2 * a * a + (4 + a) ** 2 + 2 * b * b + 2 * (4 + a + b) ** 2
}

export function jointSolution(limit: number, hard: boolean): MovePair | null {
  const plan = limitedPlan(4, limit, hard)
  return plan ? [plan.first, plan.second] : null
}

// Stellato et al., Algorithm 1, specialized to two inputs. No scaling or
// polishing. alpha = sigma = 1, rho = 4. A is I with optional last row [1 1].
// Keep infeasible iterates for inspection, never treat them as control signals.
export function jointIterations(limit: number, hard: boolean) {
  if (!Number.isFinite(limit) || limit < 0) {
    throw new RangeError("Expected a finite nonnegative move limit.")
  }
  const rho = 4
  // P + sigma I + rho A' A. Only the last row of A couples both commands.
  const extra = hard ? rho : 0
  const aa = 15 + extra,
    ab = 4 + extra,
    bb = 13 + extra
  const det = aa * bb - ab * ab
  const apply = ([a, b]: MovePair) => (hard ? [a, b, a + b] : [a, b])
  const trans = (v: number[], i: 0 | 1) => v[i]! + (v[2] ?? 0)
  let x: MovePair = [0, 0]
  let z = apply(x)
  let y = apply(x)
  function snapshot(step: number) {
    const [a, b] = x
    const primal = Math.max(...apply(x).map((v, i) => Math.abs(v - z[i]!)))
    const dual = Math.max(
      Math.abs(10 * a + 4 * b + 24 + trans(y, 0)),
      Math.abs(4 * a + 8 * b + 16 + trans(y, 1))
    )
    return { step, x, z, y, primal, dual }
  }
  const trace = [snapshot(0)]
  for (let k = 1; k <= 40; k++) {
    const v = z.map((zi, i) => rho * zi - y[i]!)
    const r0 = x[0] - 24 + trans(v, 0),
      r1 = x[1] - 16 + trans(v, 1)
    x = [(bb * r0 - ab * r1) / det, (aa * r1 - ab * r0) / det]
    const ax = apply(x)
    z = ax.map((w, i) =>
      i === 2 ? -4 : Math.max(-limit, Math.min(limit, w + y[i]! / rho))
    )
    y = ax.map((w, i) => y[i]! + rho * (w - z[i]!))
    trace.push(snapshot(k))
  }
  return trace
}
