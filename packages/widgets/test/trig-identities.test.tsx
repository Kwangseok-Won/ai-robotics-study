import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { TrigIdentityLab } from "../src/trig-identities"

it.each([
  ["arc", "57.30°", "2.000 m"],
  ["bearing", "45°", "-135°"],
  ["rotate", "75°", "0.259, 0.966"],
  ["area", "sin(2u)", "cos u"],
  ["signs", "30°", "-1.732"],
  ["half", "53.13°", "0.60, 0.80"],
  ["solve", "AB′ = 1.4", "AB = 5"],
] as const)(
  "shows the worked %s example with its source",
  (mode, first, second) => {
    const html = renderToStaticMarkup(<TrigIdentityLab mode={mode} />)
    expect(html).toContain(first)
    expect(html).toContain(second)
    expect(html).toMatch(/&amp;oldid=\d+#/)
    expect(html).not.toMatch(/NaN|Infinity/)
  }
)
