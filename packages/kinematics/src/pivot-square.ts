import { mul3, mulVec3, type Mat3 } from "./se3"

type Point = [number, number]

const vertices: Point[] = [
  [1, 1],
  [2, 1],
  [2, 2],
  [1, 2],
]

function translate(x: number, y: number): Mat3 {
  return [
    [1, 0, x],
    [0, 1, y],
    [0, 0, 1],
  ]
}

/** Jia, Homogeneous Transformations, Example 2. Rotate around the second vertex. */
export function rotateSquare(degrees: number): Point[] {
  const [x, y] = vertices[1]!
  const angle = (degrees * Math.PI) / 180
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const rotation: Mat3 = [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ]
  const transform = mul3(translate(x, y), mul3(rotation, translate(-x, -y)))
  return vertices.map(([a, b]) => {
    const [u, v] = mulVec3(transform, [a, b, 1])
    return [u, v]
  })
}
