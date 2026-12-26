import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { DirectionSections } from "../src/directional-derivative"

it("shows the bearing and the tangent at 23 °C on the same scales for every cut", () => {
  const origins = new Set<string>()
  for (const [initial, angle, constraint, rate] of [
    ["east", "0", "y = 1 고정", 2],
    ["north", "90", "x = 1 고정", 4],
    ["example", "53.13", "x와 y 함께 변화", 4.4],
  ] as const) {
    const html = renderToStaticMarkup(<DirectionSections initial={initial} />)
    expect(html).toContain(`바닥의 진행 방향, ${angle}도, ${constraint}`)
    expect(html).toContain(`출발점의 접선 기울기 ${rate.toFixed(1)} °C/m`)
    const plot = html.split("옆에서 본 단면")[1]!
    const path =
      /<path d="M40,([\d.]+)L300,([\d.]+)"[^>]*stroke-dasharray="6 3"/.exec(
        plot
      )!
    // The tangent extends from −1 m to +1 m. The domain is [18, 30] °C
    // and the graph is 146 units tall, with y increasing downward.
    const readT = (s: string) => 18 + ((180 - Number(s)) * 12) / 146
    expect(readT(path[1]!)).toBeCloseTo(23 - rate, 4)
    expect(readT(path[2]!)).toBeCloseTo(23 + rate, 4)
    const point = /<circle cx="170" cy="([\d.]+)"/.exec(plot)![1]!
    expect(readT(point)).toBeCloseTo(23, 4)
    origins.add(point)
  }
  expect(origins.size).toBe(1)
})
