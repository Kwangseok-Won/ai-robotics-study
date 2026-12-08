/**
 * Numbers that the widgets write into SVG attributes.
 *
 * A widget renders twice: on the server (Node.js) for the static HTML, and again in
 * the browser, where React hydrates that HTML. ECMAScript lets each engine
 * approximate Math.sin, Math.cos, Math.exp, Math.atan2, Math.hypot, ** and the other
 * operations it marks as implementation-approximated, and Node's V8 and Chromium's
 * V8 do return different last bits for some inputs. A coordinate computed from them
 * can then print as -0.38366349782896614 on the server and as -0.3836634978289662
 * in the browser, and React's development build reports that the server attributes
 * do not match.
 *
 * So every number a widget computes for an SVG attribute (coordinates, radii, font
 * sizes, points, path data, viewBox) goes through svgNum, which keeps SVG_DECIMALS
 * decimals and writes -0 as 0. A last-bit difference is about 1e-16 of the value,
 * so both engines round to the same number unless the value lies within those last
 * bits of a rounding boundary. Constants and whole numbers, such as the degree grid
 * of the C-space widgets, come out the same in every engine and are written as they
 * are. test/server-render.test.tsx renders every widget with the Math results moved
 * by one or two units in the last place and checks that its SVG stays the same. The
 * numbers a widget shows as text keep their full precision and their own formats
 * (fmt and friends in exp-shared.tsx, vision-shared.tsx and cspace-shared.tsx).
 */

/**
 * Decimals kept in SVG attributes. The largest scale on screen is the top view of
 * DetectAndReach, about 420 CSS px per metre (1.1 m across 460 px), where rounding
 * to 0.0001 moves each coordinate by at most 0.00005 m, about 0.02 px, and a point
 * by at most 0.03 px.
 */
export const SVG_DECIMALS = 4

/** 10 ** SVG_DECIMALS, written out (** is one of the approximated operations). */
const SCALE = 1e4

/** An SVG attribute number with at most SVG_DECIMALS decimals; -0 becomes 0. */
export function svgNum(value: number): number {
  const rounded = Math.round(value * SCALE) / SCALE
  return rounded === 0 ? 0 : rounded
}

type Point = readonly [number, number]

/** The points attribute of a polyline or polygon: "x1,y1 x2,y2 ...". */
export function svgPoints(points: readonly Point[]): string {
  return points.map((p) => `${svgNum(p[0])},${svgNum(p[1])}`).join(" ")
}

/** The viewBox attribute: "minX minY width height". */
export function svgViewBox(
  minX: number,
  minY: number,
  width: number,
  height: number
): string {
  return [minX, minY, width, height].map((v) => svgNum(v)).join(" ")
}

/** x1, y1, x2, y2 of a line from a to b, for spreading into <line>. */
export function svgLine(a: Point, b: Point) {
  return {
    x1: svgNum(a[0]),
    y1: svgNum(a[1]),
    x2: svgNum(b[0]),
    y2: svgNum(b[1]),
  }
}

/** cx, cy, r of a circle, for spreading into <circle>. */
export function svgCircle(center: Point, r: number) {
  return { cx: svgNum(center[0]), cy: svgNum(center[1]), r: svgNum(r) }
}
