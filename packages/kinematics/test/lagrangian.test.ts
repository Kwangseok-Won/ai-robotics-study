import { describe, expect, it } from "vitest"
import reference from "../fixtures/lagrangian.json"
import {
  GRAVITY,
  angularMomenta,
  detourAction,
  detourSlope,
  foldArm,
  gravityTorque,
  handMass,
  jointTorque,
  kineticEnergy,
  kineticSlope,
  lineOfForce,
  linkGravityTorque,
  linkKinetic,
  linkMomentum,
  linkPotential,
  linkTorqueByForce,
  massAccelerations,
  massForces,
  massMatrix,
  massPositions,
  massVelocities,
  oneLink,
  potentialEnergy,
  steadyTorque,
  throwAction,
  throwHeight,
  throwPath,
  throwSlope,
  torqueAbout,
  unitArm,
  velocityTorque,
  type Arm,
  type Pair,
} from "../src/lagrangian"

const DEG = Math.PI / 180

const arms = reference.arms.map((row) => ({
  arm: { masses: row.masses, lengths: row.lengths } as unknown as Arm,
  theta: row.theta as unknown as Pair,
  speed: row.speed as unknown as Pair,
  acceleration: row.acceleration as unknown as Pair,
  gravity: row.gravity,
  tau: row.tau,
  M: row.M,
  c: row.c,
  g: row.g,
  kinetic: row.kinetic,
  potential: row.potential,
  accelerations: row.accelerations,
}))

/** Torques from F = ma: every force on a mass, times its lever arm about the joint. */
function torqueByForces(
  theta: Pair,
  speed: Pair,
  acceleration: Pair,
  arm: Arm,
  gravity: number
) {
  const at = massPositions(theta, arm)
  const force = massForces(theta, speed, acceleration, arm).map(
    ([x, y], i): Pair => [x, y + arm.masses[i]! * gravity]
  )
  return [
    torqueAbout([0, 0], at[0], force[0]!) +
      torqueAbout([0, 0], at[1], force[1]!),
    torqueAbout(at[0], at[1], force[1]!),
  ]
}

type Lagrangian = (theta: Pair, speed: Pair) => number

/**
 * Equation (8.3) with central differences of L. The two switches leave out a step:
 * the angles stand still while time passes, or the slope over the angle is forgotten.
 */
function differentiate(
  L: Lagrangian,
  theta: Pair,
  speed: Pair,
  acceleration: Pair,
  { movingAngles = true, angleSlope = true } = {}
) {
  const e = 1e-4
  const moved = (p: Pair, i: number, d: number): Pair =>
    i === 0 ? [p[0] + d, p[1]] : [p[0], p[1] + d]
  const momentum = (time: number, i: number) => {
    const t = movingAngles ? time : 0
    const q: Pair = [
      theta[0] + speed[0] * t + (acceleration[0] * t * t) / 2,
      theta[1] + speed[1] * t + (acceleration[1] * t * t) / 2,
    ]
    const w: Pair = [
      speed[0] + acceleration[0] * time,
      speed[1] + acceleration[1] * time,
    ]
    return (L(q, moved(w, i, e)) - L(q, moved(w, i, -e))) / (2 * e)
  }
  return [0, 1].map(
    (i) =>
      (momentum(e, i) - momentum(-e, i)) / (2 * e) -
      (angleSlope
        ? (L(moved(theta, i, e), speed) - L(moved(theta, i, -e), speed)) /
          (2 * e)
        : 0)
  )
}

/** The torques from the energies alone, without any of the formulas (8.9). */
const torqueByEnergies = (
  theta: Pair,
  speed: Pair,
  acceleration: Pair,
  arm: Arm,
  gravity: number
) =>
  differentiate(
    (q, w) => kineticEnergy(q, w, arm) - potentialEnergy(q, arm, gravity),
    theta,
    speed,
    acceleration
  )

