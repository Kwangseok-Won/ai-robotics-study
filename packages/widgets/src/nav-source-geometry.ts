/** Five interior sites of Doyle & Snell's discrete Dirichlet example.
 * Sweep columns left to right, bottom up, consuming new values immediately. */
export function exitProbabilities(passes: number) {
  let a = 0,
    b = 0,
    c = 0,
    d = 0,
    e = 0
  for (let i = 0; i < passes; i++) {
    a = (3 + b) / 4
    b = (a + c + d) / 4
    c = (2 + b + e) / 4
    d = (b + e) / 4
    e = (2 + c + d) / 4
  }
  return [
    [null, null, 1, 1, null],
    [null, 1, c, e, 1],
    [1, a, b, d, 0],
    [null, 1, 0, 0, null],
  ]
}

/** An annulus with a radial deformation that fixes both critical points.
 * The angular derivative vanishes at 0 and pi, the radial one at r = 2. */
export function navHeight(r: number, theta: number) {
  const v = 2 * (1 - Math.cos(theta))
  return ((r - 2) ** 2 + v) / (1 + v)
}

export function warpRadius(r: number, theta: number, star: boolean) {
  return star ? r + 0.2 * (3 - r) * Math.sin(3 * theta) : r
}

/** Invert navHeight for each contour. Below the saddle the two branches
 * meet at their angular limits. Above it each branch closes on itself. */
export function contour(level: number, star: boolean) {
  const limit =
    level >= 0.8 ? Math.PI : Math.acos(1 - level / (2 * (1 - level)))
  const branch = (sign: number) =>
    Array.from({ length: 161 }, (_, i) => {
      const t = (limit * (i - 80)) / 80
      const r =
        level === 1
          ? 1
          : 2 +
            sign *
              Math.sqrt(
                Math.max(0, level - 2 * (1 - level) * (1 - Math.cos(t)))
              )
      const rho = warpRadius(r, t, star)
      return [
        (160 + 40 * rho * Math.cos(t)).toFixed(2),
        (126 - 40 * rho * Math.sin(t)).toFixed(2),
      ].join(",")
    })
  const inner = branch(-1),
    outer = branch(1)
  return level === 1
    ? [inner]
    : level < 0.8
      ? [[...outer, ...inner.reverse()]]
      : [inner, outer]
}

/** Gray cycle in a projected cube. Bits choose horizontal, vertical and
 * receding edges respectively. Keep every value adjacent to its successor. */
export const cube = Array.from({ length: 8 }, (_, i) => {
  const bits = i ^ (i >> 1)
  const offset = bits >> 2
  return {
    code: bits.toString(2).padStart(3, "0"),
    x: 57 + 126 * (bits & 1) + 75 * offset,
    y: 186 - 99 * ((bits >> 1) & 1) - 61 * offset,
  }
})

export function pursuitTriangle(x: number, y: number) {
  return { radius: (x * x + y * y) / (2 * y), distance: Math.hypot(x, y) }
}

export function costProjection() {
  const d = Math.hypot(1, 0.5)
  const scale = (1 - (d - 1) / 0.5) / d
  return { along: scale, normal: 0.5 * scale }
}

export const routesToC = {
  viaA: 3 + Math.hypot(3, 5),
  viaB: 4 + 1,
  toGoal: Math.hypot(10, 5),
}

export function sampleDepth(z: number) {
  const shift = (400 * 0.12) / z
  return { shift, right: 360 - shift, near: z < 40 * 0.12 }
}

/** Scalar marginal variances. A, C and B each have an independent reading
 * noise with variance v. C and B share the first leg with the robot. */
export function secondLook(v: number) {
  const innovationVariance = 4 * v
  return [
    { name: "로봇", before: 2 * v, cross: -2 * v },
    { name: "A", before: v, cross: v },
    { name: "C", before: 2 * v, cross: -v },
    { name: "B", before: 2 * v, cross: -v },
  ].map((row) => ({
    ...row,
    after: row.before - row.cross ** 2 / innovationVariance,
  }))
}

/** Front wheel at (L, 0), rear wheel at (0, 0) and centre at (0, R).
 * The tangent at the front wheel has direction (R, L). */
export function steeringAngle(length: number, radius: number) {
  return (Math.atan2(length, radius) * 180) / Math.PI
}
