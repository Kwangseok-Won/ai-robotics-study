export type DhPoint = [number, number, number]

// Modern Robotics Appendix C, modified DH row. a = 2 cm and M is 1 cm along the new x axis.
export function dhRow(alpha: number, d: number, phi: number) {
  const rad = Math.PI / 180
  const c = Math.cos(alpha * rad),
    s = Math.sin(alpha * rad)
  const cp = Math.cos(phi * rad),
    sp = Math.sin(phi * rad)
  const origin: DhPoint = [2, -d * s, d * c]
  const marker: DhPoint = [2 + cp, origin[1] + c * sp, origin[2] + s * sp]
  return { origin, marker }
}
