/**
 * Rigid-body motion helpers ported from the Modern Robotics MATLAB library
 * (third_party/modern-robotics/matlab, MIT License). Each function keeps the
 * structure of its MATLAB counterpart so results can be compared value by value.
 */

export type Vec3 = [number, number, number]
/** Screw axis or twist: angular part first, then linear part, as in Modern Robotics. */
export type Vec6 = [number, number, number, number, number, number]
export type Mat3 = [Vec3, Vec3, Vec3]
export type Row4 = [number, number, number, number]
export type Mat4 = [Row4, Row4, Row4, Row4]

/** Same threshold as NearZero.m. */
export function nearZero(value: number): boolean {
  return Math.abs(value) < 1e-6
}

export function identity3(): Mat3 {
  return [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
}

export function identity4(): Mat4 {
  return [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
}

export function norm3(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2])
}

/** VecToso3.m: 3-vector to its 3x3 skew-symmetric matrix. */
export function vecToSo3(omega: Vec3): Mat3 {
  return [
    [0, -omega[2], omega[1]],
    [omega[2], 0, -omega[0]],
    [-omega[1], omega[0], 0],
  ]
}

/** so3ToVec.m */
export function so3ToVec(so3: Mat3): Vec3 {
  return [so3[2][1], so3[0][2], so3[1][0]]
}

/** VecTose3.m: 6-vector twist to its 4x4 se(3) matrix. */
export function vecToSe3(v: Vec6): Mat4 {
  const w = vecToSo3([v[0], v[1], v[2]])
  return [
    [w[0][0], w[0][1], w[0][2], v[3]],
    [w[1][0], w[1][1], w[1][2], v[4]],
    [w[2][0], w[2][1], w[2][2], v[5]],
    [0, 0, 0, 0],
  ]
}

export function mul3(a: Mat3, b: Mat3): Mat3 {
  const row = (r: Vec3): Vec3 => [
    r[0] * b[0][0] + r[1] * b[1][0] + r[2] * b[2][0],
    r[0] * b[0][1] + r[1] * b[1][1] + r[2] * b[2][1],
    r[0] * b[0][2] + r[1] * b[1][2] + r[2] * b[2][2],
  ]
  return [row(a[0]), row(a[1]), row(a[2])]
}

export function mul4(a: Mat4, b: Mat4): Mat4 {
  const row = (r: Row4): Row4 => [
    r[0] * b[0][0] + r[1] * b[1][0] + r[2] * b[2][0] + r[3] * b[3][0],
    r[0] * b[0][1] + r[1] * b[1][1] + r[2] * b[2][1] + r[3] * b[3][1],
    r[0] * b[0][2] + r[1] * b[1][2] + r[2] * b[2][2] + r[3] * b[3][2],
    r[0] * b[0][3] + r[1] * b[1][3] + r[2] * b[2][3] + r[3] * b[3][3],
  ]
  return [row(a[0]), row(a[1]), row(a[2]), row(a[3])]
}

function scale3(m: Mat3, s: number): Mat3 {
  return m.map((row) => row.map((x) => x * s)) as Mat3
}

function add3(...ms: Mat3[]): Mat3 {
  const zero: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  return ms.reduce<Mat3>(
    (acc, m) => [
      [acc[0][0] + m[0][0], acc[0][1] + m[0][1], acc[0][2] + m[0][2]],
      [acc[1][0] + m[1][0], acc[1][1] + m[1][1], acc[1][2] + m[1][2]],
      [acc[2][0] + m[2][0], acc[2][1] + m[2][1], acc[2][2] + m[2][2]],
    ],
    zero
  )
}

/** Matrix times vector for 3x3 matrices. */
export function mulVec3(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ]
}

