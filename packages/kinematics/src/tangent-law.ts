const rad = Math.PI / 180

/** A and B face sides a and b. All angles, including the signed half-difference, are in degrees. */
export function tangentLaw(a: number, b: number, C: number) {
  if (
    ![a, b, C].every(Number.isFinite) ||
    a <= 0 ||
    b <= 0 ||
    C <= 0 ||
    C >= 180
  ) {
    throw new RangeError(
      "Expected two positive sides and an included angle in (0, 180) degrees."
    )
  }
  const M = (180 - C) / 2
  const ratio = (a - b) / (a + b)
  const tanD = ratio * Math.tan(M * rad)
  const D = Math.atan(tanD) / rad
  const A = M + D
  const B = M - D
  // The components of AB along and across the bisector of C give c
  // independently of A and B, including when a = b.
  const half = (C * rad) / 2
  const c = Math.hypot((a - b) * Math.cos(half), (a + b) * Math.sin(half))
  return { a, b, c, A, B, C, M, D, ratio, tanD }
}
