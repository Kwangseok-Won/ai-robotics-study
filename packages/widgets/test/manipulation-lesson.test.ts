import { readFileSync } from "node:fs"
import {
  ARCH,
  ARCH_CONTACTS,
  archFriction,
  linearProgram,
  STICK_LENGTH,
} from "@workspace/kinematics/manipulation"
import { expect, it } from "vitest"

// Numbers and code of content/lessons/manipulation.mdx that the tests of the module and of the
// widgets do not cover.
const G = 9.81
const lesson = readFileSync(
  new URL("../../../content/lessons/manipulation.mdx", import.meta.url),
  "utf8"
)
const degrees = (tangent: number) => (Math.atan(tangent) * 180) / Math.PI

it("shows the program that rapier-stage.test.tsx runs", () => {
  const listing = readFileSync(
    new URL("listings/stick-on-fingers.tsx", import.meta.url),
    "utf8"
  )
  expect(lesson).toContain("```tsx\n" + listing + "```\n")
})

it("gives the numbers of the fast finger", () => {
  // The stick on a fixed left finger at 10 cm and a right finger that starts at 60 cm.
  const share = (centre: number, right: number) =>
    (centre - 0.1) / (right - 0.1)
  const dt = 1e-6
  expect((0.5 * G * (0.8 - 0.2)).toFixed(1)).toBe("2.9")

  // 1.5 m/s: the right finger pulls, the left one holds, until the finger passes the centre.
  let [centre, right, speed, seconds] = [0.5, 0.6, 0, 0]
  while (right > centre) {
    speed += 0.5 * G * (2 * share(centre, right) - 1) * dt
    centre -= speed * dt
    right -= 1.5 * dt
    seconds += dt
  }
  expect(seconds.toFixed(2)).toBe("0.07")
  expect(speed.toFixed(1)).toBe("0.3")

  // 0.6 m/s: the stick catches up and rides along until both fingers carry the same.
  ;[centre, right, speed] = [0.5, 0.6, 0]
  while (speed < 0.6) {
    speed += 0.5 * G * (2 * share(centre, right) - 1) * dt
    centre -= speed * dt
    right -= 0.6 * dt
  }
  while (share(centre, right) > 0.5) {
    centre -= 0.6 * dt
    right -= 0.6 * dt
  }
  expect((100 * (centre - 0.1)).toFixed(1)).toBe("4.7")
  // Stopping from 0.6 m/s with all the friction there is.
  expect(((100 * 0.6 ** 2) / (2 * 0.5 * G)).toFixed(1)).toBe("3.7")
  expect(STICK_LENGTH).toBe(1)
})

it("leans the tray by 11.5 degrees for 2 m/s²", () => {
  expect(degrees(2 / G).toFixed(1)).toBe("11.5")
  expect((0.26 * G).toFixed(2)).toBe("2.55")
})

it("needs 0.498 at 0.37 g", () => {
  expect(archFriction(0.37).toFixed(3)).toBe("0.498")
})

it("needs more friction under a keystone twice as heavy", () => {
  const shares = [0.25, 0.25, 0.5]
  const stands = (mu: number) => {
    const edges = ARCH_CONTACTS.flatMap(
      ({ at, normal: [nx, ny], stone, other }) =>
        [1, -1].map((side) => {
          const fx = nx - side * mu * ny
          const fy = ny + side * mu * nx
          const wrench = [at[0] * fy - at[1] * fx, fx, fy]
          return ARCH.flatMap((_, i) =>
            wrench.map((v) => (i === stone ? v : i === other ? -v : 0))
          )
        })
    )
    const needed = ARCH.flatMap(({ center: [x] }, i) => [
      shares[i]! * x,
      0,
      shares[i]!,
    ])
    return (
      linearProgram(
        edges.map(() => 0),
        needed.map((_, row) => edges.map((edge) => edge[row]!)),
        needed
      ) !== null
    )
  }
  let [low, high] = [0.3, 0.6]
  while (high - low > 1e-6) {
    const middle = (low + high) / 2
    if (stands(middle)) high = middle
    else low = middle
  }
  expect(high.toFixed(3)).toBe("0.396")
})
