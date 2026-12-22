import { describe, expect, it } from "vitest"

import {
  STEER_DELAY,
  STEER_LAG,
  TICK,
  WHEELBASE,
  aimAt,
  curvatureAt,
  nearestIndex,
  pathError,
  pathThrough,
  stepCar,
  type CarState,
} from "@workspace/kinematics/pure-pursuit"

import {
  last,
  lesson,
  mpc,
  planAt,
  poseAt,
  purePursuit,
  tick,
} from "../src/autoware-drive-data"

const degrees = (radians: number) => (radians * 180) / Math.PI
/** Angles to the right and distances to the inside of the right-hand corner. */
const right = (values: number[]) => values.map((value) => -degrees(value))
const inside = (values: number[]) => values.map((value) => -value)
const at = (seconds: number) => Math.round(seconds / tick)
const mean = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length
/** The largest value and the second at which it occurs. */
const peak = (values: number[]) => {
  const value = Math.max(...values)
  return { value, seconds: values.indexOf(value) * tick }
}

const steer = {
  mpc: right(mpc.command),
  pursuit: right(purePursuit.command),
  lesson: right(lesson.map(({ command }) => command)),
}
const offset = { mpc: inside(mpc.offset), pursuit: inside(purePursuit.offset) }
const gaps = steer.lesson.map((value, i) => Math.abs(value - steer.pursuit[i]!))

it("holds ten seconds of both drives", () => {
  expect(last * tick).toBeCloseTo(10, 10)
  for (const values of [...Object.values(mpc), ...Object.values(purePursuit)])
    expect(values).toHaveLength(last + 1)
  for (let step = 0; step <= last; step++) {
    // The plan reaches farther than the car looks.
    const [x, y] = planAt(step).at(-1)!
    const pose = poseAt(step)
    expect(Math.hypot(x - pose.x, y - pose.y)).toBeGreaterThan(
      lesson[step]!.lookahead
    )
  }
})

describe("the formulas of the lesson", () => {
  it("give the angles that Autoware commanded", () => {
    expect(mean(gaps)).toBeLessThan(0.1)
    expect(Math.max(...gaps)).toBeLessThan(1)
  })

  it("drive the lesson's car along the recorded track", () => {
    const { wheel, speed, command } = purePursuit
    let car: CarState = { ...poseAt(0), steer: wheel[0]! }
    const waiting = Array<number>(Math.round(STEER_DELAY / TICK)).fill(
      command[0]!
    )
    const parts = Math.round(tick / TICK)
    for (let step = 0; step < last; step++) {
      const path = pathThrough(planAt(step))
      for (let part = 0; part < parts; part++) {
        const v =
          speed[step]! + ((speed[step + 1]! - speed[step]!) * part) / parts
        waiting.push(aimAt(path, car, v, "rule")!.command)
        car = stepCar(car, waiting.shift()!, v, STEER_LAG)
      }
      // To the side only: the samples are up to 0.03 s early or late.
      const { x, y, phi } = poseAt(step + 1)
      const aside = Math.cos(phi) * (car.y - y) - Math.sin(phi) * (car.x - x)
      expect(Math.abs(aside)).toBeLessThan(0.02)
    }
  })
})

describe("numbers quoted in the Autoware lesson", () => {
  it("slows down before a corner with a radius of about 10 m", () => {
    const speeds = purePursuit.speed.map((speed) => speed * 3.6)
    expect(speeds[0]!.toFixed(0)).toBe("15")
    expect(speeds[at(3)]!.toFixed(0)).toBe("11")
    // Both drives follow the same speeds, so their angles can be compared.
    speeds.forEach((speed, i) =>
      expect(Math.abs(speed - mpc.speed[i]! * 3.6)).toBeLessThan(0.6)
    )
    for (let step = at(4); step <= at(7); step++) {
      const path = pathThrough(planAt(step))
      const radius = -1 / curvatureAt(path, nearestIndex(path, poseAt(step)))
      expect(radius).toBeGreaterThan(9.5)
      expect(radius).toBeLessThan(11)
    }
    expect(degrees(Math.atan(WHEELBASE / 10)).toFixed(1)).toBe("15.6")
  })

  it("turns the wheels earlier with MPC", () => {
    expect(lesson[0]!.lookahead.toFixed(1)).toBe("10.0")
    expect(lesson[at(2.4)]!.lookahead.toFixed(2)).toBe("4.35")
    expect(steer.mpc[at(2.4)]!.toFixed(1)).toBe("8.2")
    expect(steer.pursuit[at(2.4)]!.toFixed(1)).toBe("1.9")
    expect(offset.pursuit[at(2.4)]).toBeGreaterThan(0.2)
  })

  it("cuts the corner with pure pursuit and then turns harder", () => {
    expect(offset.pursuit[at(3)]!.toFixed(2)).toBe("0.25")
    expect(offset.mpc[at(3)]!.toFixed(2)).toBe("0.07")
    expect(peak(offset.pursuit).value.toFixed(2)).toBe("0.26")
    expect(peak(steer.pursuit).value.toFixed(1)).toBe("19.3")
    expect(peak(steer.pursuit).seconds).toBeCloseTo(4.1, 10)
    expect(offset.pursuit[at(5.4)]!.toFixed(2)).toBe("-0.15")
    expect(Math.min(...offset.pursuit)).toBe(offset.pursuit[at(5.4)])
    expect(peak(steer.mpc).value.toFixed(1)).toBe("16.0")
  })

  it("comes within 0.06 degrees of Autoware on average", () => {
    expect(mean(gaps).toFixed(2)).toBe("0.06")
  })

  it("leaves both cars beside a plan that has moved", () => {
    const now = at(9)
    for (const values of Object.values(offset)) {
      expect(values[now]).toBeGreaterThan(-0.1)
      expect(values[now]).toBeLessThan(-0.07)
    }
    const before = pathThrough(planAt(now - at(1)))
    const pose = poseAt(now)
    const error = pathError(before, pose, nearestIndex(before, pose))
    expect(Math.abs(error).toFixed(2)).toBe("0.01")
  })
})
