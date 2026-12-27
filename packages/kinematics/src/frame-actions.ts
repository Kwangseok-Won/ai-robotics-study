import { matrixExp3, mul4, rpToTrans, vecToSo3 } from "./se3"

// Modern Robotics Fig. 3.15. The moving frame's y axis points south.
// The two paths have the same two stages but act on opposite sides.
const start = rpToTrans(
  [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ],
  [0, -2, 0]
)

function motion(turn: number, shift: number) {
  return rpToTrans(matrixExp3(vecToSo3([0, 0, (turn * Math.PI) / 2])), [
    0,
    2 * shift,
    0,
  ])
}

export function frameActions(percent: number) {
  const first = Math.min(percent / 50, 1)
  const second = Math.max(percent / 50 - 1, 0)
  return {
    space: mul4(motion(first, second), start),
    body: mul4(start, motion(second, first)),
  }
}
