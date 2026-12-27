// One metre to the right of the initial position. Positive forces point right.
export const controlPeriod = 0.25
export const targetPosition = 1

// A low-level velocity servo tracks the requested speed instantly.
export function velocityResponse(gain: number, period = controlPeriod) {
  let x = 0
  const samples = Array.from({ length: 9 }, (_, k) => {
    const error = targetPosition - x
    const speed = gain * error
    const next = x + period * speed
    const sample = { time: k * period, x, error, speed, next }
    x = next
    return sample
  })
  return { factor: 1 - period * gain, samples }
}

export type Controller = "P" | "PD" | "PID"
export type ForceLimit = "none" | "clip" | "conditional"

// The integral at k covers the preceding k intervals. The velocity sensor
// gives the exact derivative of position, and the reference is fixed.
export function forceCommand(
  controller: Controller,
  x: number,
  speed: number,
  integral: number,
  limit: ForceLimit = "none"
) {
  const error = targetPosition - x
  const p = 4 * error
  const i = controller === "PID" ? 2 * integral : 0
  const d = controller === "P" ? 0 : -3 * speed
  const request = p + i + d
  const force =
    limit === "none" ? request : Math.max(-1.5, Math.min(1.5, request))
  // Allow an update that drives a saturated request back toward the limit.
  const hold = limit === "conditional" && (request - force) * error > 0
  const nextIntegral = hold ? integral : integral + controlPeriod * error
  return { error, p, i, d, request, force, hold, nextIntegral }
}

// A 1 kg cart, without friction, under a constant leftward load.
// Each command is held for a whole sampling period.
export function cartResponse(
  controller: Controller,
  load: number,
  limit: ForceLimit = "none"
) {
  const h = controlPeriod
  let x = 0
  let speed = 0
  let integral = 0
  return Array.from({ length: 41 }, (_, k) => {
    const command = forceCommand(controller, x, speed, integral, limit)
    const netForce = command.force - load
    const acceleration = netForce / 1 // m = 1 kg
    const sample = {
      time: k * h,
      x,
      speed,
      integral,
      ...command,
      netForce,
      acceleration,
    }
    x += h * speed + (h * h * acceleration) / 2
    speed += h * acceleration
    integral = command.nextIntegral
    return sample
  })
}
