import loadMujoco from "@mujoco/mujoco"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { springState } from "@workspace/kinematics/ode-systems"
import {
  springTrajectory,
  springXml,
  sampleSeconds,
} from "../src/mj-ode-systems-model"
import { odeSystemsExperiment } from "../src/spatial-ode-systems"
import { OdeSystemsLab } from "../src/ode-systems"

it("shows the reference graph, initial readings and phase portrait without interaction", () => {
  const markup = renderToStaticMarkup(<OdeSystemsLab />)
  expect(markup).toContain("#page=142")
  expect(markup).toContain("#Complex_Eigenvalues")
  for (const value of ["0.6909", "-0.3012", "-2.7635"])
    expect(markup).toContain(value)
  expect(markup.match(/<polyline /g)).toHaveLength(3)
  expect(markup.match(/<polygon /g)).toHaveLength(25)
})

it("compares MuJoCo spring forces, drive and motion against the closed form", async () => {
  const mj = await loadMujoco()
  const model = mj.MjModel.from_xml_string(springXml)
  const data = new mj.MjData(model)
  try {
    expect(model.opt.timestep).toBe(sampleSeconds)
    for (const force of [0, 4]) {
      for (const v0 of [-1, 0, 1]) {
        const frames = springTrajectory(mj, { model, data }, force, v0)
        expect(frames).toHaveLength(161)
        expect(frames[0]).toMatchObject({ x: 0.5, v: v0, spring: -4 })
        expect(data.time).toBeCloseTo(4, 11)
        for (const f of frames) {
          expect(f.drive).toBe(force)
          expect(f.spring).toBeCloseTo(-8 * f.x, 12)
          expect(f.a).toBeCloseTo((f.spring + f.drive) / 2, 12)
          expect(f.x).toBeCloseTo(f.exact.x, 6)
          expect(f.v).toBeCloseTo(f.exact.v, 5)
        }
        if (force === 0 && v0 === 1) {
          expect(frames[20]!.x).toBeCloseTo(0.690887, 6)
          expect(frames[20]!.spring).toBeCloseTo(-5.527, 3)
        }
      }
    }
  } finally {
    data.delete()
    model.delete()
  }
})

it("compares opposite departures on independent rails and locates the Rapier threshold", () => {
  const { at, step, max } = odeSystemsExperiment
  for (let k = 0; k <= max / step; k++) {
    const t = k * step
    const { focus, dots, strokes, center, radius } = at(t)
    expect(focus).toEqual(dots[0]!.at)
    expect(dots).toHaveLength(2)
    for (const [i, dot] of dots.entries()) {
      const v0 = 1 - 2 * i
      const { x, v } = springState(t, v0, 0)
      expect(dot.at).toEqual([x, 0.6 * v0, 0.15])
      const arrow = strokes.find(
        (s) => s.kind === "arrow" && s.points[0] === dot.at
      )
      expect(arrow?.points[1]![0]).toBeCloseTo(x + 0.25 * v, 11)
    }
    expect(
      strokes
        .flatMap((s) => s.points)
        .every((p) => Math.hypot(...p.map((c, i) => c - center[i]!)) < radius)
    ).toBe(true)
  }
  expect(at(0.5).result).toContain("북쪽 0.691 m")
  expect(at(0.5).result).toContain("남쪽 -0.151 m")
  expect(at(2).result).toContain("북쪽 -0.705 m")
  const { radius, focus } = at(0)
  expect(Math.abs(focus[0] - at(0.5).focus[0])).toBeLessThan(radius / 4)
  expect(Math.abs(focus[0] - at(2).focus[0])).toBeGreaterThan(radius / 4)
})
