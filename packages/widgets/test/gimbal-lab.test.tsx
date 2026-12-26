import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import reference from "../../kinematics/fixtures/jacobian-lab.json"
import { GimbalLab, gimbalAt } from "../src/gimbal-lab"

it("matches the Modern Robotics roll axis and Octave angular velocity solution", () => {
  for (const [pitch, x, z, det, rank, yaw, roll] of reference.gimbal) {
    const axis = gimbalAt(pitch!)
    expect(axis.x).toBeCloseTo(x!, 12)
    expect(axis.z).toBeCloseTo(z!, 12)
    expect(Math.abs(axis.x)).toBeCloseTo(det!, 12)
    expect(axis.rates ? 3 : 2).toBe(rank)
    if (rank === 2) {
      expect(axis.rates).toBeNull()
    } else {
      expect(axis.rates!.yaw).toBeCloseTo(yaw!, 10)
      expect(axis.rates!.roll).toBeCloseTo(roll!, 10)
    }
  }
})

it("produces one radian per second around world x until the two axes align", () => {
  for (let pitch = 0; pitch < 90; pitch++) {
    const { x, z, rates } = gimbalAt(pitch)
    expect(Math.hypot(x, z)).toBeCloseTo(1, 12)
    expect(rates!.roll * x).toBeCloseTo(1, 12)
    expect(rates!.yaw + z * rates!.roll).toBeCloseTo(0, 12)
  }
  expect(gimbalAt(90)).toEqual({ x: 0, z: -1, rates: null })
})

it("shows the worked 60 degree example before the learner opens WebGL", () => {
  const html = renderToStaticMarkup(<GimbalLab />)
  expect(html).toContain("0.5000")
  expect(html).toContain("요 1.732, 피치 0, 롤 2.000 rad/s")
  expect(html).not.toMatch(/NaN|Infinity|<canvas/)
})
