import {
  CELLS,
  heatRows,
  rowFacts,
  waveRows,
} from "@workspace/kinematics/heat-and-waves"

import type { Experiment, Point, Stroke } from "./spatial-types"

/** Steps of the first exercise, with r = 0.25 for heat and C = 1 for the wave. */
export const LAST = 40
const HEAT = heatRows(0.25, LAST)
const WAVE = waveRows(1, LAST, "rest")

/** Metres per cell to the east, per step to the north and per unit of the value upwards. */
export const EAST = 0.05
export const NORTH = 0.1
export const UP = 1.5
/** The wave block begins this far north of the heat block. */
export const WAVE_NORTH = 5
/** A row is drawn every fourth step. */
const EVERY = 4

const WIDTH = (CELLS - 1) * EAST
const DEPTH = LAST * NORTH

const point = (
  cell: number,
  step: number,
  value: number,
  north: number
): Point => [cell * EAST, north + step * NORTH, value * UP]
const profile = (row: Float64Array, step: number, north: number): Point[] =>
  Array.from(row, (value, cell) => point(cell, step, value, north))
const floor = (north: number): Stroke => ({
  tone: "slate",
  points: [
    [0, north, 0],
    [WIDTH, north, 0],
    [WIDTH, north + DEPTH, 0],
    [0, north + DEPTH, 0],
    [0, north, 0],
  ],
})

/** The cell of the right-hand box of the wave after a number of steps. */
export const waveCell = (step: number) => 60 + step

/** Rows of the heat rule and of the wave rule stacked to the north, one row per step. */
export const pulse: Experiment = {
  title: "걸음마다의 줄을 쌓아서 보기",
  target: "열 봉우리",
  control: "걸음",
  unit: "걸음",
  min: 0,
  max: LAST,
  step: 4,
  initial: 40,
  presets: [0, 20, 40],
  at(value) {
    const now = Math.max(0, Math.min(LAST, Math.round(value)))
    const strokes: Stroke[] = [floor(0), floor(WAVE_NORTH)]
    for (let step = 0; step < now; step += EVERY) {
      strokes.push({ tone: "red", points: profile(HEAT[step]!, step, 0) })
      strokes.push({
        tone: "blue",
        points: profile(WAVE[step]!, step, WAVE_NORTH),
      })
    }
    strokes.push({
      tone: "red",
      kind: "link",
      points: profile(HEAT[now]!, now, 0),
    })
    strokes.push({
      tone: "blue",
      kind: "link",
      points: profile(WAVE[now]!, now, WAVE_NORTH),
    })
    const heat = rowFacts(HEAT[now]!)
    const wave = rowFacts(WAVE[now]!)
    const right = waveCell(now)
    const left = 120 - right
    return {
      center: [WIDTH / 2, (WAVE_NORTH + DEPTH) / 2, UP / 2],
      radius: 5.8,
      focus: point(60, now, heat.max, 0),
      strokes,
      dots: [
        {
          at: point(right, now, WAVE[now]![right]!, WAVE_NORTH),
          tone: "blue",
          kind: "point",
        },
        {
          at: point(left, now, WAVE[now]![left]!, WAVE_NORTH),
          tone: "blue",
          kind: "point",
        },
      ],
      result: `${now}걸음 · 열 봉우리의 높이 ${heat.max.toFixed(3)} · 파동의 가장 높은 값 ${wave.max.toFixed(3)} · 파동 상자의 가운데는 처음 자리에서 ${now}칸`,
    }
  },
}
