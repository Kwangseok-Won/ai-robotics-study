import {
  floorCameraPose,
  intrinsicInverse,
  intrinsicMatrix,
  intersectPlaneZ,
  pixelRay,
  projectPoint,
} from "@workspace/kinematics/camera"
import {
  kalmanDefault,
  kalmanUpdate,
} from "@workspace/kinematics/kalman-filter"
import { gate95, innovationDistance } from "@workspace/kinematics/mahalanobis"
import { warehousePath } from "@workspace/kinematics/opennav"
import {
  corridorDefault,
  corridorUpdate,
} from "@workspace/kinematics/particle-filter"
import {
  fieldCenterX,
  fieldGoalX,
  fieldRadius,
  traceField,
} from "@workspace/kinematics/potential-field"
import {
  laserOrigin,
  lidarScan,
  scanAngles,
  wallX,
} from "@workspace/kinematics/rviz-gazebo"
import {
  FRONT_OVERHANG,
  HALF_WIDTH,
  REAR_OVERHANG,
  WHEELBASE,
  pursuitCurvature,
  steerFor,
  toCar,
} from "@workspace/kinematics/pure-pursuit"
import { slamDefault, slamUpdate } from "@workspace/kinematics/slam"
import type { Experiment, Point, Stroke, Tone } from "./spatial-types"

function line(tone: Tone, ...points: Point[]): Stroke {
  return { tone, points }
}

function wireBox(
  tone: Tone,
  [left, bottom]: [number, number],
  [right, top]: [number, number],
  height: number
): Stroke[] {
  const corners = [
    [left, bottom],
    [right, bottom],
    [right, top],
    [left, top],
  ] as const
  const rim = (z: number) =>
    line(tone, ...[...corners, corners[0]].map(([x, y]): Point => [x, y, z]))
  return [
    rim(0),
    rim(height),
    ...corners.map(([x, y]) => line(tone, [x, y, 0], [x, y, height])),
  ]
}

function loop(tone: Tone, point: (c: number, s: number) => Point): Stroke {
  return {
    tone,
    points: Array.from({ length: 65 }, (_, i) => {
      const angle = (i * Math.PI) / 32
      return point(Math.cos(angle), Math.sin(angle))
    }),
  }
}

function floor(left: number, right: number, halfWidth: number): Stroke {
  return line(
    "slate",
    [left, -halfWidth, 0],
    [right, -halfWidth, 0],
    [right, halfWidth, 0],
    [left, halfWidth, 0],
    [left, -halfWidth, 0]
  )
}

const K = intrinsicMatrix({ fx: 500, fy: 500, cx: 320, cy: 240 })
const appleRay = pixelRay(
  intrinsicInverse(K),
  floorCameraPose([0, 0, 0.6], 0, (50 * Math.PI) / 180),
  [(147.45 + 217.87) / 2, (298.77 + 373.27) / 2]
)

