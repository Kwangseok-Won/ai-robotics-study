import { velocityEllipse } from "@workspace/kinematics/velocity-ellipse"
import { armStatics } from "@workspace/kinematics/arm-statics"
import { twistJacobians } from "@workspace/kinematics/twist-jacobians"
import { urdfPose } from "@workspace/kinematics/urdf"
import { bodyPoe } from "@workspace/kinematics/body-poe"
import {
  armDiskClearance,
  CSPACE_K,
  CSPACE_OBSTACLES,
  gridDelta,
  TWO_LINK_ARM,
  twoLinkPoints,
} from "@workspace/kinematics/cspace"
import {
  cylindricalToCartesian,
  cylindricalVelocity,
} from "@workspace/kinematics/cylindrical"
import { rotAxisAngle } from "@workspace/kinematics/matrix-exp"
import { degToRad, planar3rJointPoints } from "@workspace/kinematics/planar3r"
import { polarPoint, sensorOrigin } from "@workspace/kinematics/polar"
import {
  sphericalToCartesian,
  sphericalVelocity,
} from "@workspace/kinematics/spherical"
import type { Dot, Experiment, Point, Stroke, Tone } from "./spatial-types"

const origin: Point = [0, 0, 0]
const azimuth = degToRad(60)
const turnRate = degToRad(30)

function fmt(n: number) {
  return (Math.abs(n) < 0.00005 ? 0 : n).toFixed(4)
}

function xy([x, y]: Point) {
  return `(${fmt(x)}, ${fmt(y)}) m`
}

function joint(at: Point): Dot {
  return { at, tone: "blue", kind: "joint" }
}

function link(...points: Point[]): Stroke {
  return { points, tone: "blue", kind: "link" }
}

function arc(
  tone: Tone,
  [x, y, z]: Point,
  radius: number,
  start = 0,
  sweep = 360
): Stroke {
  const count = Math.ceil(Math.abs(sweep) / 5)
  const points = Array.from({ length: count + 1 }, (_, i): Point => {
    const a = degToRad(start + (i / count) * sweep)
    return [x + radius * Math.cos(a), y + radius * Math.sin(a), z]
  })
  return { points, tone }
}

function planarArm(base: number, bend: number) {
  const { elbow, tip } = twoLinkPoints(
    degToRad(base),
    degToRad(bend),
    TWO_LINK_ARM
  )
  const center: Point = [...elbow, 0]
  const focus: Point = [...tip, 0]
  return {
    center,
    focus,
    strokes: [link(origin, center, focus)],
    dots: [joint(origin), joint(center)],
  }
}

// A 1 m rod makes the first column of the rotation in Example 3.12 visible.
const tilt = degToRad(30)
const axis: Point = [0, Math.cos(tilt), Math.sin(tilt)]
function rotatedTip(angle: number): Point {
  const r = rotAxisAngle([...axis], degToRad(angle))
  return [r[0][0], r[1][0], r[2][0]]
}
const tipPath = Array.from({ length: 73 }, (_, i) => rotatedTip(i * 5))

