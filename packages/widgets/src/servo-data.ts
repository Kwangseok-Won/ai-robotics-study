// Both velocity servos sample at 100 Hz. The sample number identifies a
// physical instant even if a view reorders or filters the observations.
export type ServoRow = {
  step: number
  time: number
  angle: number
  ideal: number
  delta: number
  speed: number
}

export type ServoViewProps = {
  rows: ServoRow[]
  step: number
  onSeek: (step: number) => void
}

export function servoRows<T extends Pick<ServoRow, "time" | "angle" | "speed">>(
  frames: T[],
  predict: (frame: T) => number
): ServoRow[] {
  return frames.map((frame, step) => {
    const { time, angle, speed } = frame
    const ideal = predict(frame)
    return { step, time, angle, ideal, delta: angle - ideal, speed }
  })
}

// Include the first peak in absolute value even if it falls between quarters.
export function servoSummary(rows: ServoRow[]) {
  const peak = rows.reduce((a, b) =>
    Math.abs(b.delta) > Math.abs(a.delta) ? b : a
  )
  const quarter = (rows.length - 1) / 4
  return {
    peak,
    landmarks: rows.filter((r) => r.step % quarter === 0 || r === peak),
  }
}

export function formatServo(value: number) {
  return (Math.abs(value) < 0.0005 ? 0 : value).toFixed(3)
}
