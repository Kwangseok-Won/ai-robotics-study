"use client"

import { useMemo } from "react"
import { LessonData } from "./lesson-data"
import { servoOptions, servoValues, type ServoRow } from "./servo-data"
import type { Selection } from "./sample-data"

export function ServoComparison({
  rows,
  ...selection
}: Selection & { rows: ServoRow[] }) {
  const values = useMemo(() => servoValues(rows), [rows])
  return <LessonData {...servoOptions} rows={values} {...selection} />
}
