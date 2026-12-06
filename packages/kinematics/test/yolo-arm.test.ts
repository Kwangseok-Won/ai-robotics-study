import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import {
  boxCenter,
  boxIoU,
  intersectPlaneZ,
  intrinsicInverse,
  pixelRay,
  planar2rIK,
  rrrpFK,
  rrrpIK,
  type Box,
  type Mat3,
  type Mat4,
  type RrrpArm,
  type RrrpJoints,
  type Vec2,
  type Vec3,
} from "../src/index"

interface Planar2rCase {
  L1: number
  L2: number
  x: number
  y: number
  reachable: boolean
  beta?: number
  alpha?: number
  gamma?: number
  righty?: [number, number]
  lefty?: [number, number]
}

interface DetectionCase {
  name: string
  box: Box
  height: number
  pixel: Vec2
  rayCamera: Vec3
  raySpace: Vec3
  t: number
  point: Vec3
  phi: number
  wrist: [number, number]
  d4: number
  planar: Planar2rCase
  solutions: { elbow: "righty" | "lefty"; joints: RrrpJoints; T: Mat4 }[]
  ikinSpace?: { joints: RrrpJoints; success: boolean; matches: string }
}

interface Fixture {
  octaveVersion: string
  K: Mat3
  Tsc: Mat4
  lengths: [number, number, number]
  toolHeight: number
  M: Mat4
  detections: DetectionCase[]
  planar2r: Planar2rCase[]
}

/** The published run of apps/yolo-arm (MuJoCo render, YOLO boxes, Python results). */
interface Scene {
  camera: { f: number; cx: number; cy: number; Tsc: Mat4 }
  arm: { lengths: [number, number, number]; toolHeight: number }
  objects: {
    name: string
    coco: string
    graspPoint: Vec3
    graspPixel: Vec2
    box: Box
  }[]
  projectionCheck: { error: number }[]
  detections: {
    cls: number
    name: string
    conf: number
    box: Box
    match: string | null
    iou: number | null
    height: number | null
    pixel?: Vec2
    rayCamera?: Vec3
    raySpace?: Vec3
    t?: number
    point?: Vec3
    error?: number
    phi?: number
    solutions?: { elbow: string; theta: RrrpJoints; fkError: number }[]
  }[]
}

const here = dirname(fileURLToPath(import.meta.url))
const fixture = JSON.parse(
  readFileSync(join(here, "..", "fixtures", "yolo_arm.json"), "utf8")
) as Fixture
const scene = JSON.parse(
  readFileSync(
    join(here, "..", "..", "widgets", "src", "yolo-arm", "scene.json"),
    "utf8"
  )
) as Scene

const arm: RrrpArm = {
  lengths: fixture.lengths,
  toolHeight: fixture.toolHeight,
}
const kInv = intrinsicInverse(fixture.K)

const close = (a: number, b: number, tol = 1e-12) =>
  expect(Math.abs(a - b)).toBeLessThanOrEqual(tol)
const closeVec = (a: readonly number[], b: readonly number[], tol = 1e-12) => {
  expect(a.length).toBe(b.length)
  const diff = Math.max(0, ...a.map((x, i) => Math.abs(x - b[i]!)))
  expect(diff).toBeLessThanOrEqual(tol)
}