/** MatrixExp3.m: Rodrigues' formula for exp([omega] theta). */
export function matrixExp3(so3: Mat3): Mat3 {
  const omegaTheta = so3ToVec(so3)
  if (nearZero(norm3(omegaTheta))) return identity3()
  const theta = norm3(omegaTheta)
  const omegaMat = scale3(so3, 1 / theta)
  return add3(
    identity3(),
    scale3(omegaMat, Math.sin(theta)),
    scale3(mul3(omegaMat, omegaMat), 1 - Math.cos(theta))
  )
}

/** MatrixExp6.m: exp([S] theta) for an se(3) matrix [S] theta. */
export function matrixExp6(se3: Mat4): Mat4 {
  const so3: Mat3 = [
    [se3[0][0], se3[0][1], se3[0][2]],
    [se3[1][0], se3[1][1], se3[1][2]],
    [se3[2][0], se3[2][1], se3[2][2]],
  ]
  const v: Vec3 = [se3[0][3], se3[1][3], se3[2][3]]
  const omegaTheta = so3ToVec(so3)
  if (nearZero(norm3(omegaTheta))) {
    return [
      [1, 0, 0, v[0]],
      [0, 1, 0, v[1]],
      [0, 0, 1, v[2]],
      [0, 0, 0, 1],
    ]
  }
  const theta = norm3(omegaTheta)
  const omegaMat = scale3(so3, 1 / theta)
  const r = matrixExp3(so3)
  const g = add3(
    scale3(identity3(), theta),
    scale3(omegaMat, 1 - Math.cos(theta)),
    scale3(mul3(omegaMat, omegaMat), theta - Math.sin(theta))
  )
  const p = mulVec3(g, [v[0] / theta, v[1] / theta, v[2] / theta])
  return [
    [r[0][0], r[0][1], r[0][2], p[0]],
    [r[1][0], r[1][1], r[1][2], p[1]],
    [r[2][0], r[2][1], r[2][2], p[2]],
    [0, 0, 0, 1],
  ]
}

/**
 * FKinSpace.m: space form of the product of exponentials formula,
 * T(theta) = exp([S1] theta1) ... exp([Sn] thetan) M.
 */
export function fkInSpace(m: Mat4, screwAxes: Vec6[], thetas: number[]): Mat4 {
  if (screwAxes.length !== thetas.length) {
    throw new Error("screwAxes and thetas must have the same length")
  }
  let t = m
  for (let i = thetas.length - 1; i >= 0; i--) {
    // Both indexes are in range because the lengths were checked above.
    const s = screwAxes[i]!
    const theta = thetas[i]!
    const twist = s.map((x) => x * theta) as Vec6
    t = mul4(matrixExp6(vecToSe3(twist)), t)
  }
  return t
}

/** RpToTrans.m: rotation matrix and position vector to a 4x4 transformation matrix. */
export function rpToTrans(r: Mat3, p: Vec3): Mat4 {
  return [
    [r[0][0], r[0][1], r[0][2], p[0]],
    [r[1][0], r[1][1], r[1][2], p[1]],
    [r[2][0], r[2][1], r[2][2], p[2]],
    [0, 0, 0, 1],
  ]
}

/** TransToRp.m: split a transformation matrix into its rotation and position. */
export function transToRp(t: Mat4): { r: Mat3; p: Vec3 } {
  return {
    r: [
      [t[0][0], t[0][1], t[0][2]],
      [t[1][0], t[1][1], t[1][2]],
      [t[2][0], t[2][1], t[2][2]],
    ],
    p: [t[0][3], t[1][3], t[2][3]],
  }
}

/** TransInv.m: inverse of a transformation matrix, [R^T, -R^T p; 0, 1] (Eq. 3.64). */
export function transInv(t: Mat4): Mat4 {
  const { r, p } = transToRp(t)
  const rt: Mat3 = [
    [r[0][0], r[1][0], r[2][0]],
    [r[0][1], r[1][1], r[2][1]],
    [r[0][2], r[1][2], r[2][2]],
  ]
  const q = mulVec3(rt, p)
  return rpToTrans(rt, [-q[0], -q[1], -q[2]])
}
