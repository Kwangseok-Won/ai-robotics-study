/** Two unit sensor axes at opposite angles to east. The instrument
 * adds equal and opposite biases, in metres, to the projections of (2,1).
 * At the singular endpoints choose the minimum-norm least squares solution. */
export function observeAxes(degrees: number, bias = 0.1) {
  const a = (degrees * Math.PI) / 180
  return recoverPoint(degrees === 90 ? 0 : Math.cos(a), Math.sin(a), bias)
}

export function recoverPoint(c: number, s: number, bias: number) {
  const first = 2 * c + s + bias
  const second = 2 * c - s - bias
  const x = c === 0 ? 0 : (first + second) / (2 * c)
  const y = s === 0 ? 0 : (first - second) / (2 * s)
  return {
    c,
    s,
    first,
    second,
    x,
    y,
    det: -2 * c * s,
    east: 2 * c * c,
    north: 2 * s * s,
  }
}
