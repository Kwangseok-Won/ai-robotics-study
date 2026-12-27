import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { TfLab } from "../src/tf-lab"

it("uses the stamped pose by default even when delivery is delayed", () => {
  const html = renderToStaticMarkup(<TfLab />)
  expect(html).toContain("표시한 벽 4.00 m · 오차 0.00 m")
  expect(html.match(/cx="227"/g)).toHaveLength(2)
  expect(html).toContain("최신 시각")
  expect(html).toContain("0.5초")
  expect(html).not.toMatch(/NaN|Infinity/)
})

it("distinguishes the frame tree from the point's path across branches", () => {
  const html = renderToStaticMarkup(<TfLab tree />)
  for (const label of ["지구 E", "차 A", "차 B", "위성 C", "달 D", "A → E → B"])
    expect(html).toContain(label)
})
