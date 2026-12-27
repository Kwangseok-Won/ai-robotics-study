import { act, create } from "@react-three/test-renderer"
import { Physics } from "@react-three/rapier"
import { renderToStaticMarkup } from "react-dom/server"
import { type Mesh, MeshStandardMaterial } from "three"
import { expect, it, vi } from "vitest"
import * as store from "../src/scene-palette"
import { Probe } from "../src/spatial-rapier"
import { SpatialLab } from "../src/spatial-lab"
import { RobotDigitalTwin } from "../src/robot-digital-twin"
import { fieldOrbit } from "../src/spatial-fields"
import type { Diagram, Point } from "../src/spatial-types"

import { mockScenePalette } from "./change-palette"

globalThis.IS_REACT_ACT_ENVIRONMENT = true

it("keeps Earth tools on the two Earth views and defers the selected renderer", () => {
  const yard = renderToStaticMarkup(
    <SpatialLab lesson="forward-kinematics-3r" />
  )
  expect(yard).toContain('data-mode="rapier"')
  expect(yard).not.toMatch(/cesium|data-ecef|<canvas/i)
  for (const page of [
    <SpatialLab key="route" lesson="great-circle" />,
    <RobotDigitalTwin key="rover" />,
  ]) {
    const html = renderToStaticMarkup(page)
    expect(html).toContain('data-mode="cesium"')
    expect(html).toContain("data-ecef")
    expect(html).not.toMatch(/rapier|<canvas/i)
  }
})

it("moves a kinematic centre through a spherical sensor without displacing it", async () => {
  const onStatus = vi.fn()
  const report = vi.fn()
  const orbit = fieldOrbit(0)
  const origin = orbit.at(90).focus
  const render = (diagram: Diagram, reference: Point | null) => (
    <Physics paused colliders={false} timeStep={1 / 60} interpolate={false}>
      <Probe
        diagram={diagram}
        origin={reference}
        report={report}
        onStatus={onStatus}
      />
    </Physics>
  )
  const changePalette = mockScenePalette()
  const renderer = await create(render(orbit.at(90), null))
  try {
    await vi.waitFor(
      async () => {
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 10))
        })
        expect(onStatus).toHaveBeenCalledWith("ready")
      },
      { timeout: 8000 }
    )
    const marker = renderer.scene
      .findAllByType("Mesh")
      .map(({ instance }) => (instance as Mesh).material)
      .find((material) => material instanceof MeshStandardMaterial)
    expect("#" + marker?.emissive.getHexString()).toBe(
      store.serverPalette().orange
    )
    // Repaint the marker in place, without moving the probe or taking a physics step.
    onStatus.mockClear()
    const dimmed = {
      brightness: 0.6,
      orange: "#da9c76",
    }
    await changePalette(dimmed)
    expect("#" + marker?.color.getHexString()).toBe(dimmed.orange)
    expect("#" + marker?.emissive.getHexString()).toBe(dimmed.orange)
    expect(onStatus).not.toHaveBeenCalled()
    expect(report).not.toHaveBeenCalled()
    for (const degrees of [90, 95, 110, 115, 180, 270, 90]) {
      const frame = orbit.at(degrees)
      await renderer.update(render(frame, origin))
      const reading = report.mock.lastCall![0]
      const chord = 2 * Math.abs(Math.sin(((degrees - 90) * Math.PI) / 360))
      expect(reading.distance).toBeCloseTo(chord, 5)
      expect(reading.zone).toEqual(chord < 0.37 ? "안" : "밖")
    }
    const pose = orbit.at(0)
    const point: Point = [1, 0, 0]
    for (const [z, zone] of [
      [0.36, "안"],
      [0.37, "경계"],
      [0.38, "밖"],
    ] as const) {
      await renderer.update(render({ ...pose, focus: [1, 0, z] }, point))
      expect(report.mock.lastCall![0].zone).toEqual(zone)
      expect(report.mock.lastCall![0].distance).toBeCloseTo(z, 5)
    }
    report.mockClear()
    await renderer.update(render(pose, null))
    expect(report).not.toHaveBeenCalled()
  } finally {
    await renderer.unmount()
  }
}, 15000)
