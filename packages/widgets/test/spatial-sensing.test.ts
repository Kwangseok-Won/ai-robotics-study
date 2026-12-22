import { expect, it } from "vitest"
import warehouse from "../../kinematics/fixtures/opennav.json"
import pursuit from "../../kinematics/fixtures/pure-pursuit.json"
import scans from "../../kinematics/fixtures/rviz-gazebo.json"
import { sensing } from "../src/spatial-sensing"

it("sees one goal of the map from every heading of the car", () => {
  const lab = sensing.autoware
  const cases = pursuit.goals.filter(
    ({ pose, goal }) =>
      pose[0] === 0 && pose[1] === 0 && goal[0] === 8 && goal[1] === 0
  )
  expect(cases.map(({ pose }) => pose[2])).toEqual([-40, -30, 0, 10, 30])
  for (const { pose, inCar, steer } of cases) {
    const { focus, dots, strokes, result } = lab.at(pose[2]!)
    const phi = (pose[2]! * Math.PI) / 180
    const [ahead, left] = inCar as [number, number]
    expect(focus).toEqual([8, 0, 0])
    expect(result).toContain(`앞 ${ahead.toFixed(2)} m`)
    expect(result).toContain(
      left === 0
        ? "정면"
        : `${left > 0 ? "왼쪽" : "오른쪽"} ${Math.abs(left).toFixed(2)} m`
    )
    expect(result).toContain(
      `${Math.abs((steer * 180) / Math.PI).toFixed(steer ? 1 : 0)}°`
    )
    const foot = [ahead * Math.cos(phi), ahead * Math.sin(phi), 0]
    expect(dots.find((dot) => dot.tone === "red")!.at).toEqual(
      foot.map((value) => expect.closeTo(value, 10))
    )
    const arc = strokes.find(({ tone }) => tone === "teal")!.points
    expect(arc[0]).toEqual([0, 0, 0])
    expect(arc.at(-1)).toEqual(
      [8, 0, 0].map((value) => expect.closeTo(value, 10))
    )
  }
})

it("follows the cart detour and draws both warehouse footprints at their real heights", () => {
  const lab = sensing.opennav
  expect(lab.max).toBe(warehouse.withCart)
  expect(lab.at(0).focus).toEqual([...warehouse.start, 0])
  expect(lab.at(lab.max).focus).toEqual([...warehouse.goal, 0])
  const middle = lab.at(5)
  expect(middle.focus).toEqual([4.5, 6.5, 0])
  expect(middle.result).toContain("남은 경로 6 m")
  const route = middle.strokes.find((s) => s.tone === "teal")!.points
  for (const [i, position] of route.entries())
    expect(lab.at(i).focus).toEqual(position)
  for (const [color, box, height] of [
    ["red", warehouse.cart, 0.75],
    ["blue", warehouse.shelf, 1.5],
  ] as const) {
    const corners = middle.strokes
      .filter((s) => s.tone === color)
      .flatMap((s) => s.points)
    for (const point of box.world) {
      expect(corners).toContainEqual([...point, 0])
      expect(corners).toContainEqual([...point, height])
    }
  }
})

it("selects each reference wall hit without moving the mounted laser or the other beams", () => {
  const lab = sensing["rviz-gazebo"]
  const rays = scans.filter((ray) => ray.baseX === 1)
  const origin = [1.25, 1, 0.4]
  const close = (value: number) => expect.closeTo(value, 10)
  expect(lab.initial).toBe(0)
  expect(rays.map((r) => r.angleDeg)).toEqual(
    Array.from(
      { length: 1 + (lab.max - lab.min) / lab.step },
      (_, i) => lab.min + lab.step * i
    )
  )
  for (const { angleDeg, range, correct } of rays) {
    const { focus, result, dots, strokes } = lab.at(angleDeg)
    expect(dots.find((d) => d.tone === "violet")?.at).toEqual(origin)
    expect(focus).toEqual(correct.map(close))
    expect(result).toContain(`${range.toFixed(4)} m`)
    expect(result).toContain(`(4, ${Number(correct[1]!.toFixed(4))}, 0.4) m`)
    expect(
      strokes.filter((s) => s.tone === "teal" || s.tone === "red")
    ).toEqual(
      rays.map((r) => ({
        tone: r.angleDeg === angleDeg ? "red" : "teal",
        points: [origin, r.correct.map(close)],
      }))
    )
  }
})

it("projects the raised cube corner onto a plane 1 m east of the camera", () => {
  const vision = sensing["robot-vision"]
  const near = vision.at(2)
  expect(near.focus).toEqual([2, 0.25, 0.5])
  expect(near.dots.find((d) => d.tone === "blue")?.at).toEqual([1, 0.125, 0.65])
  expect(near.result).toContain("(257.50, 315.00)")
  expect(vision.at(4).result).toContain("(288.75, 277.50)")
})

it("intersects the detected apple ray with the selected height", () => {
  const apple = sensing["yolo-robot-arm"]
  expect(apple.at(0.04).focus[2]).toBeCloseTo(0.04, 12)
  expect(apple.at(0.04).result).toContain("8.5 mm")
  expect(apple.at(0).result).toContain("45.2 mm")
})

it("moves the corrected estimate toward the prediction as noise grows", () => {
  const filter = sensing["kalman-filter"]
  expect(filter.at(0.5).focus[0]).toBeCloseTo(3.2, 12)
  expect(filter.at(1).focus[0]).toBeCloseTo(3.5, 12)
})

it("flips the 95% ellipse and the accepted observation with correlation", () => {
  const gate = sensing.mahalanobis
  expect(gate.at(0.8).result).toContain("A 1.11 (유지) · B 10.00 (제외)")
  expect(gate.at(-0.8).result).toContain("A 10.00 (제외) · B 1.11 (유지)")
  expect(gate.at(0.8).focus[1]).toBeCloseTo(
    1 + 0.16 * Math.sqrt(-2 * Math.log(0.05)),
    12
  )
})

it("distinguishes the two most likely particles from their weighted mean", () => {
  const particles = sensing["particle-filter"]
  expect(particles.at(3).result).toContain("96.47% (3 m)")
  const tied = particles.at(5)
  expect(
    tied.dots.filter((d) => d.tone === "violet").map((d) => d.at[0])
  ).toEqual([4, 6])
  expect(tied.focus[0]).toBeCloseTo(5, 12)
})

it("changes the inferred position of unseen B when observing A", () => {
  expect(sensing.slam.at(3).focus).toEqual([8.25, 0, 0])
  expect(sensing.slam.at(4).focus).toEqual([8, 0, 0])
  expect(sensing.slam.at(5).focus).toEqual([7.75, 0, 0])
})

it("stalls at the local minimum or reaches the goal as the gap opens", () => {
  const field = sensing["virtual-potential-fields"]
  expect(field.at(0.6).focus[0]).toBeCloseTo(3.1, 5)
  expect(Math.abs(field.at(1.2).focus[0] - 8.1)).toBeLessThan(0.01)
})
