import { readFileSync } from "node:fs"
import { gzipSync } from "node:zlib"
import { expect, it, vi } from "vitest"
import { lookup, readDatabase } from "../src/geolite"

function fixture(edition: "Country" | "City" | "ASN") {
  const path = `../../../third_party/maxmind-test/GeoLite2-${edition}-Test.mmdb`
  return new Uint8Array(readFileSync(new URL(path, import.meta.url)))
}

const country = fixture("Country")
const city = fixture("City")
const london = "81.2.69.160"

it("distinguishes the estimated country from the registration country", () => {
  const result = lookup(country, london)
  expect(result.edition).toBe("Country")
  expect(result.date).toBe("2026-10-22")
  const rows = new Map(result.rows)
  expect(rows.get("추정 국가")).toContain("GB")
  expect(rows.get("사업자 등록국")).toContain("US")
})

it("reports the city with its accuracy radius", () => {
  const result = lookup(city, london)
  expect(result.edition).toBe("City")
  const rows = new Map(result.rows)
  expect(rows.get("추정 도시")).toBe("London")
  expect(rows.get("정확도 반경")).toBe("100 km")
})

it("handles IPv6 and an address absent from the same database", () => {
  const result = lookup(country, "2001:220::")
  expect(new Map(result.rows).get("추정 국가")).toContain("KR")
  expect(lookup(country, "192.0.2.1").rows).toBeNull()
})

it("reads the autonomous system number from the ASN edition", () => {
  const result = lookup(fixture("ASN"), "89.160.20.128")
  expect(result.edition).toBe("ASN")
  expect(new Map(result.rows).get("자율 시스템 번호")).toBe("AS29518")
})

it.each([
  "",
  "example.com",
  "1.2.3",
  "256.0.0.1",
  "81.2.69.160/24",
  "2001:::1",
])(
  "rejects invalid address %j instead of returning a lookup miss",
  (address) => {
    expect(() => lookup(country, address)).toThrow()
  }
)

it("rejects a truncated MMDB and an unsupported database type", () => {
  expect(() => lookup(country.subarray(0, 256), london)).toThrow()
  // Replace only the edition name, preserving the MMDB metadata layout.
  const other = country.slice()
  const offset = Buffer.from(other).lastIndexOf("GeoLite2-Country")
  expect(offset).toBeGreaterThan(0)
  other.set(new TextEncoder().encode("GeoLite2-Unknown"), offset)
  expect(() => lookup(other, london)).toThrow()
})

it("recognizes raw and gzip data by content without a filename", async () => {
  const compressed = new Uint8Array(gzipSync(city))
  for (const bytes of [city, compressed]) {
    const database = await readDatabase(new Blob([bytes]))
    expect(database).toEqual(city)
  }
})

it("rejects an empty file, empty gzip payload and corrupt gzip", async () => {
  await expect(readDatabase(new Blob())).rejects.toThrow()
  const empty = new Uint8Array(gzipSync(""))
  await expect(readDatabase(new Blob([empty]))).rejects.toThrow()
  const broken = new Uint8Array(gzipSync(country)).slice(0, -8)
  await expect(readDatabase(new Blob([broken]))).rejects.toThrow()
})

it("rejects files over 96 MiB before reading their contents", async () => {
  // Advertise an oversized file without allocating it in the test process.
  const file = new Blob([country])
  Object.defineProperty(file, "size", { value: 96 * 1024 * 1024 + 1 })
  const read = vi.spyOn(file, "arrayBuffer")
  await expect(readDatabase(file)).rejects.toThrow()
  expect(read).not.toHaveBeenCalled()
})