describe("Octave reference, worked out with the Newton-Euler algorithm", () => {
  it.each(arms)("needs $tau at $theta, $speed, $acceleration", (row) => {
    const { arm, theta, speed, acceleration, gravity } = row
    const tau = jointTorque(theta, speed, acceleration, arm, gravity)
    const M = massMatrix(theta[1], arm)
    const c = velocityTorque(theta[1], speed, arm).total
    const g = gravityTorque(theta, arm, gravity)
    const acc = massAccelerations(theta, speed, acceleration, arm)
    for (const i of [0, 1] as const) {
      expect(tau[i]).toBeCloseTo(row.tau[i]!, 11)
      expect(c[i]).toBeCloseTo(row.c[i]!, 11)
      expect(g[i]).toBeCloseTo(row.g[i]!, 11)
      for (const j of [0, 1] as const) {
        expect(M[i][j]).toBeCloseTo(row.M[i]![j]!, 11)
        // Second differences lose about half of the digits.
        expect(acc[i][j]).toBeCloseTo(row.accelerations[i]![j]!, 8)
      }
    }
    expect(kineticEnergy(theta, speed, arm)).toBeCloseTo(row.kinetic, 11)
    expect(potentialEnergy(theta, arm, gravity)).toBeCloseTo(row.potential, 9)
  })

  it.each(arms)("takes the energy from the speeds at $theta", (row) => {
    const { arm, theta, speed, kinetic } = row
    const [first, second] = massVelocities(theta, speed, arm)
    expect(
      (arm.masses[0] * (first[0] ** 2 + first[1] ** 2) +
        arm.masses[1] * (second[0] ** 2 + second[1] ** 2)) /
        2
    ).toBeCloseTo(kinetic, 11)
    const e = 1e-4
    expect(
      (kineticEnergy([theta[0], theta[1] + e], speed, arm) -
        kineticEnergy([theta[0], theta[1] - e], speed, arm)) /
        (2 * e)
    ).toBeCloseTo(kineticSlope(theta[1], speed, arm), 6)
  })

  it.each(arms)("gives the same torque from F = ma at $theta", (row) => {
    const { arm, theta, speed, acceleration, gravity, tau } = row
    const byForce = torqueByForces(theta, speed, acceleration, arm, gravity)
    expect(byForce[0]).toBeCloseTo(tau[0]!, 11)
    expect(byForce[1]).toBeCloseTo(tau[1]!, 11)
  })

  it.each(arms)("gives the same torque from the energies at $theta", (row) => {
    const { arm, theta, speed, acceleration, gravity, tau } = row
    const slopes = torqueByEnergies(theta, speed, acceleration, arm, gravity)
    expect(slopes[0]).toBeCloseTo(tau[0]!, 5)
    expect(slopes[1]).toBeCloseTo(tau[1]!, 5)
  })

  it.each(reference.links)("holds one link at $theta with $tau", (row) => {
    const { theta, speed, acceleration, tau, g } = row
    expect(linkGravityTorque(theta, oneLink)).toBeCloseTo(g, 12)
    const growth =
      linkMomentum(speed + acceleration, oneLink) - linkMomentum(speed, oneLink)
    expect(growth + linkGravityTorque(theta, oneLink)).toBeCloseTo(tau, 12)
    expect(linkTorqueByForce(theta, speed, acceleration, oneLink)).toBeCloseTo(
      tau,
      12
    )
  })

  it.each(reference.handMass)("feels $along kg along link 2 at $q2", (row) => {
    const felt = handMass(row.q2, unitArm)
    expect(felt.along).toBeCloseTo(row.along, 10)
    expect(felt.across).toBeCloseTo(row.across, 10)
    expect(row.coupling).toBeCloseTo(0, 10)
  })

  it.each(reference.throws)("integrates a throw to $height m", (row) => {
    const { height, duration, sign, action } = row
    expect(throwAction(height, 1, duration, sign as 1 | -1)).toBeCloseTo(
      action,
      11
    )
  })

  it("is flat where a search finds the smallest action", () => {
    expect(reference.flatHeight).toBeCloseTo(throwHeight(1), 7)
    expect(reference.flatHeightOfSum).toBeCloseTo(-throwHeight(1), 7)
  })

  it.each([0.6, 1, 1.7])(
    "is flat along the free fall when a throw takes %d s",
    (duration) => {
      const best = throwHeight(duration)
      expect(throwSlope(best, 1, duration)).toBeCloseTo(0, 12)
      expect(throwSlope(-best, 1, duration, -1)).toBeCloseTo(0, 12)
      for (const sign of [1, -1] as const)
        for (const h of [-1.5, 0.4, 2])
          expect(
            (throwAction(h + 1e-4, 1, duration, sign) -
              throwAction(h - 1e-4, 1, duration, sign)) /
              2e-4
          ).toBeCloseTo(throwSlope(h, 1, duration, sign), 9)
      // Free fall that starts and ends in the hand: y = g t (T - t) / 2.
      for (const part of [0, 0.2, 0.5, 0.9]) {
        const t = part * duration
        expect(throwPath(t, best, duration)).toBeCloseTo(
          (GRAVITY * t * (duration - t)) / 2,
          12
        )
      }
    }
  )

  it.each(reference.detours)("integrates a detour of $size m", (row) => {
    const { size, duration, action } = row
    expect(detourAction(size, 1, 4, duration)).toBeCloseTo(action, 11)
    const slope =
      (detourAction(size + 1e-4, 1, 4, duration) -
        detourAction(size - 1e-4, 1, 4, duration)) /
      2e-4
    expect(slope).toBeCloseTo(detourSlope(size, 1, 4, duration), 9)
  })
})

