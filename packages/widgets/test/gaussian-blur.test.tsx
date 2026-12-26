import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import reference from "../../kinematics/fixtures/gaussian-fields.json"
import { GaussianBlurLab } from "../src/gaussian-blur"
import {
  binomialSigma,
  blur,
  blurSamples,
  blurWidths,
  cameraFrame,
  halve,
  kernel,
} from "../src/gaussian-filter"

it("matches Octave's sampled Gaussian, isolated point and phase contrast at all 11 widths", () => {
  const samples = blurSamples()
  expect(samples).toHaveLength(reference.blur.length)
  reference.blur.forEach(([sigma, side, center, dot, odd, contrast], i) => {
    const s = blurWidths[i]!
    expect(s).toBeCloseTo(sigma!, 14)
    const w = kernel(s)
    expect(w[0]).toBeCloseTo(side!, 14)
    expect(w[1]).toBeCloseTo(center!, 14)
    expect(w[2]).toBe(w[0])
    expect(w[0] + w[1] + w[2]).toBeCloseTo(1, 14)
    const smoothed = blur(cameraFrame, w)
    expect(smoothed[13]![24]).toBeCloseTo(dot!, 14)
    ;[sigma, contrast, center, odd, dot].forEach((value, j) => {
      expect(samples[i]![j]).toBeCloseTo(value!, 14)
    })
    for (const phase of [0, 1] as const) {
      const value = (phase === 0 ? center : odd)!
      const first = halve(smoothed, phase)
      const second = halve(blur(first, w), phase)
      expect(first[4]![4]).toBeCloseTo(value, 14)
      expect(second[2]![2]).toBeCloseTo(value, 14)
    }
  })
})

it("spreads an isolated point over the nine cells and preserves a uniform field at the edges", () => {
  const weights = kernel(binomialSigma)
  expect(weights).toEqual([0.25, 0.5, 0.25])
  const smooth = blur(cameraFrame, weights)
  expect(smooth.slice(12, 15).map((row) => row.slice(23, 26))).toEqual([
    [1 / 16, 2 / 16, 1 / 16],
    [2 / 16, 4 / 16, 2 / 16],
    [1 / 16, 2 / 16, 1 / 16],
  ])
  const flat = [
    [1, 1],
    [1, 1],
  ]
  expect(blur(flat, weights)).toEqual(flat)
  expect(
    blur(
      [
        [1, 0],
        [1, 0],
      ],
      weights
    )
  ).toEqual([
    [0.5, 0.5],
    [0.5, 0.5],
  ])
})

it("aliases the raw stripes to black or white at both scales", () => {
  for (const phase of [0, 1] as const) {
    const first = halve(cameraFrame, phase)
    const second = halve(first, phase)
    expect([
      first[0]!.length,
      first.length,
      second[0]!.length,
      second.length,
    ]).toEqual([16, 8, 8, 4])
    expect(first[4]![4]).toBe(1 - phase)
    expect(second[2]![2]).toBe(1 - phase)
  }
  expect(blurSamples()[0]![1]).toBeCloseTo(0.574, 4)
  expect(blurSamples()[10]![1]).toBeCloseTo(0.0963, 4)
})

it("shows the two image paths at first paint", () => {
  const html = renderToStaticMarkup(<GaussianBlurLab />)
  expect(html).toContain("바로 축소, 16×8. 표시한 픽셀의 밝기 1.0000")
  expect(html).toContain("블러 후 축소, 16×8. 표시한 픽셀의 밝기 0.5000")
  expect(html).not.toMatch(/NaN|Infinity/)
})
