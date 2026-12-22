/**
 * The same corner, driven once by each steering controller of Autoware 2.0.0 in its planning
 * simulator (tools/autoware). Positions are in the frame of the start: x ahead of it, y to
 * its left. For the pure pursuit drive the file also holds the plans that the controller
 * was given, so that the formulas of the lesson can be put next to its commands.
 */

import {
  aimAt,
  pathThrough,
  type Point,
  type Pose,
} from "@workspace/kinematics/pure-pursuit"

import recorded from "./autoware-drive.json"

export const { tick, mpc, purePursuit } = recorded
export const last = purePursuit.x.length - 1

const plans = recorded.plans as unknown as Point[][]
const paths = plans.map(pathThrough)
const newest = (step: number) => Math.floor(step / recorded.planEvery)

/** The plan that the pure pursuit controller was following. */
export const planAt = (step: number) => plans[newest(step)]!

/** Where the car with the pure pursuit controller was. */
export const poseAt = (step: number): Pose => ({
  x: purePursuit.x[step]!,
  y: purePursuit.y[step]!,
  phi: purePursuit.heading[step]!,
})

/** Goal point, look-ahead distance and steering angle by the formulas of the lesson. */
export const lesson = purePursuit.speed.map((speed, step) =>
  aimAt(paths[newest(step)]!, poseAt(step), speed, "rule")!
)
