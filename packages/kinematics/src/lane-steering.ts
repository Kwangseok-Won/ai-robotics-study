/**
 * A car that starts beside the centre of its lane and steers by hand: the sampled model
 * on slide 14-22 of Stanford EE392m, with the speed, the sampling time, the start and the
 * largest turning rate of slide 14-25. The car turns towards the centre for some
 * intervals. Then the wheel stays straight, or turns back for as many intervals.
 *
 * alpha is the heading in degrees relative to the lane and y the distance from its centre
 * in metres. For small angles y' = V alpha, so an interval moves the car sideways by the
 * mean of its first and last heading.
 */

/** 50 miles per hour in metres per second. */
export const LANE_SPEED = 50 * 0.44704
/** Seconds per interval. */
export const LANE_TICK = 0.2
export const LANE_START = 1
/** Four seconds, the horizon of the lecture's controller. */
export const LANE_TICKS = 20
/** Longest turn that still leaves time to turn back within the picture. */
export const LONGEST_TURN = LANE_TICKS / 2

/** Turning rate of the heading, in degrees per second. */
const RATE = 1
const RADIAN = Math.PI / 180

/** Sideways speed in m/s at a heading in degrees. */
export const sidewaysSpeed = (heading: number) => LANE_SPEED * heading * RADIAN

export function steerToLane(turn: number, back: boolean) {
  const rates: number[] = []
  const headings = [0]
  const offsets = [LANE_START]
  for (let k = 0; k < LANE_TICKS; k++) {
    const rate = k < turn ? -RATE : back && k < 2 * turn ? RATE : 0
    rates.push(rate)
    // Counting whole intervals keeps the heading at exactly 0 after turning back.
    const turned = back
      ? Math.max(0, Math.min(k + 1, 2 * turn - k - 1))
      : Math.min(k + 1, turn)
    const heading = turned === 0 ? 0 : -RATE * turned * LANE_TICK
    const mean = (headings[k]! + heading) / 2
    headings.push(heading)
    offsets.push(offsets[k]! + sidewaysSpeed(mean) * LANE_TICK)
  }
  return { rates, headings, offsets }
}
