/** Model a 2 kg point mass on a horizontal track in SI units.
 * The opposing force is removed at the first stop. The time slider measures
 * a fraction of the stopping time, so changing speed keeps the same phase.
 */
export function brakingCart(velocity: number, brake: number, fraction: number) {
  if (
    !Number.isFinite(velocity) ||
    !(brake > 0) ||
    !Number.isFinite(brake) ||
    !(fraction >= 0 && fraction <= 1)
  ) {
    throw new RangeError(
      "Expected finite velocity, positive brake and a time fraction in [0, 1]"
    )
  }
  const mass = 2
  const force = -Math.sign(velocity) * brake
  const acceleration = force / mass
  const stopTime = (mass * Math.abs(velocity)) / brake
  const time = fraction * stopTime
  const currentVelocity = velocity * (1 - fraction)
  // The signed area of the velocity trapezoid, including the final triangle.
  const x = ((velocity + currentVelocity) * time) / 2 || 0
  const energy = (mass * currentVelocity ** 2) / 2
  return {
    time,
    x,
    v: currentVelocity || 0,
    force: time < stopTime ? force : 0,
    a: time < stopTime ? acceleration : 0,
    energy,
    work: force * x || 0,
    stopTime,
    distance: (Math.abs(velocity) * stopTime) / 2,
  }
}