describe(`YOLO arm fixtures (Octave ${fixture.octaveVersion})`, () => {
  it("uses the scene's camera and arm", () => {
    closeVec(fixture.K.flat(), [500, 0, 320, 0, 500, 240, 0, 0, 1], 0)
    closeVec(fixture.Tsc.flat(), scene.camera.Tsc.flat(), 0)
    closeVec(fixture.lengths, scene.arm.lengths, 0)
  })

  it.each(fixture.planar2r.map((c) => [`(${c.x}, ${c.y})`, c] as const))(
    "2R inverse kinematics of Figure 6.1 at %s",
    (_, c) => {
      const s = planar2rIK(c.L1, c.L2, c.x, c.y)
      expect(s !== null).toBe(c.reachable)
      if (!s) return
      close(s.beta, c.beta!)
      close(s.alpha, c.alpha!)
      close(s.gamma, c.gamma!)
      closeVec([s.righty.theta1, s.righty.theta2], c.righty!)
      closeVec([s.lefty.theta1, s.lefty.theta2], c.lefty!)
    }
  )

  it.each(fixture.detections.map((c) => [c.name, c] as const))(
    "back-projects the %s box and reaches the point",
    (_, c) => {
      const center = boxCenter(c.box)
      closeVec(center, c.pixel)
      const ray = pixelRay(kInv, fixture.Tsc, center)
      closeVec(ray.directionCamera, c.rayCamera)
      closeVec(ray.direction, c.raySpace)
      const hit = intersectPlaneZ(ray, c.height)!
      close(hit.t, c.t)
      closeVec(hit.point, c.point)
      const phi = Math.atan2(hit.point[1], hit.point[0])
      close(phi, c.phi)
      const ik = rrrpIK(arm, hit.point, phi)
      closeVec(ik.wrist, c.wrist)
      close(ik.d4, c.d4)
      expect(ik.planar !== null).toBe(c.planar.reachable)
      expect(ik.solutions.map((s) => s.elbow)).toEqual(
        c.solutions.map((s) => s.elbow)
      )
      ik.solutions.forEach((s, i) => {
        closeVec(s.joints, c.solutions[i]!.joints)
        closeVec(rrrpFK(arm, s.joints).flat(), c.solutions[i]!.T.flat())
        // The tool reaches the back-projected point.
        const t = rrrpFK(arm, s.joints)
        closeVec([t[0][3], t[1][3], t[2][3]], hit.point)
      })
      if (c.ikinSpace) {
        // Newton-Raphson (IKinSpace) lands on the analytic righty solution.
        expect(c.ikinSpace.success).toBe(true)
        expect(c.ikinSpace.matches).toBe("righty")
        closeVec(ik.solutions[0]!.joints, c.ikinSpace.joints, 1e-8)
      }
    }
  )
})

describe("the published Python run agrees with the TypeScript math", () => {
  const k = intrinsicInverse([
    [scene.camera.f, 0, scene.camera.cx],
    [0, scene.camera.f, scene.camera.cy],
    [0, 0, 1],
  ])
  it.each(scene.detections.map((d) => [d.name, d] as const))("%s", (_, d) => {
    const truth = scene.objects.find((o) => o.name === d.match)
    if (truth) close(boxIoU(d.box, truth.box), d.iou!)
    if (d.height === null) return
    const ray = pixelRay(k, scene.camera.Tsc, boxCenter(d.box))
    closeVec(boxCenter(d.box), d.pixel!)
    closeVec(ray.directionCamera, d.rayCamera!)
    closeVec(ray.direction, d.raySpace!)
    const hit = intersectPlaneZ(ray, d.height)!
    close(hit.t, d.t!)
    closeVec(hit.point, d.point!)
    if (truth) {
      const e = hit.point.map((x, i) => x - truth.graspPoint[i]!)
      close(Math.hypot(...e), d.error!)
    }
    const ik = rrrpIK(scene.arm, hit.point, d.phi!)
    close(Math.atan2(hit.point[1], hit.point[0]), d.phi!)
    expect(ik.solutions.length).toBe(d.solutions!.length)
    ik.solutions.forEach((s, i) => {
      expect(s.elbow).toBe(d.solutions![i]!.elbow)
      closeVec(s.joints, d.solutions![i]!.theta)
    })
  })
})

describe("box helpers", () => {
  it("computes IoU from the overlap", () => {
    close(boxIoU([0, 0, 2, 2], [1, 1, 3, 3]), 1 / 7)
    close(boxIoU([0, 0, 2, 2], [0, 0, 2, 2]), 1)
    close(boxIoU([0, 0, 1, 1], [2, 2, 3, 3]), 0)
    closeVec(boxCenter([147.45, 298.77, 217.87, 373.27]), [182.66, 336.02])
  })
})

