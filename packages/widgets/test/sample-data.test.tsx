import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"
import { LessonData } from "../src/lesson-data"
import { prepareSamples, summarize } from "../src/sample-data"
import SampleReport from "../src/sample-report"

const options = {
  title: "Measurements",
  description: "Select a sample",
  columns: [{ label: "Position" }, { label: "Distance", unit: "m", digits: 2 }],
  step: 0,
  onSeek: () => {},
}

it("defers expensive physics sweeps until the learner opens the report", () => {
  const rows = vi.fn(() => [[0, 0]])
  const html = renderToStaticMarkup(<LessonData {...options} rows={rows} />)
  expect(rows).not.toHaveBeenCalled()
  expect(html).toContain('aria-expanded="false"')
  expect(html).not.toContain("<svg")
})

it("includes the first minimum, ends and rounded quarters of an irregular sweep", () => {
  const samples = prepareSamples(
    Array.from({ length: 11 }, (_, i) => [i / 10, i === 6 || i === 7 ? -2 : i])
  )
  const { peak, landmarks } = summarize(samples, "min")
  expect(peak.step).toBe(6)
  expect(landmarks.map((r) => r.step)).toEqual([0, 3, 5, 6, 8, 10])
  expect(summarize(samples, "max").peak.step).toBe(10)
  expect(samples[6]!.values).toEqual([0.6, -2])
})

it("keeps category names, details and the selected row together in a bar chart", () => {
  const labels = ["B", "A"]
  const samples = prepareSamples(
    [
      [0, 5],
      [1, 12],
    ],
    labels
  )
  const html = renderToStaticMarkup(
    <SampleReport
      {...options}
      samples={samples}
      chart="bars"
      labels={labels}
      details={["Beta", "Alpha"]}
      step={1}
    />
  )
  expect(html).toContain("<svg")
  expect(html).toContain("<output>Alpha</output>")
  expect(html).toContain('aria-label="Position A 선택" aria-current="true"')
  expect(html).toContain("12.00")
  expect(html).not.toMatch(/NaN|Infinity/)
})

it.each(["line", "points"] as const)(
  "renders a flat %s plot without selecting an out-of-range row",
  (chart) => {
    const samples = prepareSamples([
      [-1, 0],
      [0, 1e-12],
      [1, 0],
    ])
    const html = renderToStaticMarkup(
      <SampleReport {...options} samples={samples} chart={chart} step={-1} />
    )
    expect(html).toContain("<svg")
    expect(html).toContain("현재 설정은 표시 범위를 벗어났습니다.")
    expect(html).not.toMatch(/aria-current=|NaN|Infinity/)
  }
)
