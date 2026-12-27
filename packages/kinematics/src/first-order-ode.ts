/** Newton cooling in °C and minutes, with ambient temperature 25 + ramp*t.
 * The room can keep getting warmer even when the measured slope is zero. */
export function sensorTemperature(t: number, initial: number, ramp: number) {
  const room = 25 + ramp * t
  const gap = (initial - 25 + ramp / 2) * Math.exp(-2 * t) - ramp / 2
  return { room, temperature: room + gap, slope: -2 * gap }
}
