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
// Longitude and latitude in degrees on the WGS84 ellipsoid.
export type GeoPoint = readonly [lon: number, lat: number]
// A route on the real globe. The renderer joins neighbouring points of a path with
// straight pieces just above the ground, so give a point at least every 5 degrees of arc.
export interface Earth {
  lines: { path: GeoPoint[]; tone: Tone; dashed?: boolean }[]
  // The name stands above its point, or below it when another name is close.
  places: { at: GeoPoint; name: string; tone: Tone; below?: boolean }[]
}
export interface Diagram {
  center: Point
  // Fixed bounding sphere in meters, across the full control range.
  radius: number
  // The renderer adds the highlighted amber marker at this position.
  focus: Point
  strokes: Stroke[]
  dots: Dot[]
  // Shown on the whole Earth of CesiumJS instead of the mark of the workshop.
  earth?: Earth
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
