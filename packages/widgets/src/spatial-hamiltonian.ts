import type { Experiment } from "./spatial-types"

export const hamiltonian: Experiment = {
  title: "준비 중",
  target: "점",
  control: "값",
  unit: "",
  min: 0,
  max: 1,
  step: 1,
  initial: 0,
  presets: [0, 1],
  at: () => ({
    center: [0, 0, 0],
    radius: 1,
    focus: [0, 0, 0],
    strokes: [],
    dots: [],
    result: "",
  }),
}
