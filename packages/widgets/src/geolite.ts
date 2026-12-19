import { Reader, type CityResponse, type AsnResponse } from "mmdb-lib"
import { ipv4, ipv6 } from "zod/mini"

const maxBytes = 96 * 1024 * 1024
const v4 = ipv4()
const v6 = ipv6()

export type GeoResult = {
  edition: "Country" | "City" | "ASN"
  date: string
  rows: [string, string][] | null
}
export type GeoReply = GeoResult | { error: string }

export function validAddress(address: string) {
  return (
    address.length <= 45 &&
    /^[0-9a-f:.]+$/i.test(address) &&
    (v4.safeParse(address).success || v6.safeParse(address).success)
  )
}

// Enforce both limits before constructing the reader. Never trust a size
// from a gzip footer or the extension of a local file.
export async function readDatabase(file: Blob) {
  if (!file.size || file.size > maxBytes) throw new Error("Invalid file size")
  const magic = new Uint8Array(await file.slice(0, 2).arrayBuffer())
  if (magic[0] !== 31 || magic[1] !== 139)
    return new Uint8Array(await file.arrayBuffer())

  const stream = file.stream().pipeThrough(new DecompressionStream("gzip"))
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      throw new Error("Decompressed file too large")
    }
    chunks.push(value)
  }
  if (!size) throw new Error("Empty database")
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return bytes
}

function label(text: unknown) {
  return typeof text === "string" && text.trim() && text.length <= 200
    ? text.trim()
    : "정보 없음"
}

function country(code: unknown) {
  if (typeof code !== "string" || !/^[A-Z]{2}$/.test(code)) return "정보 없음"
  const name = new Intl.DisplayNames("ko", { type: "region" }).of(code)
  return name && name !== code ? name + " (" + code + ")" : code
}

export function lookup(bytes: Uint8Array, address: string): GeoResult {
  if (!validAddress(address)) throw new Error("Invalid address")
  const db = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  // The metadata marker must be within the last 128 KiB (MMDB format v2).
  if (
    !db
      .subarray(-131072)
      .includes(Buffer.from("abcdef4d61784d696e642e636f6d", "hex"))
  )
    throw new Error("Missing metadata")
  const reader = new Reader<CityResponse & AsnResponse>(db)
  const {
    databaseType,
    buildEpoch,
    ipVersion,
    nodeCount,
    searchTreeSize,
    binaryFormatMajorVersion,
  } = reader.metadata
  const edition =
    databaseType === "GeoLite2-Country"
      ? "Country"
      : databaseType === "GeoLite2-City"
        ? "City"
        : databaseType === "GeoLite2-ASN"
          ? "ASN"
          : null
  if (
    !edition ||
    binaryFormatMajorVersion !== 2 ||
    ![4, 6].includes(ipVersion) ||
    !Number.isSafeInteger(nodeCount) ||
    nodeCount < 1 ||
    searchTreeSize + 16 >= db.length
  )
    throw new Error("Unsupported database")
  const date = buildEpoch.toISOString().slice(0, 10)
  const data =
    ipVersion === 4 && address.includes(":") ? null : reader.get(address)
  if (!data) return { edition, date, rows: null }
  const rows: [string, string][] = []
  if (edition === "ASN") {
    const n = data.autonomous_system_number
    rows.push(
      [
        "자율 시스템 번호",
        Number.isInteger(n) && n >= 0 && n <= 4294967295
          ? "AS" + n
          : "정보 없음",
      ],
      ["운영 조직", label(data.autonomous_system_organization)]
    )
  } else {
    rows.push(
      ["추정 국가", country(data.country?.iso_code)],
      ["사업자 등록국", country(data.registered_country?.iso_code)]
    )
    if (edition === "City") {
      const radius = data.location?.accuracy_radius
      rows.push(
        ["추정 도시", label(data.city?.names?.en)],
        [
          "정확도 반경",
          typeof radius === "number" && Number.isFinite(radius) && radius >= 0
            ? radius + " km"
            : "정보 없음",
        ]
      )
    }
  }
  return { edition, date, rows }
}
