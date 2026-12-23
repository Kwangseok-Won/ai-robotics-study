import { coulombState } from "@workspace/kinematics/friction"
import { descent } from "@workspace/kinematics/gradient-lab"
import { jointLqr } from "@workspace/kinematics/lqr-mpc"
import {
  dt,
  examplePlans,
  goal,
  rollout,
} from "@workspace/kinematics/mujoco-mpc"
import { jointPaths } from "@workspace/kinematics/non-euclidean"
import {
  exampleLogits,
  softmax,
  temperatures,
} from "@workspace/kinematics/norm-probability"
import { degToRad, planar3rJointPoints } from "@workspace/kinematics/planar3r"
import { riccatiJoint } from "@workspace/kinematics/riccati"
import { plannedAngle } from "./mj-osqp-model"
import { example, lengths, radians } from "./mujoco-model"
import type { Diagram, Experiment, Point, Stroke } from "./spatial-types"

const origin: Point = [0, 0, 0]
const fmt = (n: number) => (Math.abs(n) < 0.00005 ? 0 : n).toFixed(4)
const xy = ([x, y]: Point) => `(${fmt(x)}, ${fmt(y)}) m`
const steps = descent(0.1)
const trail = steps.map(([, cost, x, y]): Point => [x, y, cost / 5])

const a: Point = [2, 0, 0]
const b: Point = [0, 2, 0]
const c: Point = [-2, -1, 0]
function meanWaypoint(temperature: number) {
  const p = softmax(exampleLogits, temperature)
  const mean = (i: 0 | 1) => p[0]! * a[i] + p[1]! * b[i] + p[2]! * c[i]
  const focus: Point = [mean(0), mean(1), 0]
  return { p, focus }
}

const averages = temperatures.map((t) => meanWaypoint(t).focus)

function tip(degrees: number): Point {
  const theta = degToRad(degrees)
  return [Math.cos(theta), Math.sin(theta), 0]
}

function arc(start: number, sweep: number, count: number): Point[] {
  return Array.from({ length: count + 1 }, (_, i) =>
    tip(start + (sweep * i) / count)
  )
}

// Show the last 20 mm of the 1 m arm to keep the 4° arc legible.
function closeUp(angle: number): Diagram {
  const focus = tip(angle)
  return {
    center: [1, 0.035, 0],
    radius: 0.045,
    focus,
    strokes: [
      { points: arc(0, 4, 16), tone: "teal" },
      {
        points: [[0.98 * focus[0], 0.98 * focus[1], 0], focus],
        tone: "blue",
        kind: "link",
      },
    ],
    dots: [
      { at: tip(0), tone: "violet" },
      { at: tip(4), tone: "slate" },
    ],
  }
}

// Keep the east axis in metres. Map a second northward and a unit of cost
// upward to 20 cm each so the two plans can be compared in one fixed frame.
function particleTrace(plan: readonly number[]) {
  const { steps } = rollout(plan, 0.1)
  const states = [{ x: 0, total: 0 }, ...steps]
  const points = states.map(({ x, total }, i): Point => [
    x,
    0.2 * i * dt,
    0.2 * total,
  ])
  return { states, points }
}

const planA = particleTrace(examplePlans[1])
const planB = particleTrace(examplePlans[2])

