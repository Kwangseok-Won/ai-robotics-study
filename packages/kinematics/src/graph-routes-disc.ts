/**
 * The disc of an absolute encoder: each ring holds one bit of the sector number. A Gray code
 * changes one bit from sector to sector, so it is a Hamiltonian cycle on the corners of a
 * cube.
 */

export type Code = "natural" | "gray"

/** Gray code of a number: neighbouring numbers differ in one bit. */
export const grayCode = (number: number) => number ^ (number >> 1)

/** Number behind a Gray code. */
export function fromGray(code: number) {
  let number = code
  for (let rest = code >> 1; rest > 0; rest >>= 1) number ^= rest
  return number
}

/** Bits of a number, the most significant one first. */
export const bitsOf = (number: number, tracks: number) =>
  Array.from({ length: tracks }, (_, i) => (number >> (tracks - 1 - i)) & 1)

export const fromBits = (bits: readonly number[]) =>
  bits.reduce((number, bit) => 2 * number + bit, 0)

/** What is written on the disc in a sector, counted counterclockwise from the right. */
export const codeAt = (sector: number, tracks: number, code: Code) =>
  bitsOf(code === "gray" ? grayCode(sector) : sector, tracks)

/** Middle of a sector in degrees: the angle that a reading stands for. */
export const sectorMiddle = (sector: number, tracks: number) =>
  ((sector + 0.5) * 360) / 2 ** tracks

/** The sector that a reading stands for. */
export const sectorOf = (bits: readonly number[], code: Code) =>
  code === "gray" ? fromGray(fromBits(bits)) : fromBits(bits)

/**
 * The bits under the sensors at an angle in degrees. On the border of two sectors a bit
 * that differs between them may be read as 0 or 1: null.
 */
export function bitsUnder(angle: number, tracks: number, code: Code) {
  const sectors = 2 ** tracks
  const place = (angle * sectors) / 360
  const after = codeAt(Math.floor(place) % sectors, tracks, code)
  if (!Number.isInteger(place)) return after
  const before = codeAt((place - 1 + sectors) % sectors, tracks, code)
  return after.map((bit, i) => (bit === before[i] ? bit : null))
}

/** Angle between two directions, 0 to 180 degrees. */
export function angleBetween(a: number, b: number) {
  const turn = Math.abs(a - b) % 360
  return Math.min(turn, 360 - turn)
}

/** Largest error in degrees that sensors on a border can cause. */
export function worstError(angle: number, tracks: number, code: Code) {
  const bits = bitsUnder(angle, tracks, code)
  const open = bits.flatMap((bit, i) => (bit === null ? [i] : []))
  return Math.max(
    ...Array.from({ length: 2 ** open.length }, (_, choice) => {
      const read = bits.map((bit, i) => bit ?? (choice >> open.indexOf(i)) & 1)
      return angleBetween(angle, sectorMiddle(sectorOf(read, code), tracks))
    })
  )
}

/** Distance between the tips of an arm at two angles that differ by an error in degrees. */
export const tipShift = (length: number, error: number) =>
  2 * length * Math.sin((error * Math.PI) / 360)