export const sensing = {
  autoware: {
    title: "같은 목표점을 보는 차의 방향",
    target: "지도에 고정된 목표점",
    control: "지도에서 본 차의 방향",
    unit: "°",
    min: -40,
    max: 40,
    step: 5,
    initial: 0,
    presets: [-30, 0, 30],
    at(degrees) {
      const phi = (degrees * Math.PI) / 180
      const goal = [8, 0] as const
      const pose = { x: 0, y: 0, phi }
      const [ahead, left] = toCar(pose, goal)
      const curvature = pursuitCurvature(ahead, left)
      const steer = (steerFor(curvature) * 180) / Math.PI
      // From metres ahead and to the left of the rear axle to the map.
      const place = (x: number, y: number, z = 0): Point => [
        x * Math.cos(phi) - y * Math.sin(phi),
        x * Math.sin(phi) + y * Math.cos(phi),
        z,
      ]
      const front = WHEELBASE + FRONT_OVERHANG
      const corners = [
        [-REAR_OVERHANG, -HALF_WIDTH],
        [front, -HALF_WIDTH],
        [front, HALF_WIDTH],
        [-REAR_OVERHANG, HALF_WIDTH],
      ] as const
      const rim = (z: number) =>
        line(
          "blue",
          ...[...corners, corners[0]].map(([x, y]) => place(x, y, z))
        )
      // The circle leaves the rear axle along the heading and meets the goal.
      const turn = 2 * Math.atan2(left, ahead)
      const arc = Array.from({ length: 25 }, (_, i): Point => {
        const part = (turn * i) / 24
        return Math.abs(turn) < 1e-9
          ? place((ahead * i) / 24, 0)
          : place(Math.sin(part) / curvature, (1 - Math.cos(part)) / curvature)
      })
      const sideways = (value: number, digits: number) =>
        Math.abs(value) < 1e-9
          ? null
          : `${value > 0 ? "왼쪽" : "오른쪽"} ${Math.abs(value).toFixed(digits)}`
      const aside = sideways(left, 2)
      const wheel = sideways(steer, 1)
      return {
        center: [3.6, 0, 0.9],
        radius: 6,
        focus: [goal[0], goal[1], 0],
        dots: [
          { at: [0, 0, 0], tone: "violet" },
          { at: place(ahead, 0), tone: "red", kind: "point" },
        ],
        strokes: [
          rim(0),
          rim(2.5),
          ...corners.map(([x, y]) =>
            line("blue", place(x, y), place(x, y, 2.5))
          ),
          line("slate", place(0, 0), place(8, 0)),
          line("red", place(ahead, 0), [goal[0], goal[1], 0]),
          line("teal", ...arc),
        ],
        result: `목표점은 앞 ${ahead.toFixed(2)} m, ${aside ? `${aside} m` : "정면"} · 앞바퀴 ${wheel ? `${wheel}°` : "0°"}`,
      }
    },
  },
  opennav: {
    title: "선반과 카트를 돌아가는 11 m 경로",
    target: "로봇 중심을 바닥에 투영한 점",
    control: "경로에서 이동한 거리",
    unit: "m",
    min: 0,
    max: 11,
    step: 1,
    initial: 0,
    presets: [0, 5, 11],
    at(distance) {
      // Each segment joins the centers of two adjacent 1 m cells.
      const path = warehousePath(true).map(([x, y]): Point => [x, y, 0])
      const focus = path[distance]!
      return {
        center: [5, 3.5, 0.75],
        radius: 6.2,
        focus,
        dots: path
          .filter((p) => p !== focus)
          .map((at) => ({
            at,
            tone: "teal",
            kind: "point",
          })),
        strokes: [
          line(
            "slate",
            [0, 0, 0],
            [10, 0, 0],
            [10, 7, 0],
            [0, 7, 0],
            [0, 0, 0]
          ),
          ...wireBox("blue", [4, 2], [6, 5], 1.5),
          ...wireBox("red", [4, 5], [5, 6], 0.75),
          line("teal", ...path),
        ],
        result: `위치 (${focus[0]}, ${focus[1]}) m · 남은 경로 ${path.length - 1 - distance} m`,
      }
    },
  },
  "rviz-gazebo": {
    title: "같은 벽을 향하는 다섯 광선",
    target: "선택한 광선과 벽의 교점",
    control: "광선 방향",
    unit: "°",
    min: scanAngles[0],
    max: scanAngles[4],
    step: 15,
    initial: 0,
    presets: [-30, 0, 30],
    at(angle) {
      const origin = laserOrigin(1)
      const rays = lidarScan(1)
      const ray = rays.find((r) => r.angleDeg === angle)!
      const coordinates = ray.world.map((v) => Number(v.toFixed(4))).join(", ")
      // Draw the actual 0.60 × 0.45 × 0.30 m body and laser mount. Crop
      // the wall face to the central four metres around the scan fan.
      return {
        center: [2.6, 1, 0.65],
        radius: 2.6,
        focus: ray.world,
        dots: [
          { at: origin, tone: "violet" },
          ...rays
            .filter((r) => r !== ray)
            .map((r) => ({
              at: r.world,
              tone: "teal" as const,
              kind: "point" as const,
            })),
        ],
        strokes: [
          line(
            "slate",
            [wallX, -1, 0],
            [wallX, 3, 0],
            [wallX, 3, 1.5],
            [wallX, -1, 1.5],
            [wallX, -1, 0]
          ),
          ...wireBox("blue", [0.7, 0.775], [1.3, 1.225], 0.3),
          line("violet", [origin[0], origin[1], 0.3], origin),
          ...rays.map((r) => line(r === ray ? "red" : "teal", origin, r.world)),
        ],
        result: `거리 ${ray.range.toFixed(4)} m · 월드 교점 (${coordinates}) m`,
      }
    },
  },
  "robot-vision": {
    title: "깊이에 따라 달라지는 이미지 좌표",
    target: "정육면체의 왼쪽 위 꼭짓점",
    control: "카메라에서 잰 깊이",
    unit: "m",
    min: 1.5,
    max: 4,
    step: 0.1,
    initial: 2,
    presets: [1.5, 2, 4],
    at(depth) {
      const camera: [number, number, number] = [0, 0, 0.8]
      const focus: [number, number, number] = [depth, 0.25, 0.5]
      const {
        pixel: [u, v],
        normalized: [x, y],
      } = projectPoint(K, floorCameraPose(camera, 0, 0), focus)
      // Optical axes are south, down and east. The image plane is 1 m ahead.
      const face = (e: number) =>
        line(
          "slate",
          [e, -0.25, 0],
          [e, 0.25, 0],
          [e, 0.25, 0.5],
          [e, -0.25, 0.5],
          [e, -0.25, 0]
        )
      return {
        center: [2.25, 0, 0.4],
        radius: 2.4,
        focus,
        dots: [
          { at: camera, tone: "slate", kind: "camera" },
          { at: [1, -x, 0.8 - y], tone: "blue" },
        ],
        strokes: [
          face(depth),
          face(depth + 0.5),
          ...[-0.25, 0.25].flatMap((n) =>
            [0, 0.5].map((h) =>
              line("slate", [depth, n, h], [depth + 0.5, n, h])
            )
          ),
          line(
            "blue",
            [1, -0.64, 0.32],
            [1, 0.64, 0.32],
            [1, 0.64, 1.28],
            [1, -0.64, 1.28],
            [1, -0.64, 0.32]
          ),
          line("slate", camera, [1, 0, 0.8]),
          line("teal", focus, camera),
        ],
        result: `이미지 좌표 (${u.toFixed(2)}, ${v.toFixed(2)}) px · 이미지 중심 (320, 240) px`,
      }
    },
  },
  "yolo-robot-arm": {
    title: "검출 상자에서 사과 중심 찾기",
    target: "사과 중심 추정점",
    control: "사과 중심의 가정 높이",
    unit: "m",
    min: 0,
    max: 0.2,
    step: 0.01,
    initial: 0.04,
    presets: [0, 0.04, 0.2],
    at(height) {
      const { point } = intersectPlaneZ(appleRay, height)!
      const [x, y] = point
      const error = Math.hypot(x - 0.32, y - 0.17, height - 0.04)
      return {
        center: [0.24, 0.13, 0.25],
        radius: 0.5,
        focus: point,
        dots: [{ at: appleRay.origin, tone: "slate", kind: "camera" }],
        strokes: [
          line(
            "slate",
            [0, -0.1, 0],
            [0.55, -0.1, 0],
            [0.55, 0.4, 0],
            [0, 0.4, 0],
            [0, -0.1, 0]
          ),
          line(
            "blue",
            [0.15, 0.04, height],
            [0.45, 0.04, height],
            [0.45, 0.31, height],
            [0.15, 0.31, height],
            [0.15, 0.04, height]
          ),
          line("teal", appleRay.origin, intersectPlaneZ(appleRay, 0)!.point),
          loop("red", (c, s) => [0.32 + 0.04 * c, 0.17 + 0.04 * s, 0.04]),
        ],
        result: `동쪽 ${x.toFixed(4)} m · 북쪽 ${y.toFixed(4)} m · 오차 ${(1000 * error).toFixed(1)} mm`,
      }
    },
  },
  "kalman-filter": {
    title: "측정과 예측 사이의 로봇 위치",
    target: "보정한 로봇 위치",
    control: "센서 오차의 표준편차",
    unit: "m",
    min: 0.1,
    max: 2.5,
    step: 0.1,
    initial: 0.5,
    presets: [0.5, 1, 2.5],
    at(rStd) {
      const { mu, kf } = kalmanUpdate({ ...kalmanDefault, rStd })
      const sd = Math.sqrt(kf.variance)
      const z = kalmanDefault.z
      return {
        center: [3.5, 0, 0],
        radius: 1.7,
        focus: [kf.mean, 0, 0],
        dots: [],
        strokes: [
          floor(2, 5, 0.6),
          line("blue", [z, -0.6, 0], [z, 0.6, 0]),
          line("red", [mu, -0.6, 0], [mu, 0.6, 0]),
          line("teal", [kf.mean - sd, 0, 0], [kf.mean + sd, 0, 0]),
        ],
        result: `Kalman gain ${kf.gain.toFixed(3)} · 위치 ${kf.mean.toFixed(3)} m · 보정 후 표준편차 ${sd.toFixed(3)} m`,
      }
    },
  },
  mahalanobis: {
    title: "두 관측과 95% 오차 타원",
    target: "오차 타원의 동쪽 끝",
    control: "상관계수",
    unit: "",
    min: -0.9,
    max: 0.9,
    step: 0.1,
    initial: 0.8,
    presets: [-0.8, 0, 0.8],
    at(rho) {
      const a = innovationDistance(0.4, 0.2, rho, 1)
      const b = innovationDistance(0.4, -0.2, rho, 1)
      // Map the whitened 95% circle back with the covariance's Cholesky factor.
      const radius = Math.sqrt(gate95)
      const boundary = (c: number, s: number): Point => [
        2 + radius * a.sx * c,
        1 + radius * a.sy * (rho * c + Math.sqrt(1 - rho * rho) * s),
        0,
      ]
      const report = (d: typeof a) =>
        `${d.squared.toFixed(2)} (${d.inside ? "유지" : "제외"})`
      return {
        center: [2, 1, 0],
        radius: 1.14,
        focus: boundary(1, 0),
        dots: [
          { at: [2, 1, 0], tone: "slate" },
          { at: [2.4, 1.2, 0], tone: "blue" },
          { at: [2.4, 0.8, 0], tone: "red" },
        ],
        strokes: [
          loop("teal", boundary),
          line("blue", [2, 1, 0], [2.4, 1.2, 0]),
          line("red", [2, 1, 0], [2.4, 0.8, 0]),
        ],
        result: `거리 제곱의 한계 ${gate95.toFixed(2)} · A ${report(a)} · B ${report(b)}`,
      }
    },
  },
  "particle-filter": {
    title: "복도에서 두 거리로 위치 좁히기",
    target: "파티클 위치의 가중 평균",
    control: "왼쪽 벽까지 잰 거리",
    unit: "m",
    min: 2,
    max: 8,
    step: 0.1,
    initial: 3,
    presets: [3, 5, 7],
    at(wallRange) {
      const { x, weights, mean } = corridorUpdate({
        ...corridorDefault,
        wall: true,
        wallRange,
      })
      const peak = Math.max(...weights)
      const modes = x.filter((_, i) => peak - weights[i]! < 1e-12)
      return {
        center: [5, 0, 0],
        radius: 5.25,
        focus: [mean, 0, 0],
        dots: x.map((e) => ({
          at: [e, 0, 0],
          tone: modes.includes(e) ? "violet" : "slate",
        })),
        strokes: [
          floor(0, 10, 1),
          line("blue", [5, -1, 0], [5, 1, 0]),
          ...modes.map((e) => line("violet", [e, -0.8, 0], [e, 0.8, 0])),
        ],
        result: `최대 가중치 ${(100 * peak).toFixed(2)}% (${modes.join(", ")} m) · 가중 평균 ${mean.toFixed(2)} m`,
      }
    },
  },
  slam: {
    title: "랜드마크 A만 다시 보고 B까지 보정하기",
    target: "랜드마크 B의 추정 위치",
    control: "A까지 잰 거리",
    unit: "m",
    min: 2,
    max: 6,
    step: 0.1,
    initial: 3,
    presets: [3, 4, 5],
    at(z) {
      const { mean, prior } = slamUpdate({ ...slamDefault, z })
      const robot: Point = [mean[0]!, 0, 0]
      const a: Point = [mean[1]!, 0, 0]
      return {
        center: [5, 0, 0],
        radius: 4.65,
        focus: [mean[2]!, 0, 0],
        dots: [
          { at: robot, tone: "blue", kind: "robot" },
          { at: a, tone: "teal", kind: "box" },
        ],
        strokes: [
          floor(0.5, 9.5, 0.8),
          ...prior.map((e) => line("slate", [e, -0.65, 0], [e, 0.65, 0])),
          line("teal", robot, a),
        ],
        result: `보정 후 위치 · 로봇 ${robot[0].toFixed(2)} m · A ${a[0].toFixed(2)} m · B ${mean[2]!.toFixed(2)} m`,
      }
    },
  },
  "virtual-potential-fields": {
    title: "장애물 사이에서 멈추는 점 로봇",
    target: "계산을 마쳤을 때의 위치",
    control: "두 원 사이의 폭",
    unit: "m",
    min: 0.6,
    max: 1.8,
    step: 0.1,
    initial: 0.6,
    presets: [0.6, 1.2, 1.8],
    at(gap) {
      const { points, status } = traceField(gap, 0)
      const [x, y] = points[points.length - 1]!
      const focus: Point = [x, y, 0]
      const start: Point = [1, 0, 0]
      const outcome = {
        goal: "목표 도달",
        stalled: "도중에 멈춤",
        limit: "계산 횟수 도달",
      }
      return {
        center: [4.55, 0, 0],
        radius: 3.75,
        focus,
        dots: [
          { at: start, tone: "blue", kind: "robot" },
          { at: [fieldGoalX, 0, 0], tone: "violet" },
        ],
        // Symmetry keeps every step on the centerline.
        strokes: [
          ...[-1, 1].map((sign) =>
            loop("red", (c, s) => [
              fieldCenterX + fieldRadius * c,
              sign * (fieldRadius + gap / 2) + fieldRadius * s,
              0,
            ])
          ),
          line("teal", start, focus),
        ],
        result: `${outcome[status]} · ${points.length - 1}단계 · 동쪽 ${x.toFixed(3)} m · 목표까지 ${Math.hypot(fieldGoalX - x, y).toFixed(3)} m`,
      }
    },
  },
} satisfies Record<string, Experiment>
