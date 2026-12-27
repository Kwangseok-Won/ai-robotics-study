import type { ScenePalette } from "./scene-palette"

// Paints of the local diagrams. Do not rewrite fragments such as url(#arrow),
// numbers in paths, or the measured greys in the contrast and filter figures.
const roles = {
  bg: "#fff white",
  blue: "#005d99 #0af #154b7e #155ca7 #164d85 #195db2 #1d569a #245d89 #69a4de #69b3dc #7ebbe2 #87b7e4",
  "blue-soft":
    "#b6d9f6 #baddfa #c7dce9 #c7dfea #c8e3fa #ccd8e0 #ccdae6 #d4e2ea #d7e8fa #d9e9fa #daeaf5 #dbe7ed #dbf2fd #ddebf5 #dee7ed #dee8ee #e1eef6 #e2effb #e3efff",
  cyan: "#00745c #236d55 #73c6ac",
  "cyan-soft": "#c0eee3 #dcefea #dff4ef #e3f6f1",
  green: "#006751 #00735d #0a5 #398c69 #42845b #82ceaf",
  "green-soft": "#d7f1e8 #d8f3e7 #ddf4ec #e3f5ef #eaf6f2",
  grid: "#84a7bb #8ab8cc #91a6bb #95b9ce #96aebe #9baebf #9cc9ef #9db8c9 #a9cfe4 #acc8e1 #adc0d4 #afc6d9 #b2d3e5 #b7cddc #bbd1df #bcd8e9 #bddbea #bfd4e3 #c8d9e6 #d5e2eb",
  ink: "#000 #16354a #172e42 #173149 #17354c #222",
  line: "#527d99 #53748b #56728a #68889c #6eae68 #718699 #718ca4",
  muted: "#344f65 #355a6b #3b5269 #425569 #476580 #486378 #4b6479 #546e82",
  orange:
    "#714738 #924532 #945214 #9b4107 #a43e03 #a63c0f #a85836 #ab4609 #ae4b04 #cc7446 #d86042 #e78e57 #ef8c3b",
  "orange-soft":
    "#ba8871 #bf795e #c9ac89 #d88870 #d9c5ac #e1c5a3 #ead2b3 #f6c3b3 #f7e5cc #f7e7c9 #faecd6 #ffa68b #ffbf6d #ffe5dc #ffead9 #fff0dc #fff1e4 #fff3e7",
  panel: "#eef5fa #f5f9fa #f5fcff #f6f9fc #f7fafc #f8f8f8 #fffaf4 #fffdf8",
  red: "#ae3541 #e00",
  violet: "#7c489d",
} as const satisfies Partial<Record<keyof ScenePalette, string>>

const paints = new Map<string, keyof typeof roles>()
for (const role of Object.keys(roles) as (keyof typeof roles)[]) {
  for (const color of roles[role].split(" ")) paints.set(color, role)
}

export function themeIllustration(svg: string, palette: ScenePalette): string {
  // A standalone SVG uses black as the default fill, including unmarked labels.
  return svg
    .replace(
      /\b(fill|stroke|stop-color)="([^"]+)"/g,
      (match, attr: string, paint: string) => {
        const role = paints.get(paint)
        return role ? `${attr}="${palette[role]}"` : match
      }
    )
    .replace(/<svg\b[^>]*>/, (tag) =>
      tag.includes(' fill="')
        ? tag
        : tag.slice(0, -1) + ` fill="${palette.ink}">`
    )
}
