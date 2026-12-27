// Instantaneous motion in the rail basis (radial, positive tangential).
// The rail turns around a fixed vertical axis. Units are m, s and rad.
export function railMotion(
  speed: number,
  rate = 1,
  radius = 2,
  angularAcceleration = 0,
  radialAcceleration = 0
) {
  const coriolis = 2 * rate * speed
  const centripetal = -radius * rate * rate
  return {
    radialSpeed: speed,
    transverseSpeed: radius * rate,
    centripetal,
    coriolis,
    radial: radialAcceleration + centripetal,
    transverse: radius * angularAcceleration + coriolis,
  }
}
