import { identity3, mul4, rpToTrans } from "./se3"

// One return along the optical ray, stamped at 10 s. Only the robot moves.
// The reported base pose advances 1 m/s while the return is in transit.
export function tfWall(delay: number, mode: "stamp" | "latest") {
  const stamp = 10
  const lookup = mode === "latest" ? stamp + delay : stamp
  const base = 1 + (lookup - stamp)
  const mb = rpToTrans(identity3(), [base, 1, 0])
  const bl = rpToTrans(identity3(), [0.25, 0, 0.4])
  const ml = mul4(mb, bl)
  const sensor = ml[0][3]
  const range = 2.75
  const displayed = ml[0][0] * range + sensor
  return { lookup, base, sensor, range, displayed, error: displayed - 4 }
}
