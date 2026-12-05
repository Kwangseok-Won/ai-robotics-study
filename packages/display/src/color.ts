/**
 * Colour arithmetic for the contrast checks: OKLCH and sRGB conversions (CSS Color 4,
 * matrices from https://bottosson.github.io/posts/oklab/) and the WCAG 2 contrast
 * ratio (https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio).
 */

/** sRGB colour with gamma-encoded channels in 0..1 and an alpha in 0..1. */
export interface Rgba {
  r: number
  g: number
  b: number
  alpha: number
}

export interface Oklch {
  l: number
  c: number
  h: number
}

/** The sRGB transfer function: linear light to gamma-encoded. */
export function srgbEncode(linear: number): number {
  const sign = linear < 0 ? -1 : 1
  const x = Math.abs(linear)
  return sign * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)
}

/** Inverse of srgbEncode. */
export function srgbDecode(encoded: number): number {
  const sign = encoded < 0 ? -1 : 1
  const x = Math.abs(encoded)
  return sign * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
}

/**
 * OKLCH to linear-light sRGB. The result may lie outside 0..1 when the colour is
 * outside the sRGB gamut; see isInGamut.
 */
export function oklchToLinearSrgb({
  l,
  c,
  h,
}: Oklch): [number, number, number] {
  const hue = (h * Math.PI) / 180
  const a = c * Math.cos(hue)
  const b = c * Math.sin(hue)
  const l1 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m1 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s1 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1,
    -1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1,
    -0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1,
  ]
}

/** Linear-light sRGB to OKLCH (hue in degrees, 0 for greys). */
export function linearSrgbToOklch([r, g, b]: [number, number, number]): Oklch {
  const l1 = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m1 = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s1 = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const l = 0.2104542553 * l1 + 0.793617785 * m1 - 0.0040720468 * s1
  const a = 1.9779984951 * l1 - 2.428592205 * m1 + 0.4505937099 * s1
  const bb = 0.0259040371 * l1 + 0.7827717662 * m1 - 0.808675766 * s1
  const c = Math.hypot(a, bb)
  const h = c < 1e-7 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360
  return { l, c, h }
}

/** True when every linear channel lies in 0..1 (with a small tolerance). */
export function isInGamut(
  linear: readonly [number, number, number],
  tolerance = 1e-3
): boolean {
  return linear.every((x) => x >= -tolerance && x <= 1 + tolerance)
}

/** OKLCH to gamma-encoded sRGB, clipped to the gamut. */
export function oklchToRgba(color: Oklch, alpha = 1): Rgba {
  const [r, g, b] = oklchToLinearSrgb(color).map((x) =>
    Math.min(1, Math.max(0, srgbEncode(x)))
  ) as [number, number, number]
  return { r, g, b, alpha }
}

export function rgbaToOklch(color: Rgba): Oklch {
  return linearSrgbToOklch([
    srgbDecode(color.r),
    srgbDecode(color.g),
    srgbDecode(color.b),
  ])
}

/** #rgb, #rgba, #rrggbb or #rrggbbaa. */
export function parseHex(hex: string): Rgba {
  const m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(hex.trim())
  if (!m) throw new Error(`Not a hex colour: ${hex}`)
  let digits = m[1]!
  if (digits.length <= 4) digits = [...digits].map((d) => d + d).join("")
  const byte = (i: number) => parseInt(digits.slice(i, i + 2), 16) / 255
  return {
    r: byte(0),
    g: byte(2),
    b: byte(4),
    alpha: digits.length === 8 ? byte(6) : 1,
  }
}

export function toHex({ r, g, b }: Rgba): string {
  return `#${[r, g, b]
    .map((x) =>
      Math.round(Math.min(1, Math.max(0, x)) * 255)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`
}

/** Round each channel to 8 bits, as the colour reaches the screen. */
export function quantize(color: Rgba): Rgba {
  const q = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 255) / 255
  return { r: q(color.r), g: q(color.g), b: q(color.b), alpha: color.alpha }
}

/** Source-over compositing in gamma-encoded sRGB, as browsers paint. */
export function composite(top: Rgba, bottom: Rgba): Rgba {
  const a = top.alpha + bottom.alpha * (1 - top.alpha)
  if (a === 0) return { r: 0, g: 0, b: 0, alpha: 0 }
  const mix = (t: number, u: number) =>
    (t * top.alpha + u * bottom.alpha * (1 - top.alpha)) / a
  return {
    r: mix(top.r, bottom.r),
    g: mix(top.g, bottom.g),
    b: mix(top.b, bottom.b),
    alpha: a,
  }
}

/** WCAG 2 relative luminance of an opaque colour, after 8-bit rounding. */
export function relativeLuminance(color: Rgba): number {
  const { r, g, b } = quantize(color)
  return (
    0.2126 * srgbDecode(r) + 0.7152 * srgbDecode(g) + 0.0722 * srgbDecode(b)
  )
}

/**
 * WCAG 2 contrast ratio of a foreground over an opaque background. A translucent
 * foreground is composited over the background first.
 */
export function contrastRatio(foreground: Rgba, background: Rgba): number {
  if (background.alpha < 1) {
    throw new Error("contrastRatio needs an opaque background")
  }
  const fg =
    foreground.alpha < 1 ? composite(foreground, background) : foreground
  const l1 = relativeLuminance(fg)
  const l2 = relativeLuminance(background)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}
