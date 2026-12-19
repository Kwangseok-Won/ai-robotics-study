import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeAll, expect, it } from "vitest"
import { controlSpeeds, hingeRun, hingeXml } from "../src/mj-hinge-model"
import { riccatiRun } from "../src/mj-riccati-model"
import {
  servoOptions,
  servoRows,
  servoValues,
  type ServoRow,
} from "../src/servo-data"
import { formatValue, prepareSamples, summarize } from "../src/sample-data"
import SampleReport from "../src/sample-report"

function servoSummary(rows: ServoRow[]) {
  return summarize(prepareSamples(servoValues(rows)), servoOptions.highlight)
}

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

function sample(mode: "riccati" | "lqr", choice: 0 | 1 | 2) {
  const model = mj.MjModel.from_xml_string(hingeXml("lqr-mpc"))
  const data = new mj.MjData(model)
  try {
    if (mode === "riccati") {
      return servoRows(riccatiRun(mj, { model, data }, choice), (f) => f.ideal)
    }
    const speed = controlSpeeds[choice]!
    return servoRows(
      hingeRun(mj, { model, data }, "lqr-mpc", speed),
      (f) => 4 + speed * f.time
    )
  } finally {
    data.delete()
    model.delete()
  }
}

it.each([0, 1, 2] as const)(
  "keeps the 101 held-command samples in time order for controller %i",
  (choice) => {
    const rows = sample("lqr", choice)
    const { peak, landmarks } = servoSummary(rows)
    expect(landmarks.map((r) => r.step)).toEqual([0, 25, 50, 75, 100])
    expect(peak.step).toBe(100)
    expect(rows).toHaveLength(101)
    for (const [step, r] of rows.entries()) {
      expect(r.step).toBe(step)
      // Integrating the first-order velocity lag gives x - x_ideal = -v/4.
      expect(r.delta).toBeCloseTo(-r.speed / 4, 10)
    }
    if (choice === 0) expect(formatValue(peak.y)).toBe("0.491")
  }
)

it.each([0, 1, 2] as const)(
  "includes the peak and detects the change in sign for end weight %i",
  (choice) => {
    const rows = sample("riccati", choice)
    const { peak, landmarks } = servoSummary(rows)
    const peakStep = [40, 41, 41][choice]!
    expect(peak.step).toBe(peakStep)
    expect(landmarks.map((r) => r.step)).toEqual([
      0,
      peakStep,
      50,
      100,
      150,
      200,
    ])
    expect(rows).toHaveLength(201)
    expect(rows.find((r) => r.delta < 0)?.step).toBe([153, 162, 163][choice])
    if (choice === 0) {
      expect(formatValue(rows[152]!.delta)).toBe("0.001")
      expect(formatValue(rows[153]!.delta)).toBe("-0.002")
      // Subtract before rounding the two error readings.
      expect(formatValue(rows[40]!.delta)).toBe("0.381")
    }
  }
)

it("keeps the first absolute peak, signed deltas and numeric precision", () => {
  const rows = servoRows(
    [0, -1, 1, 0, 0].map((delta, time) => ({
      time,
      angle: 1.0004 + delta,
      speed: 0,
    })),
    () => 1.0004
  )
  expect(servoSummary(rows).peak.step).toBe(1)
  expect(formatValue(-0.0004)).toBe("0.000")
  expect(formatValue(-0.0006)).toBe("-0.001")
})

it.each(["riccati", "lqr"] as const)(
  "renders a deterministic labelled SVG and matching semantic table for %s",
  (mode) => {
    const rows = sample(mode, 0)
    const markup = () =>
      renderToStaticMarkup(
        <SampleReport
          {...servoOptions}
          samples={prepareSamples(servoValues(rows))}
          step={50}
          onSeek={() => {}}
        />
      )
    const html = markup()
    expect(html).toEqual(markup())
    expect(html).toContain("<svg")
    expect(html).not.toMatch(/NaN|Infinity/)
    expect(html).toContain("<caption>주요 시점 비교</caption>")
    expect(html).toMatch(/aria-label="0.50초로 이동"[^>]*aria-current="time"/)
    expect(html).toContain(formatValue(rows[50]!.delta))
  }
)
