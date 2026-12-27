// Parameters below are those in the cited examples, not general ODE solvers.
export function parabola(x: number, c: number) {
  return x * x + c
}

// The same particular curve c=1 belongs to TWO different families.
export function exponentialFamily(t: number, c: number, fixedSource: boolean) {
  const decaying = 2 * Math.exp(-2 * t)
  const growing = Math.exp(t)
  return fixedSource ? growing + c * decaying : c * growing + decaying
}

export function linearMode(t: number, rate: number, initial: number) {
  return initial * Math.exp(rate * t)
}

export function cartRk4(v: number, h: number) {
  const step = (speed: number) => h * (2 - speed)
  const k1 = step(v)
  const k2 = step(v + k1 / 2)
  const k3 = step(v + k2 / 2)
  const k4 = step(v + k3)
  return { k1, k2, k3, k4, v: v + (k1 + 2 * k2 + 2 * k3 + k4) / 6 }
}

// Nagy section 7.1. c is half the initial slope. Test exact symbolic endpoint
// cases rather than dividing by the nonzero floating-point sin(pi).
export function boundaryCurve(x: number, c: number) {
  return Math.cos(2 * x) + c * Math.sin(2 * x)
}
export const endpoints = {
  short: { x: Math.PI / 4, label: "π/4", target: -1, count: "하나" },
  long: { x: Math.PI / 2, label: "π/2", target: -1, count: "무한히 많음" },
  incompatible: { x: Math.PI / 2, label: "π/2", target: 1, count: "없음" },
} as const
export type Endpoint = keyof typeof endpoints
export function boundaryCheck(mode: Endpoint, c: number) {
  const { target, count } = endpoints[mode]
  const actual = mode === "short" ? c : -1
  return { actual, count, match: actual === target }
}

// u_t = u_xx on [0, π] with u(0,x)=sin x and zero Dirichlet data.
export function rodHeat(t: number, x: number) {
  return Math.exp(-t) * Math.sin(x)
}
