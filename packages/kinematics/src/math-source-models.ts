export const probabilityCurves = {
  gaussian: (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI),
  sigmoid: (x: number) => 1 / (1 + Math.exp(-x)),
}

export const pixels = "abcdefghijkl"
export const kernel = "wxyz"
export function correlation(index: number) {
  const start = (index % 3) + 4 * Math.floor(index / 3)
  const cells = [start, start + 1, start + 4, start + 5]
  return {
    cells,
    sum: cells.map((i, j) => pixels.charAt(i) + kernel.charAt(j)).join(" + "),
  }
}

export function gravityTorque(degrees: number) {
  const angle = (degrees * Math.PI) / 180
  const x = 0.5 * Math.cos(angle)
  return { x, y: 0.5 * Math.sin(angle), torque: 3 * 9.8 * x }
}

export function landmarkSigma(n: number) {
  // P_A = .25, P_robot = .5. The sample mean of n observations has noise variance .25/n.
  return Math.sqrt(n === 0 ? 0.25 : 0.25 - 0.25 ** 2 / (0.75 + 0.25 / n))
}