/** Every number that content/lessons/yolo-robot-arm.mdx quotes, at the precision it quotes. */
describe("values quoted in the YOLO arm lesson", () => {
  const DEG = Math.PI / 180
  /** Rounded text as the lesson prints it; tiny negatives print as 0. */
  const fixed = (x: number, digits: number) =>
    (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)
  const fixedVec = (v: readonly number[], digits: number) =>
    v.map((x) => fixed(x, digits))
  const det = (name: string) => scene.detections.find((d) => d.name === name)!
  const obj = (name: string) => scene.objects.find((o) => o.name === name)!
  const backProject = (box: Box, height: number) => {
    const ray = pixelRay(kInv, fixture.Tsc, boxCenter(box))
    return { ray, hit: intersectPlaneZ(ray, height)! }
  }
  const errorMm = (p: Vec3, q: Vec3) =>
    Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * 1000
  /** Boxes left by Ultralytics' confidence filter, which keeps conf > threshold. */
  const kept = (threshold: number) =>
    scene.detections.filter((d) => d.conf > threshold).map((d) => d.name)

  it("states the camera, the objects and the arm", () => {
    expect(fixture.Tsc.slice(0, 3).map((row) => fixedVec(row, 4))).toEqual([
      ["0.0000", "-0.7660", "0.6428", "0.0000"],
      ["-1.0000", "0.0000", "0.0000", "0.0000"],
      ["0.0000", "-0.6428", "-0.7660", "0.6000"],
    ])
    const worst = Math.max(...scene.projectionCheck.map((c) => c.error))
    expect(scene.projectionCheck).toHaveLength(6)
    expect(fixed(worst, 2)).toBe("0.14")
    const table: [string, string, number, Vec3][] = [
      ["apple", "apple", 47, [0.32, 0.17, 0.04]],
      ["orange", "orange", 49, [0.46, 0.03, 0.042]],
      ["banana", "banana", 46, [0.28, -0.16, 0.02]],
      ["cup", "cup", 41, [0.5, -0.19, 0.045]],
      ["ball", "sports ball", 32, [0.24, 0.05, 0.033]],
      ["bottle", "bottle", 39, [0.74, 0.27, 0.07]],
    ]
    for (const [name, coco, cls, point] of table) {
      expect(obj(name).coco).toBe(coco)
      closeVec(obj(name).graspPoint, point)
      expect(det(coco).cls).toBe(cls)
      expect(det(coco).match).toBe(name)
      close(det(coco).height!, point[2])
    }
    close(arm.lengths[0] + arm.lengths[1] + arm.lengths[2], 0.66)
    close(arm.lengths[0] + arm.lengths[1], 0.54)
    close(arm.toolHeight, 0.17)
  })

  it("quotes the detections table and the apple's IoU", () => {
    const rows: [string, number, Box, string][] = [
      ["apple", 0.8219, [147.45, 298.77, 217.87, 373.27], "0.790"],
      ["sports ball", 0.81, [242.3, 364.87, 305.64, 432.86], "0.759"],
      ["banana", 0.8026, [356.65, 315.83, 488.03, 476.26], "0.961"],
      ["cup", 0.5039, [409.39, 181.92, 482.18, 262.84], "0.896"],
      ["orange", 0.4435, [262.7, 215.27, 327.95, 282.53], "0.759"],
      ["bottle", 0.3038, [137.8, 37.43, 191.85, 154.3], "0.986"],
    ]
    expect(scene.detections.map((d) => d.name)).toEqual(rows.map((r) => r[0]))
    for (const [name, conf, box, iou] of rows) {
      expect(det(name).conf).toBe(conf)
      expect(det(name).box).toEqual(box)
      expect(fixed(det(name).iou!, 3)).toBe(iou)
    }
    // The apple's IoU by hand: overlap 64.87 x 64, areas 70.42 x 74.50 and 65 x 64.
    const yolo = det("apple").box
    const truth = obj("apple").box
    expect(truth).toEqual([153, 299, 218, 363])
    const overlap =
      (Math.min(yolo[2], truth[2]) - Math.max(yolo[0], truth[0])) *
      (Math.min(yolo[3], truth[3]) - Math.max(yolo[1], truth[1]))
    expect(fixed(overlap, 2)).toBe("4151.68")
    expect(fixed((yolo[2] - yolo[0]) * (yolo[3] - yolo[1]), 2)).toBe("5246.29")
    expect((truth[2] - truth[0]) * (truth[3] - truth[1])).toBe(4160)
    expect(fixed(overlap / (5246.29 + 4160 - overlap), 3)).toBe("0.790")
    // The same by hand, with the rounded numbers the lesson prints.
    expect(fixed(5246.29 + 4160 - 4151.68, 2)).toBe("5254.61")
    expect(fixed(4151.68 / 5254.61, 3)).toBe("0.790")
    // Shadows keep the IoU of the apple, the ball and the orange at 0.76 to 0.79.
    for (const name of ["apple", "sports ball", "orange"]) {
      expect(["0.76", "0.77", "0.78", "0.79"]).toContain(
        fixed(det(name).iou!, 2)
      )
    }
  })

  it("counts the boxes each confidence threshold keeps", () => {
    expect(kept(0.05)).toHaveLength(6)
    expect(kept(0.25)).toHaveLength(6)
    const four = ["apple", "sports ball", "banana", "cup"]
    expect(kept(0.45)).toEqual(four)
    expect(kept(0.5)).toEqual(four)
    expect(kept(0.55)).toEqual(["apple", "sports ball", "banana"])
  })

  it("back-projects the apple's box to the table", () => {
    const { ray, hit } = backProject(det("apple").box, 0.04)
    expect(fixedVec(boxCenter(det("apple").box), 3)).toEqual([
      "182.660",
      "336.020",
    ])
    expect(fixedVec(ray.directionCamera, 5)).toEqual([
      "-0.27468",
      "0.19204",
      "1.00000",
    ])
    expect(fixedVec(ray.direction, 5)).toEqual([
      "0.49568",
      "0.27468",
      "-0.88949",
    ])
    expect(fixed(hit.t, 4)).toBe("0.6296")
    expect(fixedVec(hit.point, 4)).toEqual(["0.3121", "0.1729", "0.0400"])
    const truth = obj("apple").graspPoint
    expect(fixed(errorMm(hit.point, truth), 1)).toBe("8.5")
    // The shadow moves the box center left and down in the image, the point
    // toward the camera and toward +y_s.
    const center = boxCenter(det("apple").box)
    expect(center[0]).toBeLessThan(obj("apple").graspPixel[0])
    expect(center[1]).toBeGreaterThan(obj("apple").graspPixel[1])
    expect(hit.point[0]).toBeLessThan(truth[0])
    expect(hit.point[1]).toBeGreaterThan(truth[1])
  })

  it("quotes each object's error and the reasons for the large ones", () => {
    const quoted: [string, string][] = [
      ["sports ball", "7.6"],
      ["orange", "10.0"],
      ["cup", "2.2"],
      ["banana", "53.0"],
      ["bottle", "49.9"],
    ]
    for (const [name, mm] of quoted) {
      const d = det(name)
      const { hit } = backProject(d.box, d.height!)
      expect(fixed(errorMm(hit.point, obj(d.match!).graspPoint), 1)).toBe(mm)
    }
    // The bottle's box includes the neck: its center sits above the grasp
    // pixel, so the point lands farther from the arm than the bottle.
    const bottle = det("bottle")
    expect(boxCenter(bottle.box)[1]).toBeLessThan(obj("bottle").graspPixel[1])
    const { hit } = backProject(bottle.box, 0.07)
    const truth = obj("bottle").graspPoint
    expect(Math.hypot(hit.point[0], hit.point[1])).toBeGreaterThan(
      Math.hypot(truth[0], truth[1])
    )
  })

  it("moves the apple's point along the ray when h is 0", () => {
    const at4cm = backProject(det("apple").box, 0.04).hit.point
    const { hit } = backProject(det("apple").box, 0)
    expect(fixed(hit.t, 4)).toBe("0.6745")
    expect(fixedVec(hit.point, 4)).toEqual(["0.3344", "0.1853", "0.0000"])
    // Question 4 by hand, from the rounded d the lesson prints.
    expect(fixed(0.6 / 0.88949, 5)).toBe("0.67454")
    expect(fixed(0.67454 * 0.49568, 4)).toBe("0.3344")
    expect(fixed(0.67454 * 0.27468, 4)).toBe("0.1853")
    const shift = Math.hypot(hit.point[0] - at4cm[0], hit.point[1] - at4cm[1])
    expect(fixed(shift * 1000, 1)).toBe("25.5")
    expect(fixed(errorMm(hit.point, obj("apple").graspPoint), 1)).toBe("45.2")
  })

  it("solves the apple's inverse kinematics", () => {
    const { hit } = backProject(det("apple").box, 0.04)
    const phi = Math.atan2(hit.point[1], hit.point[0])
    const ik = rrrpIK(arm, hit.point, phi)
    expect(fixed(phi / DEG, 2)).toBe("28.99")
    expect(fixedVec(ik.wrist, 4)).toEqual(["0.2071", "0.1148"])
    expect(fixed(Math.hypot(...ik.wrist), 4)).toBe("0.2368")
    const p = ik.planar!
    expect(
      fixedVec(
        [p.beta, p.alpha, p.gamma].map((a) => a / DEG),
        2
      )
    ).toEqual(["50.53", "51.49", "28.99"])
    // Question 7: with phi = atan2(y, x) the wrist lies on the same line, so gamma = phi.
    close(p.gamma, phi)
    const [righty, lefty] = ik.solutions
    expect(righty!.elbow).toBe("righty")
    expect(lefty!.elbow).toBe("lefty")
    const shown = (j: RrrpJoints) => [
      ...fixedVec(
        j.slice(0, 3).map((a) => a / DEG),
        2
      ),
      fixed(j[3], 2),
    ]
    expect(shown(righty!.joints)).toEqual([
      "-22.49",
      "129.47",
      "-77.98",
      "0.13",
    ])
    expect(shown(lefty!.joints)).toEqual(["80.48", "-129.47", "77.98", "0.13"])
    expect(fixed(righty!.joints[3], 4)).toBe("0.1300")
    // Question 6: theta1 differs by 2 alpha between the two solutions.
    expect(fixed((2 * p.alpha) / DEG, 2)).toBe("102.97")
    expect(fixed((lefty!.joints[0] - righty!.joints[0]) / DEG, 2)).toBe(
      "102.97"
    )
    // Both solutions put the tool on p up to rounding.
    for (const s of ik.solutions) {
      const t = rrrpFK(arm, s.joints)
      const gap = Math.hypot(
        t[0][3] - hit.point[0],
        t[1][3] - hit.point[1],
        t[2][3] - hit.point[2]
      )
      expect(gap).toBeLessThan(1e-15)
    }
  })

  it("finds no solution for the bottle at any tool yaw", () => {
    const { hit } = backProject(det("bottle").box, 0.07)
    expect(fixedVec(hit.point, 4)).toEqual(["0.7881", "0.2832", "0.0700"])
    const phi = Math.atan2(hit.point[1], hit.point[0])
    const ik = rrrpIK(arm, hit.point, phi)
    expect(fixed(Math.hypot(...ik.wrist), 4)).toBe("0.7175")
    expect(ik.solutions).toHaveLength(0)
    // Question 5: |w| >= |p| - L3 = 0.7175 > L1 + L2 for every yaw.
    const reach = Math.hypot(hit.point[0], hit.point[1])
    expect(fixed(reach, 4)).toBe("0.8375")
    // Question 5 by hand: the point to 5 decimals gives the same distance.
    expect(fixedVec(hit.point, 5).slice(0, 2)).toEqual(["0.78815", "0.28323"])
    expect(fixed(Math.hypot(0.78815, 0.28323), 4)).toBe("0.8375")
    expect(fixed(reach - arm.lengths[2], 4)).toBe("0.7175")
    for (let deg = -180; deg <= 180; deg += 1) {
      expect(rrrpIK(arm, hit.point, deg * DEG).solutions).toHaveLength(0)
    }
  })

  it("reaches the cup up to a tool yaw of 65 degrees (step 6)", () => {
    const { hit } = backProject(det("cup").box, det("cup").height!)
    const phi = Math.atan2(hit.point[1], hit.point[0])
    expect(fixed(phi / DEG, 1)).toBe("-20.6")
    for (const deg of [0, 30, 65]) {
      expect(rrrpIK(arm, hit.point, deg * DEG).solutions).toHaveLength(2)
    }
    expect(rrrpIK(arm, hit.point, 66 * DEG).solutions).toHaveLength(0)
  })

  it("answers check questions 1 and 2", () => {
    expect(fixed(boxIoU([0, 0, 2, 2], [1, 1, 3, 3]), 3)).toBe("0.143")
    // Question 2: greedy NMS with IoU threshold 0.5.
    const scores: Record<string, number> = { A: 0.9, B: 0.8, C: 0.7 }
    const iou: Record<string, number> = { AB: 0.6, AC: 0.3, BC: 0.55 }
    const pairIoU = (a: string, b: string) => iou[[a, b].sort().join("")]!
    let left = Object.keys(scores).sort((a, b) => scores[b]! - scores[a]!)
    const result: string[] = []
    while (left.length > 0) {
      const best = left[0]!
      result.push(best)
      left = left.slice(1).filter((b) => pairIoU(best, b) <= 0.5)
    }
    expect(result).toEqual(["A", "C"])
  })

  it("checks the YOLO output sizes the lesson works out", () => {
    // YOLO v1 on PASCAL VOC: S = 7, B = 2, C = 20.
    expect(7 * 7 * (2 * 5 + 20)).toBe(1470)
    expect(7 * 7 * 2).toBe(98)
    // YOLO26 at 640 x 640 with strides 8, 16 and 32.
    expect((640 / 8) ** 2 + (640 / 16) ** 2 + (640 / 32) ** 2).toBe(8400)
  })
})