describe("line of a force", () => {
  it("gives torque = force times distance about both joints", () => {
    for (const elbow of [15, 60, 90, 135])
      for (const speed of [
        [1, 0],
        [0, 1],
        [1, 1],
        [2, -1],
      ] as const) {
        const theta: Pair = [0, elbow * DEG]
        const [, hand] = massPositions(theta, unitArm)
        const [, force] = massAccelerations(theta, speed, [0, 0], unitArm)
        const size = Math.hypot(...force)
        const tau = jointTorque(theta, speed, [0, 0], unitArm, 0)
        ;[[0, 0] as Pair, [1, 0] as Pair].forEach((joint, i) => {
          const line = lineOfForce(joint, hand, force)!
          expect(size * line.distance).toBeCloseTo(Math.abs(tau[i]!), 12)
          // The foot lies on the line, and the way to it is square to the force.
          expect(
            (line.foot[0] - joint[0]) * force[0] +
              (line.foot[1] - joint[1]) * force[1]
          ).toBeCloseTo(0, 12)
          expect(torqueAbout(line.foot, hand, force)).toBeCloseTo(0, 12)
        })
      }
  })

  it("has no line without a force", () => {
    expect(lineOfForce([0, 0], [1, 1], [0, 0])).toBeNull()
  })
})

describe("torque that keeps joint 1 at a constant speed", () => {
  it("leaves the acceleration of joint 1 at zero", () => {
    for (const row of arms) {
      const { arm, theta, speed, gravity } = row
      for (const tau2 of [0, 3.7]) {
        const tau1 = steadyTorque(theta, speed, tau2, arm, gravity)
        const [, [shared, own]] = massMatrix(theta[1], arm)
        const rest = jointTorque(theta, speed, [0, 0], arm, gravity)
        const a2 = (tau2 - rest[1]) / own
        const check = jointTorque(theta, speed, [0, a2], arm, gravity)
        expect(shared).toBeCloseTo(massMatrix(theta[1], arm)[0][1], 12)
        expect(check[0]).toBeCloseTo(tau1, 10)
        expect(check[1]).toBeCloseTo(tau2, 10)
      }
    }
  })
})