export const control = {
  "determinant-gradient": {
    title: "비용이 줄어드는 경로",
    control: "갱신 횟수",
    unit: "회",
    target: "현재 위치",
    min: 0,
    max: 5,
    step: 1,
    initial: 1,
    presets: [0, 1, 5],
    at(step) {
      const focus = trail[step]!
      const base: Point = [focus[0], focus[1], 0]
      return {
        center: [0.5, 0.5, 0.5],
        radius: 0.93,
        focus,
        strokes: [
          {
            points: [origin, [1, 0, 0], [1, 1, 0], [0, 1, 0], origin],
            tone: "slate",
          },
          { points: trail.map(([x, y]): Point => [x, y, 0]), tone: "teal" },
          { points: trail, tone: "blue" },
          { points: [base, focus], tone: "violet" },
        ],
        dots: [{ at: origin, tone: "teal" }],
        result: `(x, y) = (${fmt(focus[0])}, ${fmt(focus[1])}) · 비용 ${fmt(steps[step]![1])}`,
      }
    },
  },
  "norm-softmax": {
    title: "소프트맥스 확률로 구한 평균 위치",
    target: "세 후보의 가중 평균",
    control: "온도 T",
    unit: "",
    min: 0.5,
    max: 10,
    step: 0.1,
    initial: 1,
    presets: [0.5, 1, 10],
    at(temperature) {
      const { p, focus } = meanWaypoint(temperature)
      return {
        center: origin,
        radius: 2.45,
        focus,
        strokes: [
          { points: [a, b, c, a], tone: "slate" },
          { points: averages, tone: "teal" },
        ],
        dots: [
          { at: a, tone: "blue" },
          { at: b, tone: "violet" },
          { at: c, tone: "red" },
        ],
        result: `A, B, C 확률 ${p.map(fmt).join(", ")} · 평균 위치 ${xy(focus)}`,
      }
    },
  },
  "friction-cone": {
    title: "마찰 한계와 1초 뒤의 위치",
    target: "1초 뒤 상자 위치",
    control: "당기는 힘",
    unit: "N",
    min: 0,
    max: 10,
    step: 0.1,
    initial: 5,
    presets: [3, 5, 6],
    at(force) {
      const { net, friction, sticks } = coulombState(10, force, 0.5, 0.4)
      const focus: Point = [net / 2, 0, 0]
      const strokes: Stroke[] = [{ points: [origin, [3, 0, 0]], tone: "slate" }]
      if (force > 0)
        strokes.push(
          {
            points: [
              [0, 0.55, 0],
              [force * 0.3, 0.55, 0],
            ],
            tone: "blue",
            kind: "arrow",
          },
          {
            points: [
              [friction * 0.3, -0.55, 0],
              [0, -0.55, 0],
            ],
            tone: "red",
            kind: "arrow",
          }
        )
      return {
        center: [1.5, 0, 0],
        radius: 1.8,
        focus,
        strokes,
        dots: [
          { at: origin, tone: "slate" },
          { at: focus, tone: "blue", kind: "box" },
        ],
        result: `${sticks ? "정지" : "미끄러짐"} · 마찰력 크기 ${friction.toFixed(1)} N · 알짜힘 ${net.toFixed(1)} N · 이동 거리 ${focus[0].toFixed(2)} m`,
      }
    },
  },
  "non-euclidean": {
    title: "한 원 위의 두 경로",
    target: "짧은 경로의 끝점",
    control: "진행률",
    unit: "%",
    min: 0,
    max: 100,
    step: 1,
    initial: 50,
    presets: [0, 50, 100],
    at(percent) {
      const { direct, wrapped } = jointPaths(-170, false)
      const focus = tip(170 + (wrapped * percent) / 100)
      const other = tip(170 + (direct * percent) / 100)
      return {
        center: origin,
        radius: 1.1,
        focus,
        strokes: [
          { points: arc(170, direct, 68), tone: "violet" },
          { points: arc(170, wrapped, 4), tone: "teal" },
          { points: [origin, other], tone: "violet" },
          { points: [origin, focus], tone: "teal", kind: "link" },
        ],
        dots: [
          { at: origin, tone: "slate", kind: "joint" },
          { at: other, tone: "violet" },
        ],
        result: `반시계 ${xy(focus)} · 시계 ${xy(other)} · 간격 ${fmt(Math.hypot(focus[0] - other[0], focus[1] - other[1]))} m`,
      }
    },
  },
  "mujoco-wasm": {
    title: "3R 로봇 팔의 목표 자세와 출발 토크",
    target: "목표 End-effector",
    control: "첫째 joint 목표 각도",
    unit: "°",
    min: -90,
    max: 90,
    step: 1,
    initial: example[0],
    presets: [-30, 0, example[0]],
    at(angle) {
      const points = planar3rJointPoints(
        lengths,
        radians([angle, example[1], example[2]])
      ).map(([x, y]): Point => [x, y, 0])
      const focus = points[3]!
      const torque = 64 * degToRad(angle)
      return {
        center: origin,
        radius: 2.35,
        focus,
        strokes: [
          {
            points: [origin, [lengths[0] + lengths[1] + lengths[2], 0, 0]],
            tone: "slate",
          },
          { points, tone: "blue", kind: "link" },
        ],
        dots: points
          .slice(0, 3)
          .map((at) => ({ at, tone: "blue", kind: "joint" })),
        result: `목표 ${xy(focus)} · 첫째 joint 초기 토크 ${torque.toFixed(2)} N·m`,
      }
    },
  },
  "lqr-mpc": {
    title: "두 구간 MPC가 첫 명령을 적용한 뒤",
    target: "첫 명령 뒤의 끝점",
    control: "끝 가중치 p",
    unit: "",
    min: 0,
    max: 6,
    step: 0.1,
    initial: 0,
    presets: [0, 2, 6],
    at(p) {
      // One backward Riccati step for x' = x + u with Q = 1 and R = 2.
      const remaining = 1 + (2 * p) / (2 + p)
      const gain = remaining / (2 + remaining)
      const command = -4 * gain
      const next = 4 + command
      const scene = closeUp(next)
      // Keep the comparison visible when the two tips coincide, even on a phone.
      const reference = jointLqr(4).next
      const mark = tip(reference)
      scene.dots.push({ at: mark, tone: "red" })
      scene.strokes.push({
        points: [mark, [1.02, mark[1], 0]],
        tone: "red",
      })
      return {
        ...scene,
        result: `첫 이득 ${fmt(gain)} · 첫 명령 ${fmt(command)}° · 다음 오차 ${fmt(next)}° · LQR과의 각도 차이 ${fmt(Math.abs(next - reference))}°`,
      }
    },
  },
  "mujoco-mpc": {
    title: "계획 A와 B의 위치와 누적 비용",
    target: "계획 B의 현재 위치와 누적 비용",
    control: "경과 시간",
    unit: "s",
    min: 0,
    max: 1,
    step: dt,
    initial: 1,
    presets: [0.2, 0.8, 1],
    at(time) {
      const i = Math.round(time / dt)
      const focus = planB.points[i]!
      const other = planA.points[i]!
      const first = planA.states[i]!
      const second = planB.states[i]!
      const strokes: Stroke[] = [
        {
          points: [
            [goal, 0, 0],
            [goal, 0.2, 0],
          ],
          tone: "teal",
        },
        // Both plans use the same force through the first time step.
        { points: planA.points.slice(0, 2), tone: "slate" },
        { points: planA.points.slice(1), tone: "red" },
        { points: planB.points.slice(1), tone: "blue" },
        { points: [[focus[0], focus[1], 0], focus], tone: "blue" },
      ]
      if (i > 1)
        strokes.push({ points: [[other[0], other[1], 0], other], tone: "red" })
      return {
        center: [0.125, 0.1, 0.076],
        radius: 0.18,
        focus,
        strokes,
        dots: [{ at: other, tone: "red" }],
        result: `A는 ${first.x.toFixed(2)} m, 누적 비용 ${fmt(first.total)} · B는 ${second.x.toFixed(2)} m, 누적 비용 ${fmt(second.total)}`,
      }
    },
  },
  osqp: {
    title: "두 계획에 따른 팔 끝의 위치",
    target: "QP 계획의 끝점",
    control: "경과 시간",
    unit: "s",
    min: 0,
    max: 2,
    step: 0.05,
    initial: 0,
    presets: [0, 1, 2],
    at(time) {
      const angle = plannedAngle("qp", time)
      const clipped = plannedAngle("clip", time)
      const scene = closeUp(angle)
      const other = tip(clipped)
      scene.dots.push({ at: other, tone: "red" })
      scene.strokes.push({
        points: [other, [1.02, other[1], 0]],
        tone: "red",
      })
      const [x, y] = scene.focus
      const gap = Math.hypot(x - other[0], y - other[1]) * 1000
      return {
        ...scene,
        result: `QP ${angle.toFixed(3)}° · 한도만 적용 ${clipped.toFixed(3)}° · 끝점 간격 ${gap.toFixed(2)} mm`,
      }
    },
  },
  riccati: {
    title: "시간에 따른 joint 오차",
    target: "현재 팔 끝",
    control: "경과 시간",
    unit: "s",
    min: 0,
    max: 2,
    step: 0.05,
    initial: 1,
    presets: [0, 1, 2],
    at(elapsed) {
      const { angle, gain, command } = riccatiJoint(0, elapsed)
      return {
        ...closeUp(angle),
        result: `이득 ${fmt(gain)} /s · 명령 ${fmt(command)}°/s · 남은 오차 ${fmt(angle)}°`,
      }
    },
  },
} satisfies Record<string, Experiment>
