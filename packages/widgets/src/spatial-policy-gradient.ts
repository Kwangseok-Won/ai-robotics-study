import {
  chooseRoute,
  upperProbability,
} from "@workspace/kinematics/policy-gradient"
import type { Experiment, Point } from "./spatial-types"

// Robot x faces north; robot y points west. z = 0 is the workshop floor.
const world = (x: number, y: number): Point => [3 - y, 2 + x, 0]
const route = (side: number) => [world(0, 0), world(1, side), world(2, side)]
const draw = 0.55

export const policyRoute: Experiment = {
  title: "월드 좌표계에서 두 배달 경로 비교하기",
  target: "선택한 길의 도착점",
  control: "정책 매개변수 θ",
  unit: "",
  min: 0,
  max: 0.9,
  step: 0.01,
  initial: 0,
  presets: [0, 0.45, 0.9],
  at(theta) {
    const p = upperProbability(theta)
    const upper = chooseRoute(p, draw) === "upper"
    const side = upper ? 1 : -1
    const focus = world(2, side)
    return {
      center: [3, 3, 0],
      radius: 1.8,
      focus,
      strokes: [
        { points: route(-side), tone: "slate" },
        { points: route(side), tone: "blue", kind: "link" },
      ],
      dots: [
        { at: world(0, 0), tone: "slate", kind: "robot" },
        { at: world(1, 1), tone: "teal" },
        { at: world(1, -1), tone: "violet" },
        { at: world(2, -side), tone: "slate" },
      ],
      result: `추첨값 0.55 · 위 길 확률 ${p.toFixed(4)} · ${upper ? "위 길 U" : "아래 길 D"} → (${focus[0]}, ${focus[1]}) m`,
    }
  },
}
