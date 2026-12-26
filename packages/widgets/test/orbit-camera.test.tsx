import { renderToStaticMarkup } from "react-dom/server"
import { it, expect } from "vitest"
import { Vector3, OrthographicCamera, PerspectiveCamera, Euler } from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { panPivot, project } from "../src/exp-shared"
import { cameraKey } from "../src/camera-key"
import { CameraToolbar } from "../src/camera-toolbar"
import { adjustView, lookFrom } from "../src/orbit-camera"

it("offers focus only on views with a specific point", () => {
  for (const focusLabel of [undefined, "표시점 중심"]) {
    const markup = renderToStaticMarkup(
      <CameraToolbar onAction={() => {}} focusLabel={focusLabel} />
    )
    expect(markup.includes('data-camera-action="focus"')).toBe(
      Boolean(focusLabel)
    )
    for (const action of ["in", "out", "left", "right", "up", "down", "reset"])
      expect(markup).toContain('data-camera-action="' + action + '"')
  }
})
it("leaves unmodified arrows for rotation and browser zoom shortcuts alone", () => {
  const key = (key: string, shiftKey = false, ctrlKey = false) =>
    cameraKey({ key, shiftKey, ctrlKey } as KeyboardEvent)
  expect(key("ArrowLeft")).toBeUndefined()
  expect(key("ArrowLeft", true)).toBe("left")
  expect(key("+", true)).toBe("in")
  expect(key("-")).toBe("out")
  expect(key("Home")).toBe("reset")
  expect(key("+", true, true)).toBeUndefined()
})
for (const camera of [
  new OrthographicCamera(-2, 2, 2, -2),
  new PerspectiveCamera(45, 1),
]) {
  it(
    camera.type +
      " orbits and zooms about the moved target, then restores its pose",
    () => {
      camera.position.set(0, 0, 8)
      const orbit = new OrbitControls(camera)
      Object.assign(orbit, {
        domElement: { clientWidth: 400, clientHeight: 400 },
      })
      const projected = (p: Vector3) => {
        camera.updateMatrixWorld()
        const { x, y } = p.clone().project(camera)
        return [x, y]
      }
      const origin = new Vector3()
      adjustView(orbit, "right", 40)
      expect(projected(origin)[0]).toBeCloseTo(-0.2)
      adjustView(orbit, "up", 40)
      expect(projected(origin)[1]).toBeCloseTo(-0.2)
      const focus = new Vector3(0.4, -0.3, 1)
      adjustView(orbit, "focus", 40, focus.toArray())
      orbit.rotateLeft(0.5)
      orbit.rotateUp(0.35)
      const offset = focus
        .clone()
        .add(new Vector3(1, 0, 0).applyQuaternion(camera.quaternion))
      const before = projected(offset)[0]!
      adjustView(orbit, "in", 40)
      expect(projected(offset)[0]! / before).toBeCloseTo(1.25)
      expect(projected(focus)).toEqual([expect.closeTo(0), expect.closeTo(0)])
      adjustView(orbit, "out", 40)
      expect(projected(offset)[0]).toBeCloseTo(before)
      adjustView(orbit, "reset", 40)
      expect(camera.position.distanceTo(new Vector3(0, 0, 8))).toBeLessThan(
        1e-6
      )
      expect(orbit.target.length()).toBe(0)
    }
  )
}
it("preserves the projected coordinates for the old named model views", () => {
  const camera = new OrthographicCamera(-1, 1, 1, -1)
  camera.position.z = 12
  const orbit = new OrbitControls(camera)
  for (const [yaw, pitch] of [
    [-0.38, 0.52],
    [0, Math.PI / 2],
    [0, -Math.PI / 2],
    [0.55, -0.35],
  ] as const) {
    lookFrom(orbit, { yaw, pitch })
    camera.updateMatrixWorld()
    const p = new Vector3(0.52, 0.09, -0.31)
    const expected = p.clone().applyEuler(new Euler(pitch, yaw, 0))
    expect(p.project(camera)).toMatchObject({
      x: expect.closeTo(expected.x, 5),
      y: expect.closeTo(expected.y, 5),
    })
  }
})

it("keeps the SVG pivot fixed in world coordinates after changing the viewing angle", () => {
  const view = { az: 0.6, el: -0.4 }
  const pivot = panPivot([0, 0, 0], view, 0.2, -0.15)
  expect(project(pivot, view)).toEqual([
    expect.closeTo(0.2),
    expect.closeTo(0.15),
  ])
  const turned = { az: 1.3, el: 0.2 }
  expect(project(pivot, turned)).not.toEqual([
    expect.closeTo(0.2),
    expect.closeTo(0.15),
  ])
  expect(project(pivot, turned, pivot)).toEqual([
    expect.closeTo(0),
    expect.closeTo(0),
  ])
  expect(Math.hypot(...panPivot(pivot, turned, 10, 0))).toBeCloseTo(0.5)
})
