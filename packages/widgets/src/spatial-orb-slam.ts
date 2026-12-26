import { landmarkInMap, ORB_CAMERA } from "@workspace/kinematics/orb-slam"
import type { Experiment, Point } from "./spatial-types"

/** The same north-facing robot as the map example. Height is illustrative. */
export const orbStereo: Experiment = {
  title: "두 카메라로 본 선반 표식",
  target: "지도에 옮긴 표식",
  control: "오른쪽 가로 좌표",
  unit: "px",
  min: 330,
  max: 354,
  step: 1,
  initial: 336,
  presets: [336, 348, 354],
  at(u) {
    const {
      map: [x, y],
      mapPose: {
        origin: [east, north],
      },
    } = landmarkInMap(u)!
    const left: Point = [east, north, 1],
      right: Point = [east + ORB_CAMERA.baseline, north, 1],
      focus: Point = [x, y, 1]
    return {
      center: [3.4, 6, 0.5],
      radius: 4.5,
      focus,
      strokes: [
        { points: [left, right], tone: "slate", kind: "link" },
        { points: [left, focus], tone: "blue" },
        { points: [right, focus], tone: "red" },
        { points: [[x, y, 0], focus], tone: "teal" },
        { points: [[east, north, 0], left], tone: "slate" },
      ],
      dots: [
        { at: left, tone: "blue", kind: "camera" },
        { at: right, tone: "red", kind: "camera" },
      ],
      result: `지도 좌표 (${x.toFixed(2)}, ${y.toFixed(2)}) m · 깊이 ${(y - north).toFixed(2)} m`,
    }
  },
}
