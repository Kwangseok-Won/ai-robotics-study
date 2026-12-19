import country from "../../../third_party/maxmind-test/GeoLite2-Country-Test.mmdb"
import city from "../../../third_party/maxmind-test/GeoLite2-City-Test.mmdb"
import asn from "../../../third_party/maxmind-test/GeoLite2-ASN-Test.mmdb"
import { lookup, readDatabase, validAddress } from "./geolite"

const samples = { Country: country, City: city, ASN: asn }

self.onmessage = async ({ data: { address, source, file } }) => {
  if (!validAddress(address)) {
    self.postMessage({ error: "올바른 IPv4 또는 IPv6 주소를 입력하세요." })
    return
  }
  try {
    const bytes = source === "file" ? await readDatabase(file) : samples[source]
    self.postMessage(lookup(bytes, address))
  } catch {
    self.postMessage({
      error:
        "파일을 읽을 수 없습니다. 최신 GeoLite2 Country, City, ASN 파일인지, 압축 해제 전후 크기가 각각 96 MiB 이하인지 확인하세요.",
    })
  }
}
