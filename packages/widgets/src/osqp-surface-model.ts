import { jointCost } from "@workspace/kinematics/osqp"

export type Inputs = readonly [number, number]
export type SurfaceFrame = {
  limit: number
  hard: boolean
  current: Inputs
  projected: Inputs | null
  solution: Inputs | null
}

export const textureSize = 768
export const beta = 0.69
export const distance = (aspect: number) => 6.7 / Math.min(1, aspect)

// Babylon.js uses +Z for depth, Three.js uses -Z. Both use +Y for height.
export function vertex(
  [a, b]: Inputs,
  depth: number
): [number, number, number] {
  return [a + 1.5, (jointCost(a, b) - 46) / 17, (b + 1.5) * depth]
}

export function surfaceGrid(depth: number) {
  const positions: number[] = [],
    indices: number[] = [],
    uvs: number[] = []
  const n = 72
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) {
      const k = j * (n + 1) + i
      const u = i / n,
        v = j / n
      positions.push(...vertex([u * 3 - 3, v * 3 - 3], depth))
      uvs.push(u, v)
      if (i < n && j < n)
        indices.push(k, k + 1, k + n + 1, k + n + 1, k + 1, k + n + 2)
    }
  }
  return { positions, indices, uvs }
}

// With b=-4-a, both bounds reduce to -U <= a <= U-4 in this lesson.
export function feasibleSegment(limit: number): [Inputs, Inputs] | null {
  return limit < 2
    ? null
    : [
        [-limit, limit - 4],
        [limit - 4, -limit],
      ]
}

export function paintSurface(
  c: CanvasRenderingContext2D,
  { limit, hard }: Pick<SurfaceFrame, "limit" | "hard">
) {
  const scale = textureSize / 3
  c.save()
  c.setTransform(scale, 0, 0, -scale, textureSize, 0)
  // Nested level sets of J around (-2,-1). Paint each band independently
  // of the camera so both engines use the same colours at the same inputs.
  function bands(allowed: boolean) {
    c.fillStyle = allowed ? "#c5f5da" : "#dfeaf2"
    c.fillRect(-3, -3, 3, 3)
    c.save()
    c.translate(-2, -1)
    c.rotate(Math.atan2(4, 1) / 2)
    c.scale(
      1 / Math.sqrt((9 + Math.sqrt(17)) / 2),
      1 / Math.sqrt((9 - Math.sqrt(17)) / 2)
    )
    for (let i = 32; i >= 2; i -= 2) {
      c.beginPath()
      c.arc(0, 0, Math.sqrt(i), 0, 2 * Math.PI)
      c.fillStyle = allowed
        ? `hsl(172 56% ${36 + 1.5 * i}%)`
        : `hsl(209 35% ${61 + i}%)`
      c.fill()
    }
    c.restore()
  }
  bands(false)
  c.save()
  c.beginPath()
  c.rect(-limit, -limit, limit, limit)
  c.clip()
  if (!hard) bands(true)
  c.restore()
  for (let i = -3; i <= 0; i += 0.5) {
    c.lineWidth = Number.isInteger(i) ? 0.013 : 0.008
    c.strokeStyle = Number.isInteger(i) ? "#344b6777" : "#ffffff99"
    c.beginPath()
    c.moveTo(i, -3)
    c.lineTo(i, 0)
    c.moveTo(-3, i)
    c.lineTo(0, i)
    c.stroke()
  }
  c.strokeStyle = "#304b6a"
  c.lineWidth = 0.025
  c.strokeRect(-3, -3, 3, 3)
  c.strokeStyle = "#005d57"
  if (!hard) {
    c.lineWidth = 0.04
    c.strokeRect(-limit, -limit, limit, limit)
  } else {
    const segment = feasibleSegment(limit)
    if (segment) {
      c.lineCap = "round"
      c.beginPath()
      c.moveTo(...segment[0])
      c.lineTo(...segment[1])
      c.lineWidth = 0.11
      c.strokeStyle = "#f1fffc"
      c.stroke()
      c.lineWidth = 0.066
      c.strokeStyle = "#006e5e"
      c.stroke()
    }
  }
  c.restore()
}

// Screen-space labels stay readable even when the camera turns edge-on.
export function positionLabels(
  host: HTMLElement,
  frame: SurfaceFrame,
  project: (inputs: Inputs) => Inputs
) {
  const positions: Inputs[] = [
    [-3, -3],
    [-2, -3],
    [-1, -3],
    [0, -3],
    [0, -2],
    [0, -1],
    [0, 0],
    frame.current,
  ]
  if (frame.projected) positions.push(frame.projected)
  if (frame.solution) positions.push(frame.solution)
  positions.forEach((point, i) => {
    const label = host.children[i] as HTMLElement | undefined
    if (!label) return
    const [x, y] = project(point)
    label.style.left = x * 100 + "%"
    label.style.top = y * 100 + "%"
    label.style.visibility = "visible"
  })
}
