import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { OsqpReuse } from "../src/osqp-reuse"

// Published Table 7, p. 663. The reported speedups use more precision
// than is available in the displayed times in seconds.
it.each([
  [20, 0.007, 0.002, 4.021, 89.5, 32.75, 2.733],
  [40, 0.014, 0.005, 2.691, 29, 27.25, 1.064],
  [60, 0.035, 0.013, 2.673, 33.75, 33, 1.023],
  [80, 0.067, 0.022, 3.079, 32, 31.75, 1.008],
] as const)(
  "compares the two MPC measurements for %i states",
  (n, t0, t1, time, i0, i1, iterations) => {
    const html = renderToStaticMarkup(<OsqpReuse initialStates={n} />)
    expect(html).toContain(`aria-pressed="true">${n}개`)
    expect(html).toContain(`${t0 * 1000} ms`)
    expect(html).toContain(`${t1 * 1000} ms`)
    expect(html).toContain(`${time}배`)
    expect(html).toContain(`${i0.toFixed(2)}회`)
    expect(html).toContain(`${i1.toFixed(2)}회`)
    expect(html).toContain(`${iterations}배`)
    const widths = Array.from(
      html.matchAll(/<rect[^>]* width="([\d.]+)"/g),
      (m) => Number(m[1])
    )
    expect(widths).toHaveLength(4)
    expect(widths[1]! / widths[0]!).toBeCloseTo(t1 / t0, 5)
    expect(widths[3]! / widths[2]!).toBeCloseTo(i1 / i0, 5)
  }
)