describe("numbers quoted in the lesson", () => {
  const table = (elbow: number, speed: Pair, gravity = 0) =>
    jointTorque([0, elbow * DEG], speed, [0, 0], unitArm, gravity).map((v) =>
      (Math.abs(v) < 0.005 ? 0 : v).toFixed(2)
    )
  const force = (elbow: number, speed: Pair) => {
    const theta: Pair = [0, elbow * DEG]
    const [, hand] = massPositions(theta, unitArm)
    const [, push] = massForces(theta, speed, [0, 0], unitArm)
    return {
      size: Math.hypot(...push).toFixed(2),
      distances: [[0, 0] as Pair, [1, 0] as Pair].map((joint) =>
        lineOfForce(joint, hand, push)!.distance.toFixed(2)
      ),
    }
  }

  it("lets motor 2 work while only joint 1 turns", () => {
    expect(table(90, [1, 0])).toEqual(["0.00", "1.00"])
    expect(force(90, [1, 0])).toEqual({
      size: "1.41",
      distances: ["0.00", "0.71"],
    })
    expect(table(90, [2, 0])).toEqual(["0.00", "4.00"])
    expect(force(90, [2, 0]).size).toBe("5.66")
    expect(table(0, [1, 0])).toEqual(["0.00", "0.00"])
    expect(table(0, [2, 0])).toEqual(["0.00", "0.00"])
    expect(force(0, [2, 0])).toEqual({
      size: "8.00",
      distances: ["0.00", "0.00"],
    })
    expect((1 / DEG).toFixed(0)).toBe("57")
  })

  it("needs more than the sum of both when both joints turn", () => {
    expect(table(90, [0, 1])).toEqual(["-1.00", "0.00"])
    expect(table(90, [1, 1])).toEqual(["-3.00", "1.00"])
    // The accelerations in the text next to the figure of page 277.
    const [, hand] = massAccelerations([0, 90 * DEG], [1, 1], [0, 0], unitArm)
    expect(hand![0]).toBeCloseTo(-1, 12)
    expect(hand![1]).toBeCloseTo(-4, 12)
    expect(force(90, [1, 1]).size).toBe("4.12")
    expect(force(90, [0, 1])).toEqual({
      size: "1.00",
      distances: ["1.00", "0.00"],
    })
    const c = velocityTorque(90 * DEG, [1, 1], unitArm)
    expect(c.centripetal[0]).toBeCloseTo(-1, 12)
    expect(c.coriolis[0]).toBeCloseTo(-2, 12)
  })

  it("needs far more against gravity", () => {
    expect(table(90, [1, 0], GRAVITY)).toEqual(["19.62", "1.00"])
    expect(table(90, [0, 0], GRAVITY)).toEqual(["19.62", "0.00"])
    // The two are equal for the elbow at sqrt(g / L1).
    expect(Math.sqrt(GRAVITY).toFixed(2)).toBe("3.13")
    expect(((Math.sqrt(GRAVITY) * 60) / (2 * Math.PI)).toFixed(0)).toBe("30")
  })

  it("adds two slopes for one link", () => {
    const parts = (degrees: number, speed: number, acceleration: number) => {
      const hold = linkGravityTorque(degrees * DEG, oneLink)
      const now = linkMomentum(speed, oneLink)
      const later = linkMomentum(speed + acceleration, oneLink)
      return [hold, now, later, hold + later - now].map((v) => v.toFixed(2))
    }
    expect(parts(30, 1, 2)).toEqual(["8.50", "0.50", "1.50", "9.50"])
    expect(parts(90, 1, 2)).toEqual(["0.00", "0.50", "1.50", "1.00"])
    expect(parts(0, 1, 2)).toEqual(["9.81", "0.50", "1.50", "10.81"])
    expect(parts(0, 3, 2)).toEqual(["9.81", "1.50", "2.50", "10.81"])
    expect(parts(0, 3, 0)).toEqual(["9.81", "1.50", "1.50", "9.81"])
    expect(linkPotential(90 * DEG, oneLink).toFixed(2)).toBe("9.81")
    expect(linkKinetic(2, oneLink)).toBeCloseTo(1, 12)
  })

  it("has a slope of the kinetic energy over the elbow angle", () => {
    const energy = (elbow: number, speed: number) =>
      kineticEnergy([0, elbow * DEG], [speed, 0], unitArm)
    expect([0, 90, 180].map((elbow) => energy(elbow, 1).toFixed(2))).toEqual([
      "2.50",
      "1.50",
      "0.50",
    ])
    const slope = (elbow: number, speed: number) =>
      kineticSlope(elbow * DEG, [speed, 0], unitArm)
    expect(slope(90, 1).toFixed(2)).toBe("-1.00")
    expect(slope(90, 2).toFixed(2)).toBe("-4.00")
    expect(slope(0, 1)).toBeCloseTo(0, 12)
    // The torque of motor 2 is the slope with the other sign.
    for (const elbow of [0, 30, 90, 150])
      for (const speed of [0.5, 1, 2])
        expect(
          jointTorque([0, elbow * DEG], [speed, 0], [0, 0], unitArm, 0)[1]
        ).toBeCloseTo(-slope(elbow, speed), 12)
    const speedOfHand = (elbow: number) =>
      Math.hypot(...massVelocities([0, elbow * DEG], [1, 0], unitArm)[1])
    expect([0, 90, 180].map((elbow) => speedOfHand(elbow).toFixed(2))).toEqual([
      "2.00",
      "1.41",
      "0.00",
    ])
  })

  it("finds the real throw where the action is flat", () => {
    expect(throwHeight(1).toFixed(2)).toBe("1.23")
    expect([0.5, 1.23, 2].map((h) => throwAction(h, 1, 1).toFixed(2))).toEqual([
      "-2.60",
      "-4.01",
      "-2.41",
    ])
    expect(Math.abs(throwSlope(1.23, 1, 1))).toBeLessThan(0.05)
    expect(Math.abs(throwSlope(-1.23, 1, 1, -1))).toBeLessThan(0.05)
    expect(throwSlope(1.23, 1, 1, -1).toFixed(1)).toBe("13.1")
    // The two sums worked out by hand, with 1000 short steps of the path.
    const steps = 1000
    const sum = (f: (t: number) => number) =>
      Array.from({ length: steps }, (_, i) => f((i + 0.5) / steps)).reduce(
        (total, value) => total + value / steps,
        0
      )
    expect(sum((t) => (4 * (1 - 2 * t)) ** 2 / 2)).toBeCloseTo(8 / 3, 5)
    expect(sum((t) => GRAVITY * 4 * t * (1 - t)).toFixed(2)).toBe("6.54")
    expect(((6.54 * 3) / 16).toFixed(2)).toBe("1.23")
    expect((GRAVITY * 0.5 ** 2 * 0.5).toFixed(2)).toBe("1.23")
    expect(detourAction(0.5, 1, 4, 1).toFixed(2)).toBe("0.37")
    expect(detourAction(0.5, 1, 4, 2).toFixed(2)).toBe("-0.19")
  })

  it("turns the resting spring from the bottom to the top at half a swing", () => {
    // 1 kg on 4 N/m: a full swing takes 2 pi sqrt(m / k).
    const swing = 2 * Math.PI * Math.sqrt(1 / 4)
    expect(swing.toFixed(2)).toBe("3.14")
    expect((swing / 2).toFixed(2)).toBe("1.57")
    for (const size of [-0.5, 0.5]) {
      expect(detourAction(size, 1, 4, 0.99 * (swing / 2))).toBeGreaterThan(0)
      expect(detourAction(size, 1, 4, 1.01 * (swing / 2))).toBeLessThan(0)
    }
  })

  it("finds a path with a larger action than rest even where rest is the top of the curve", () => {
    // Out to one side, back through the middle to the other side: x = 0.5 sin(2 pi t / T).
    const action = (duration: number) => {
      const steps = 2000
      const dt = duration / steps
      const rate = (2 * Math.PI) / duration
      let total = 0
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) * dt
        const x = 0.5 * Math.sin(rate * t)
        const v = 0.5 * rate * Math.cos(rate * t)
        total += (v ** 2 / 2 - (4 * x ** 2) / 2) * dt
      }
      return total
    }
    expect(detourAction(0, 1, 4, 2)).toBeCloseTo(0, 12)
    expect(action(2)).toBeGreaterThan(0.7)
    expect(action(2)).toBeCloseTo((0.25 * 2 * (Math.PI ** 2 - 4)) / 4, 6)
  })

  it("needs a torque at the resting joint while the other one speeds up", () => {
    const tau = jointTorque([0, 90 * DEG], [0, 0], [1, 0], unitArm, 0)
    expect(tau[0]).toBeCloseTo(3, 12)
    expect(tau[1]).toBeCloseTo(1, 12)
    // Question 6: motor 1 is off while motor 2 keeps the speed of joint 2.
    const c = jointTorque([0, 90 * DEG], [1, 1], [0, 0], unitArm, 0)
    expect(-c[0] / massMatrix(90 * DEG, unitArm)[0]![0]!).toBeCloseTo(1, 12)
  })

  it("shows what each typical mistake does to the torques", () => {
    const theta: Pair = [0, 90 * DEG]
    const ones: Pair = [1, 1]
    const K: Lagrangian = (q, w) => kineticEnergy(q, w, unitArm)
    const P = (q: Pair) => potentialEnergy(q, unitArm, GRAVITY)
    const L: Lagrangian = (q, w) => K(q, w) - P(q)
    const print = (tau: readonly number[]) => tau.map((v) => v.toFixed(2))
    const solve = (f: Lagrangian, options = {}) =>
      print(differentiate(f, theta, ones, ones, options))
    expect(solve(L)).toEqual(["20.62", "3.00"])
    expect(print(jointTorque(theta, ones, ones, unitArm, GRAVITY))).toEqual([
      "20.62",
      "3.00",
    ])
    expect(solve(L, { movingAngles: false })).toEqual(["23.62", "4.00"])
    expect(solve(L, { angleSlope: false })).toEqual(["1.00", "1.00"])
    expect(solve((q, w) => K(q, w) + P(q))).toEqual(["-18.62", "3.00"])
    // Both links measured from the horizontal: each one turns with its own speed.
    const absolute: Lagrangian = ([a, b], [u, v]) => {
      const x = -u * Math.sin(a) - v * Math.sin(b)
      const y = u * Math.cos(a) + v * Math.cos(b)
      return (
        (u * u + x * x + y * y) / 2 - GRAVITY * (2 * Math.sin(a) + Math.sin(b))
      )
    }
    expect(solve(absolute)).toEqual(["20.62", "2.00"])
    const c = jointTorque(theta, ones, [0, 0], unitArm, 0)
    expect(
      print(
        jointTorque(theta, ones, ones, unitArm, GRAVITY).map(
          (value, i) => value - c[i]!
        )
      )
    ).toEqual(["23.62", "2.00"])
  })

  it("feels heavier along link 2 than across it", () => {
    const felt = [90, 150, 10].map((elbow) => handMass(elbow * DEG, unitArm))
    expect(felt.map((mass) => mass.along.toFixed(2))).toEqual([
      "2.00",
      "5.00",
      "34.16",
    ])
    expect(felt.map((mass) => mass.across)).toEqual([1, 1, 1])
    // The hand moves along link 2 when the turn of link 2 undoes the rest. How much
    // faster than the hand is mass 1 then?
    const faster = (elbow: number) => {
      const theta: Pair = [0, elbow * DEG]
      const speed: Pair = [1, -1 - Math.cos(theta[1])]
      const [first, second] = massVelocities(theta, speed, unitArm)
      expect(second[0] * Math.sin(theta[1])).toBeCloseTo(
        second[1] * Math.cos(theta[1]),
        12
      )
      return Math.hypot(...first) / Math.hypot(...second)
    }
    expect(faster(10).toFixed(1)).toBe("5.8")
    for (const elbow of [90, 150, 10])
      expect(1 + faster(elbow) ** 2).toBeCloseTo(
        handMass(elbow * DEG, unitArm).along,
        10
      )
  })

  it("confirms the answers to the questions", () => {
    expect(table(90, [1.5, 0])).toEqual(["0.00", "2.25"])
    expect(table(30, [2, 0])).toEqual(["0.00", "2.00"])
    expect(Number(force(30, [2, 0]).size)).toBeGreaterThan(5.66)
    expect(Number(force(30, [2, 0]).distances[1])).toBeLessThan(0.71)
    expect(linkGravityTorque(45 * DEG, oneLink).toFixed(2)).toBe("6.94")
    for (const speed of [1, 3])
      expect(
        (
          linkGravityTorque(45 * DEG, oneLink) +
          linkMomentum(speed + 2, oneLink) -
          linkMomentum(speed, oneLink)
        ).toFixed(2)
      ).toBe("7.94")
  })
})

