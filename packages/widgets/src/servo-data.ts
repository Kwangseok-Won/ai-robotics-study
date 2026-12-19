import type { SampleOptions } from "./sample-data"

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

export const servoOptions: SampleOptions = {
  servo: true,
  title: "두 모델의 오차는 언제 가장 많이 벌어질까요?",
  description:
    "차이 = MuJoCo 오차 − 이상적 모델의 오차입니다. 양수이면 MuJoCo에 오차가 더 많이 남았습니다.",
  highlight: "absolute",
  columns: [
    { label: "시간", unit: "초", digits: 2 },
    { label: "차이", unit: "°" },
    { label: "MuJoCo", unit: "°" },
    { label: "이상적", unit: "°" },
    { label: "각속도", unit: "°/s" },
  ],
}

export function servoValues(rows: ServoRow[]) {
  return rows.map(({ time, delta, angle, ideal, speed }) => [
    time,
    delta,
    angle,
    ideal,
    speed,
  ])
}
