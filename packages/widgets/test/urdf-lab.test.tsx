import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { UrdfLab } from "../src/urdf-lab"
import { urdfXml } from "../src/mj-urdf-model"

it("shows the two home positions in base coordinates on a half-metre grid", () => {
  const html = renderToStaticMarkup(<UrdfLab />)
  expect(html).toContain("<strong>base → upper → forearm → tip</strong>")
  expect(html).toContain("(1.800, 0.000) m")
  expect(html).toContain("(0.500, 0.200) m")
  expect(html).toContain('cx="164" cy="151"')
  expect(html).toContain('cx="216.8" cy="151"')
  expect(html).toContain('x="125" y="131.8" width="12"')
  expect(html.match(/<input [^>]*type="range"/g)).toHaveLength(2)
  expect(html).toContain('aria-pressed="false">J2만 90°')
  expect(html).not.toMatch(/NaN|Infinity/)
})

it.each(["tip", "camera"] as const)(
  "quotes the simulated %s mount under its own parent",
  (link) => {
    const html = renderToStaticMarkup(<UrdfLab initialLink={link} />)
    const code = html
      .match(/<code>([^<]+)<\/code>/)?.[1]
      ?.replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">")
      .replaceAll("&quot;", '"')
    expect(code).toContain('name="' + link + '_mount"')
    expect(urdfXml).toContain(
      code!
        .split("\n")
        .map((line) => "  " + line)
        .join("\n")
    )
    expect(html).toContain(
      link === "tip"
        ? "<strong>base → upper → forearm → tip</strong>"
        : "<strong>base → upper → camera</strong>"
    )
  }
)
