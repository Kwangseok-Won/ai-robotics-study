import type { View } from "./twin-types"

// Coordinates are meters in one fixed east, north, up frame (ENU).
export type Point = readonly [number, number, number]
export type Tone = "teal" | "blue" | "red" | "slate" | "violet" | "amber"
export type Stroke = {
  points: Point[]
  tone: Tone
  kind?: "link" | "line" | "arrow"
}
export type Dot = {
  at: Point
  tone: Tone
  kind?: "joint" | "point" | "robot" | "box" | "camera"
}
export interface Diagram {
  center: Point
  // Fixed bounding sphere in meters, across the full control range.
  radius: number
  // The renderer adds the highlighted amber marker at this position.
  focus: Point
  strokes: Stroke[]
  dots: Dot[]
}
export interface Snapshot extends Diagram {
  // Concise live values or a one-sentence observation, in Korean.
  result: string
}
export interface Experiment {
  title: string
  // Name of the amber point.
  target: string
  control: string
  unit: string
  min: number
  max: number
  step: number
  initial: number
  // Two or three useful values for shortcut buttons, including initial.
  presets: number[]
  at(value: number): Snapshot
}

export type SpatialView = View<Diagram>
export type SpatialRenderer = {
  createLessonView(
    host: HTMLDivElement,
    snapshot: Diagram,
    assetBase: string
  ): SpatialView
}
