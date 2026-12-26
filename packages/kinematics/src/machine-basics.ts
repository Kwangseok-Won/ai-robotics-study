/** Continuous lifting at constant motor speed. All quantities use SI units. */
export const LIFT = {
  motorSpeed: 12,
  motorTorqueLimit: 0.3,
  distance: 1.2,
  deadline: 12,
  motorTeeth: 20,
} as const

export const gearRatios = [2, 4, 6] as const

/** Magnitudes for one external gear pair and a single layer of rope. */
export function checkLift(
  ratio: number,
  massKg = 2,
  radiusM = 0.04,
  efficiency = 0.8
) {
  const { motorSpeed, motorTorqueLimit, distance, deadline } = LIFT
  const tension = massKg * 9.81
  const drumTorque = tension * radiusM
  const torqueLimit = efficiency * ratio * motorTorqueLimit
  const drumSpeed = motorSpeed / ratio
  const ropeSpeed = drumSpeed * radiusM
  const motorTorque = drumTorque / (efficiency * ratio)
  const motorPower = motorSpeed * motorTorque
  const outputPower = ropeSpeed * tension
  const enoughTorque = drumTorque <= torqueLimit
  const enoughSpeed = ropeSpeed >= distance / deadline
  return {
    tension,
    drumTorque,
    torqueLimit,
    drumSpeed,
    ropeSpeed,
    motorTorque,
    motorPower,
    outputPower,
    loss: motorPower * (1 - efficiency),
    enoughTorque,
    enoughSpeed,
    meets: enoughTorque && enoughSpeed,
    // An unattainable target speed gives no reliable arrival time.
    duration: enoughTorque ? distance / ropeSpeed : null,
  }
}

/** Inspect the geometry independently of the available motor torque. */
export function turnInput(degrees: number, ratio: number, radiusCm: number) {
  const drumDegrees = degrees / ratio
  return { drumDegrees, woundCm: ((drumDegrees * Math.PI) / 180) * radiusCm }
}
