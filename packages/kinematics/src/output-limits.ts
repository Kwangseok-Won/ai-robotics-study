/**
 * The three kinds of limits on a predicted output of Qin and Badgwell, "A survey of
 * industrial model predictive control technology", Control Engineering Practice 11 (2003),
 * Section 3.4.6 and Fig. 6, on a plan that heats a tank. The temperatures are our own.
 */

/** Largest allowed temperature in degrees Celsius. */
export const LIMIT = 80
/** Temperature now and at the end of the prediction. */
export const NOW = 74
export const END = 78
/** The prediction covers this many minutes and is highest after four. */
export const MINUTES = 10
const PEAK_AT = 4

/** Predicted temperature after so many minutes, for a plan with this highest value. */
export function temperature(minutes: number, peak: number) {
  const ease = (part: number) => (1 - Math.cos(Math.PI * part)) / 2
  return minutes < PEAK_AT
    ? NOW + (peak - NOW) * ease(minutes / PEAK_AT)
    : peak + (END - peak) * ease((minutes - PEAK_AT) / (MINUTES - PEAK_AT))
}

/** Hard, soft, and the setpoint approximation of a soft limit. */
export const LIMIT_KINDS = ["hard", "soft", "setpoint"] as const
export type LimitKind = (typeof LIMIT_KINDS)[number]

/** The part of a predicted temperature that the penalty squares, in degrees. */
export function counted(kind: LimitKind, value: number) {
  if (kind === "hard") return 0
  return kind === "soft" ? Math.max(0, value - LIMIT) : value - LIMIT
}

/** Whether the plan may be used, and the penalty that it adds to the cost. */
export function judgePlan(kind: LimitKind, peak: number) {
  const values = Array.from({ length: MINUTES }, (_, i) =>
    temperature(i + 1, peak)
  )
  return {
    allowed: kind !== "hard" || values.every((value) => value <= LIMIT),
    penalty: values.reduce((sum, value) => sum + counted(kind, value) ** 2, 0),
  }
}