export const arms = {
  "forward-kinematics-3r": {
    title: "3R 로봇 팔의 끝점 궤적",
    target: "End-effector",
    control: "둘째 joint 각도",
    unit: "°",
    min: -180,
    max: 180,
    step: 1,
    initial: 45,
    presets: [-30, 45, 120],
    at(angle) {
      const points = planar3rJointPoints(
        [1, 0.8, 0.4],
        [degToRad(30), degToRad(angle), degToRad(-60)]
      ).map(([x, y]): Point => [x, y, 0])
      const center = points[1]!
      const focus = points[3]!
      // With joint 3 fixed, the last two links rotate as one rigid body.
      const reach = Math.hypot(focus[0] - center[0], focus[1] - center[1])
      return {
        center,
        radius: 1.1,
        focus,
        strokes: [link(...points), arc("teal", center, reach)],
        dots: points.slice(0, 3).map(joint),
        result: `끝점 ${xy(focus)} · 마지막 링크 방향 ${30 + angle - 60}°`,
      }
    },
  },
  "twist-jacobians": {
    title: "팔꿈치만 돌릴 때 펜이 향하는 접선",
    target: "펜",
    control: "J2 각도",
    min: -90,
    max: 90,
    unit: "°",
    step: 1,
    initial: 0,
    presets: [0, 45, 90, -90],
    at(angle) {
      const {
        elbow,
        tip,
        velocity: [vx, vy],
      } = twistJacobians(0, angle, 0, 1)
      const center: Point = [...elbow, 0]
      const focus: Point = [...tip, 0]
      const end: Point = [tip[0] + 0.5 * vx, tip[1] + 0.5 * vy, 0]
      return {
        center,
        radius: 1.25,
        focus,
        dots: [joint(origin), joint(center)],
        strokes: [
          link(origin, center, focus),
          arc("teal", center, 0.8, -90, 180),
          { tone: "amber", kind: "arrow", points: [focus, end] },
        ],
        result: `펜 속도 (${fmt(vx)}, ${fmt(vy)}) m/s · 화살표 0.4 m`,
      }
    },
  },
  "arm-statics": {
    title: "오른쪽 힘이 두 모터에 만드는 토크",
    target: "펜",
    control: "J2 각도",
    min: -90,
    max: 90,
    unit: "°",
    step: 1,
    initial: 0,
    presets: [0, 45, 90, -90],
    at(angle) {
      const { elbow, tip, torques } = armStatics(0, angle, 2, 0, 0)
      const center: Point = [...elbow, 0]
      const focus: Point = [...tip, 0]
      return {
        center,
        radius: 1.51,
        focus,
        dots: [joint(origin), joint(center)],
        strokes: [
          link(origin, center, focus),
          { tone: "teal", kind: "line", points: [[0, tip[1], 0], focus] },
          {
            tone: "amber",
            kind: "arrow",
            points: [focus, [tip[0] + 0.5, tip[1], 0]],
          },
        ],
        result: `오른쪽 2 N · J1 ${fmt(torques[0])} N·m · J2 ${fmt(torques[1])} N·m`,
      }
    },
  },
  manipulability: {
    title: "펜 끝에서 본 속도 타원",
    target: "펜",
    control: "J2 각도",
    min: 0,
    max: 180,
    unit: "°",
    step: 1,
    initial: 90,
    presets: [90, 0, 45, 135, 180],
    at(angle) {
      const { tip, point, major, minor, rank } = velocityEllipse(angle, 0)
      const center: Point = [1, 0, 0]
      const focus: Point = [...tip, 0]
      const curve: Point[] =
        rank === 1
          ? [
              [tip[0], -0.4 * major, 0],
              [tip[0], 0.4 * major, 0],
            ]
          : Array.from({ length: 73 }, (_, i): Point => {
              const t = degToRad(i * 5)
              const offset = ([a, b]: [number, number]) =>
                0.4 * (a * Math.cos(t) + b * Math.sin(t))
              return [tip[0] + offset(point[0]), tip[1] + offset(point[1]), 0]
            })
      return {
        center,
        radius: 1.62,
        focus,
        dots: [joint(origin), joint(center)],
        strokes: [
          link(origin, center, focus),
          { tone: "amber", kind: "line", points: curve },
        ],
        result: `랭크 ${rank} · 반축 ${fmt(major)}, ${fmt(minor)} m/s`,
      }
    },
  },
  urdf: {
    title: "위팔에 고정한 카메라와 손끝",
    target: "손끝",
    control: "J2 각도",
    unit: "°",
    min: -90,
    max: 90,
    step: 1,
    initial: 0,
    presets: [0, 45, 90, -90],
    at(angle) {
      const pose = urdfPose(0, angle)
      const center: Point = [...pose.elbow, 0]
      const focus: Point = [...pose.tip, 0]
      const mount: Point = [...pose.camera, 0]
      return {
        center,
        radius: 1.2,
        focus,
        strokes: [
          link(origin, center, focus),
          { tone: "violet", kind: "link", points: [[0.5, 0, 0], mount] },
          arc("teal", center, 0.8, -90, 180),
        ],
        dots: [
          joint(origin),
          joint(center),
          { at: mount, tone: "violet", kind: "camera" },
        ],
        result: `손끝 ${xy(focus)} · 카메라 ${xy(mount)}`,
      }
    },
  },
  "body-poe": {
    title: "둘째 joint를 중심으로 도는 End-effector",
    target: "End-effector",
    control: "둘째 joint 각도",
    unit: "°",
    min: -90,
    max: 90,
    step: 1,
    initial: 0,
    presets: [0, 45, 90, -90],
    at(angle) {
      const center: Point = [1, 0, 0]
      const a = degToRad(angle)
      const wrist: Point = [1 + 0.8 * Math.cos(a), 0.8 * Math.sin(a), 0]
      const [x, y] = bodyPoe([0, angle, 0]).body
      const focus: Point = [x, y, 0]
      const reach = Math.hypot(x - center[0], y - center[1])
      return {
        center,
        radius: 1.4,
        focus,
        strokes: [
          arc("teal", center, 1.2, -90, 180),
          link(origin, center, wrist, focus),
        ],
        dots: [
          joint(origin),
          joint(center),
          joint(wrist),
          { at: [2.2, 0, 0], tone: "violet" },
        ],
        result: `끝점 ${xy(focus)} · 둘째 joint에서 ${fmt(reach)} m`,
      }
    },
  },
  "matrix-exponential": {
    title: "기울어진 축과 회전행렬의 첫째 열",
    target: "막대 끝",
    control: "회전각",
    unit: "°",
    min: -180,
    max: 180,
    step: 1,
    initial: 30,
    presets: [-30, 0, 30],
    at(angle) {
      const focus = rotatedTip(angle)
      return {
        center: origin,
        radius: 1.05,
        focus,
        strokes: [
          { points: [origin, axis], tone: "violet", kind: "arrow" },
          { points: tipPath, tone: "slate" },
          link(origin, focus),
        ],
        dots: [joint(origin)],
        result: `회전행렬의 첫째 열 (${focus.map(fmt).join(", ")})`,
      }
    },
  },
  "configuration-space-topology": {
    title: "2R 로봇 팔과 원판 사이의 간격",
    target: "End-effector",
    control: "둘째 joint 각도",
    unit: "°",
    min: 0,
    max: 360,
    step: 1,
    initial: 0,
    presets: [0, 60, 360],
    at(angle) {
      const arm = planarArm(230, angle)
      const gaps = CSPACE_OBSTACLES.map((disk) =>
        armDiskClearance(degToRad(230), degToRad(angle), TWO_LINK_ARM, disk)
      )
      const gap = Math.min(...gaps)
      const nearest = CSPACE_OBSTACLES[gaps.indexOf(gap)]!
      for (const disk of CSPACE_OBSTACLES) {
        arm.strokes.push(
          arc(disk === nearest ? "red" : "slate", [disk.x, disk.y, 0], disk.r)
        )
      }
      return {
        ...arm,
        radius: 1.3,
        result: `원판 ${nearest.name} · 최소 간격 ${fmt(gap)} m · ${gap <= 0 ? "충돌" : "충돌 없음"}`,
      }
    },
  },
  "grid-search-heuristics": {
    title: "0° 경계를 지나는 짧은 경로",
    target: "출발 자세의 End-effector",
    control: "둘째 joint 출발 각도",
    unit: "°",
    min: 0,
    max: 350,
    step: 10,
    initial: 300,
    presets: [60, 300, 350],
    at(angle) {
      const arm = planarArm(50, angle)
      const goal = planarArm(50, 60).focus
      const direct = gridDelta(angle / 10, 6, CSPACE_K, false)
      const wrapped = gridDelta(angle / 10, 6, CSPACE_K, true)
      if (direct > 0) {
        const path = (tone: Tone, sweep: number) =>
          arc(tone, arm.center, TWO_LINK_ARM.L2, 50 + angle, sweep)
        if (wrapped < direct) arm.strokes.push(path("slate", 60 - angle))
        arm.strokes.push(
          path("teal", 60 - angle + (wrapped < direct ? 360 : 0))
        )
        arm.dots.push({ at: goal, tone: "violet" })
      }
      return {
        ...arm,
        radius: 1.05,
        result: `목표 60° · 정사각형 ${direct}칸 · 토러스 ${wrapped}칸`,
      }
    },
  },
  "polar-coordinates": {
    title: "로봇 방향에 따른 랜드마크의 월드 좌표",
    target: "랜드마크",
    control: "로봇 방향",
    unit: "°",
    min: -180,
    max: 180,
    step: 1,
    initial: 30,
    presets: [0, 30, 90],
    at(angle) {
      const { worldX, worldY } = polarPoint(2, 60, angle)
      const heading = polarPoint(1.2, 0, angle)
      const center: Point = [sensorOrigin.x, sensorOrigin.y, 0]
      const focus: Point = [worldX, worldY, 0]
      return {
        center,
        radius: 2.05,
        focus,
        strokes: [
          {
            points: [center, [heading.worldX, heading.worldY, 0]],
            tone: "blue",
            kind: "arrow",
          },
          { points: [center, focus], tone: "teal" },
          arc("slate", center, 0.7, angle, 60),
        ],
        dots: [{ at: center, tone: "blue", kind: "robot" }],
        result: `랜드마크의 월드 좌표 ${xy(focus)}`,
      }
    },
  },
  "cylindrical-coordinates": {
    title: "수평 반지름과 팔 끝의 속력",
    target: "End-effector",
    control: "수평 반지름",
    unit: "m",
    min: 0,
    max: 4,
    step: 0.1,
    initial: 2,
    presets: [0, 2, 4],
    at(radius) {
      const center: Point = [0, 0, 1.5]
      const { x, y, z } = cylindricalToCartesian(radius, azimuth, center[2])
      const focus: Point = [x, y, z]
      const v = cylindricalVelocity(radius, azimuth, 0, turnRate, 0)
      const strokes = [link(origin, center)]
      const dots = [joint(origin)]
      if (radius > 0) {
        dots.push(joint(center))
        strokes.push(link(center, focus), arc("teal", center, radius), {
          points: [focus, [x + v.x, y + v.y, z]],
          tone: "violet",
          kind: "arrow",
        })
      }
      return {
        center,
        radius: 4.55,
        focus,
        strokes,
        dots,
        result: `원점 거리 ${fmt(Math.hypot(radius, z))} m · 속력 ${fmt(Math.hypot(v.x, v.y))} m/s`,
      }
    },
  },
  "spherical-coordinates": {
    title: "팔의 기울기와 수평 궤적",
    target: "End-effector",
    control: "극각",
    unit: "°",
    min: 0,
    max: 180,
    step: 1,
    initial: 30,
    presets: [30, 90, 150],
    at(angle) {
      const phi = degToRad(angle)
      const { x, y, z } = sphericalToCartesian(4, azimuth, phi)
      const focus: Point = [x, y, z]
      const radius = Math.hypot(x, y)
      const v = sphericalVelocity(4, azimuth, phi, 0, turnRate, 0)
      const strokes: Stroke[] = [
        link(origin, focus),
        {
          points: [
            [0, 0, -4],
            [0, 0, 4],
          ],
          tone: "slate",
        },
      ]
      if (radius > 0) {
        const center: Point = [0, 0, z]
        strokes.push(arc("teal", center, radius))
        if (z !== 0) strokes.push({ points: [center, focus], tone: "teal" })
      }
      return {
        center: origin,
        radius: 4.1,
        focus,
        strokes,
        dots: [joint(origin)],
        result: `수평 반지름 ${fmt(radius)} m · 속력 ${fmt(Math.hypot(v.x, v.y))} m/s`,
      }
    },
  },
} satisfies Record<string, Experiment>
