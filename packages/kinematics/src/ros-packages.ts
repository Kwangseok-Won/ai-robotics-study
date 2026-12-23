/**
 * Names of ROS 2 packages: the rules of REP 144, and how far each name came with ROS 2 Lyrical.
 * The outcomes are recorded by tools/ros/record_names.py.
 */

/** Where a package stops. "warned" builds and runs, but the build prints a warning. */
export type Outcome = "build" | "run" | "warned" | "runs"

export type PackageTrial = { name: string; python: Outcome; cmake: Outcome }

export const PACKAGES: readonly PackageTrial[] = [
  { name: "wander_bot", python: "runs", cmake: "runs" },
  { name: "Wander", python: "warned", cmake: "warned" },
  { name: "wander-bot", python: "build", cmake: "runs" },
  { name: "wander bot", python: "run", cmake: "build" },
  { name: "2wander", python: "warned", cmake: "warned" },
  { name: "w", python: "run", cmake: "run" },
  { name: "wander_", python: "build", cmake: "runs" },
  { name: "wander__bot", python: "runs", cmake: "runs" },
  { name: "방랑", python: "build", cmake: "build" },
]

export type BrokenRule = "letters" | "start" | "double" | "short"

/** The mandatory rules of REP 144 that a name breaks. */
export function rep144(name: string): BrokenRule[] {
  const broken: BrokenRule[] = []
  if (/[^a-z0-9_]/.test(name)) broken.push("letters")
  if (!/^[a-z]/.test(name)) broken.push("start")
  if (name.includes("__")) broken.push("double")
  if (name.length < 2) broken.push("short")
  return broken
}