describe("an arm that folds on the table", () => {
  const steps = 400
  const quarters = <T>(samples: readonly T[]) =>
    [0, 1, 2, 3, 4].map((i) => samples[(i * steps) / 4]!)
  const sum = ([first, second]: Pair) => first + second
  const print = (values: readonly number[]) =>
    values.map((value) => value.toFixed(2).replace("-0.00", "0.00"))

  it.each(reference.folds)(
    "with $masses kg and $lengths m agrees with ForwardDynamics and InverseDynamics",
    (row) => {
      const arm = {
        masses: row.masses,
        lengths: row.lengths,
      } as unknown as Arm
      const momentum = sum(
        angularMomenta([0, 0], [row.start, row.elbowSpeed], arm)
      )
      const off = foldArm({ momentum }, row.elbowSpeed, steps, arm)
      quarters(off).forEach((sample, i) => {
        expect(sample.theta[0]).toBeCloseTo(row.q1[i]!, 8)
        expect(sample.speed[0]).toBeCloseTo(row.w1[i]!, 9)
        expect(sample.momenta[0]).toBeCloseTo(row.off[0]![i]!, 9)
        expect(sample.momenta[1]).toBeCloseTo(row.off[1]![i]!, 9)
        expect(sum(sample.momenta)).toBeCloseTo(momentum, 12)
        expect(sample.torque).toBe(0)
      })
      const held = foldArm({ held: row.start }, row.elbowSpeed, steps, arm)
      quarters(held).forEach((sample, i) => {
        expect(sample.theta[0]).toBeCloseTo(row.start * sample.t, 12)
        expect(sample.momenta[0]).toBeCloseTo(row.held[0]![i]!, 9)
        expect(sample.momenta[1]).toBeCloseTo(row.held[1]![i]!, 9)
        expect(sample.torque).toBeCloseTo(row.torque[i]!, 9)
      })
      // The push of motor 1, added up over the time, is the change of the momentum.
      expect(sum(held.at(-1)!.momenta) - momentum).toBeCloseTo(row.push, 9)
    }
  )

  it("holds as sum what the kinetic energy gives as slope over the speed of joint 1", () => {
    for (const { arm, theta, speed } of arms) {
      const d = 1e-4
      const energy = (change: number) =>
        kineticEnergy(theta, [speed[0] + change, speed[1]], arm)
      expect(sum(angularMomenta(theta, speed, arm))).toBeCloseTo(
        (energy(d) - energy(-d)) / (2 * d),
        7
      )
    }
  })

  it("speeds joint 1 up from 0.40 to 4.00 rad/s when motor 1 is off", () => {
    const run = foldArm({ momentum: 4 }, 1, 180, unitArm)
    const [start, middle, end] = [run[0]!, run[90]!, run[180]!]
    expect(print([start, middle, end].map((s) => s.speed[0]))).toEqual([
      "0.40",
      "1.00",
      "4.00",
    ])
    expect(print(start.momenta)).toEqual(["0.40", "3.60"])
    expect(print(middle.momenta)).toEqual(["1.00", "3.00"])
    expect(print(end.momenta)).toEqual(["4.00", "0.00"])
    expect((end.theta[0] / DEG).toFixed(0)).toBe("272")
    expect(end.theta[0]).toBeCloseTo(
      -Math.PI / 2 + (4.5 * Math.PI) / Math.sqrt(5),
      9
    )
    // Motor 2 does work, so the energy does not stay.
    const energy = ({ theta, speed }: typeof start) =>
      kineticEnergy(theta, speed, unitArm)
    expect(print([start, middle, end].map(energy))).toEqual([
      "1.70",
      "3.00",
      "8.50",
    ])
  })

  it("needs -3.00 N m from motor 1 at 90 degrees to hold 1 rad/s", () => {
    const run = foldArm({ held: 1 }, 1, 180, unitArm)
    const [start, middle, end] = [run[0]!, run[90]!, run[180]!]
    expect(print([start, middle, end].map((s) => sum(s.momenta)))).toEqual([
      "7.00",
      "4.00",
      "1.00",
    ])
    expect(run.every((s) => Math.abs(s.momenta[0] - 1) < 1e-12)).toBe(true)
    expect(middle.torque.toFixed(2)).toBe("-3.00")
    // The elbow turns 1 rad in 1 s: the slope of the momentum over the angle is the torque.
    for (let i = 1; i < 180; i++) {
      const rise = sum(run[i + 1]!.momenta) - sum(run[i - 1]!.momenta)
      expect(rise / (2 * DEG)).toBeCloseTo(run[i]!.torque, 3)
    }
    // The torque of the first exercise of the lesson.
    expect(jointTorque([0, Math.PI / 2], [1, 1], [0, 0], unitArm, 0)[0]).toBe(
      velocityTorque(Math.PI / 2, [1, 1], unitArm).total[0]
    )
    expect(middle.torque).toBeCloseTo(
      velocityTorque(Math.PI / 2, [1, 1], unitArm).total[0],
      12
    )
  })
})
