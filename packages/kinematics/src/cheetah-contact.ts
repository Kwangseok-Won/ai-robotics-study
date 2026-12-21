// Vertical component only. The contact schedule and equal load sharing are given.
export type Support = 1 | 2 | 4
const mass = 43
const gravity = 9.8
const dt = 0.04
const weight = mass * gravity
export const footLimit = 666

function step(feet: Support, total: number, initial: number) {
  const perFoot = total / feet
  // Front left, front right, rear left, rear right.
  const forces = [
    perFoot,
    feet === 4 ? perFoot : 0,
    feet === 4 ? perFoot : 0,
    feet >= 2 ? perFoot : 0,
  ]
  return { total, forces, speed: initial + dt * (total / mass - gravity) }
}

export function contactPlan(feet: Support, flight: boolean, endWeight: number) {
  if (
    ![4, 2, 1].includes(feet) ||
    !Number.isInteger(endWeight) ||
    endWeight < 1 ||
    endWeight > 5
  )
    throw new RangeError(
      "Expected 1, 2 or 4 contacts and a terminal weight from 1 to 5"
    )

  // In flight v2 = v1 - g*dt. Minimize v1² + w*v2², then project
  // the first total onto the force interval for the supporting feet.
  const requested = flight ? weight * (1 + endWeight / (1 + endWeight)) : weight
  const first = step(
    feet,
    Math.min(footLimit * feet, Math.max(10 * feet, requested)),
    0
  )
  const second = step(feet, flight ? 0 : weight, first.speed)
  const cost =
    first.speed * first.speed + endWeight * second.speed * second.speed
  return { steps: [first, second] as const, requested, cost }
}
