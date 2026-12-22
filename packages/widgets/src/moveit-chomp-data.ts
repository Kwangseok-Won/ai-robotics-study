/**
 * What MoveIt 2's CHOMP planner did with the paths of a Panda arm next to a pole
 * (tools/moveit-chomp). Positions are in metres in the frame of the arm's base: x ahead
 * of it, y to its left and z up.
 */

import { fmt } from "./friction-shared"
import recorded from "./moveit-chomp.json"

export type Place = readonly [number, number, number]
export type Name = "far" | "near" | "via"

/** Points that CHOMP places on one path. */
const POINTS = 101
export const poleRadius = recorded.radius
export const poleHeight = 1.2
/** The recorder tries no pole thinner than this. */
export const thinnest = 0.004
export const shoulder: Place = [0, 0, 0.333]
export const { source, trials } = recorded

/** One pose on a path: shoulder, elbow, wrist, flange and the point between the fingertips. */
export interface Pose {
  arm: Place[]
  touches: boolean
  /**
   * How much the radius of the pole may grow until the arm touches it. Below zero, how
   * much it has to shrink. null when even the thinnest pole touches the arm.
   */
  distance: number | null
}

/** The path after `updates` updates. */
export interface Path {
  updates: number
  touching: number
  poses: Pose[]
}

export interface Scene {
  pole: number
  /** Points of all legs together. */
  points: number
  success: boolean
  iterations: number
  paths: Path[]
  /** Obstacle cost after 0, 1, 2, ... updates, summed over the legs. */
  cost: number[]
}

function read(name: Name): Scene {
  const { pole, legs } = recorded.scenes.find((scene) => scene.name === name)!
  const frames = legs[0]!.frames
  return {
    pole,
    points: POINTS * legs.length,
    success: legs.every((leg) => leg.success),
    iterations: Math.max(...legs.map((leg) => leg.iterations)),
    cost: legs[0]!.cost.map((_, i) =>
      legs.reduce((sum, leg) => sum + leg.cost[i]!, 0)
    ),
    paths: frames.map(({ updates }, k) => {
      const parts = legs.map((leg) => leg.frames[k]!)
      return {
        updates,
        touching: parts.reduce((sum, part) => sum + part.touching, 0),
        poses: parts.flatMap((part, leg) =>
          part.arm
            .map((places, i) => ({
              arm: [shoulder, ...(places as unknown as Place[])],
              touches: part.touch[i]!,
              distance: part.distance[i] ?? null,
            }))
            // A later leg starts with the last pose of the leg before it.
            .slice(leg === 0 ? 0 : 1)
        ),
      }
    }),
  }
}

export const scenes: Record<Name, Scene> = {
  far: read("far"),
  near: read("near"),
  via: read("via"),
}

/** How far the arm is from the pole, or how deep it is inside, in Korean. */
export function gap({ distance, touches }: Pose): string {
  if (distance === null)
    return `${fmt((poleRadius - thinnest) * 100, 1)} cm 넘게 파고듦`
  const size = fmt(Math.abs(distance) * 100, 1)
  return touches ? `${size} cm 파고듦` : `${size} cm`
}
