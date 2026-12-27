/** Strang, Introduction to Linear Algebra, 6e, preface v–vii.
 * a1=(2,3,1), a2=(1,4,2), a3=a1+a2. Changing t redistributes
 * the commands along ker [a1 a2 a3], with c and d held fixed.
 */
export function planeMotion(c: number, d: number, t: number) {
  const u = c - t
  const v = d - t
  const x = 2 * u + v + 3 * t
  const y = 3 * u + 4 * v + 7 * t
  const z = u + 2 * v + 3 * t
  return {
    command: [u, v, t] as const,
    point: [x, y, z] as const,
    residual: 2 * x - 3 * y + 5 * z,
  }
}

/** With only two buttons, replace the second by s·a1 + (1-s)·a2.
 * The original a1 and a2 are independent, so the second column contributes
 * a new direction exactly when it retains a nonzero a2 component.
 */
export function buttonPlane(s: number) {
  const coordinates = (c: number, d: number) =>
    [c + s * d, s === 1 ? 0 : (1 - s) * d] as const
  return {
    coordinates,
    second: planeMotion(s, 1 - s, 0).point,
    rank: s === 1 ? 1 : 2,
  }
}
