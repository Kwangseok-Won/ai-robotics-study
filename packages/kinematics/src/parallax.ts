/** Symmetric sight lines, with a two-metre baseline or a two-AU orbit diameter. */
export function parallax(halfAngle: number, star: boolean) {
  // The sky control is in tenths of an arcsecond. One parsec = 648000/pi AU.
  const p = ((star ? halfAngle / 36000 : halfAngle) * Math.PI) / 180
  const depth = 1 / Math.tan(p)
  return { p, depth, parsecs: (depth * Math.PI) / 648000 }
}
