import { orbitAt } from "@workspace/kinematics/gaussian-fields"
import { formatValue as fmt } from "./sample-data"
import type { Experiment, Point } from "./spatial-types"

export function fieldOrbit(offset: 0 | 1): Experiment {
  const axis: Point = [offset, 0, 0]
  const path: Point[] = Array.from({ length: 73 }, (_, i) => {
    const { x, y } = orbitAt(offset, i * 5)
    return [x, y, 0]
  })
  return {
    title: offset
      ? "원을 따라 움직이는 밝기 센서"
      : "회전하는 센서와 접선 속도",
    target: "센서의 위치",
    control: "막대가 동쪽에서 돌아간 각도",
    unit: "°",
    min: 0,
    max: 360,
    step: 5,
    initial: 90,
    presets: [0, 90, 180],
    at(degrees) {
      const { x, y, vx, vy, light, rate } = orbitAt(offset, degrees)
      const focus: Point = [x, y, 0]
      return {
        center: axis,
        radius: 1.48,
        focus,
        strokes: [
          { points: path, tone: "slate" },
          { points: [axis, focus], tone: "blue", kind: "link" },
          {
            points: [focus, [x + 0.6 * vx, y + 0.6 * vy, 0]],
            tone: "teal",
            kind: "arrow",
          },
        ],
        dots: [
          { at: axis, tone: "slate", kind: "joint" },
          ...(offset
            ? [
                {
                  at: [0, 0, 0] as const,
                  tone: "red" as const,
                  kind: "point" as const,
                },
              ]
            : []),
        ],
        result: offset
          ? `밝기 ${fmt(light, 4)} · 초당 밝기 변화 ${fmt(rate, 4)}`
          : `속도 (${fmt(vx)}, ${fmt(vy)}) m/s · 속력 1 m/s`,
      }
    },
  }
}
