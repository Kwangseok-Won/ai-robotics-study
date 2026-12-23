"use client"

import { useState } from "react"
import { warehouseBoxes, warehouseCloud } from "@workspace/kinematics/opennav"
import panel from "./robot-digital-twin.module.css"
import styles from "./opennav.module.css"

const downloads = [
  ["kit", "kit.zip", "PC 실습 전체"],
  ["annotations", "annotations.zip", "CVAT 데이터셋"],
  ["png", "warehouse.png", "카메라 이미지"],
  ["xml", "annotations.xml", "CVAT 주석"],
  ["ply", "warehouse.ply", "CloudCompare"],
  ["pcd", "warehouse.pcd", "PCL"],
  ["yaml", "warehouse.yaml", "지도 설정"],
  ["pgm", "warehouse.pgm", "정적 지도"],
] as const

function verifyBoxes(text: string) {
  if (/<!DOCTYPE|<!ENTITY/i.test(text))
    return "문서 형식 선언이 없는 주석 XML을 선택하세요."
  const doc = new DOMParser().parseFromString(text, "application/xml")
  const images = doc.querySelectorAll("annotations > image")
  const frame = images[0]
  if (
    doc.querySelector("parsererror") ||
    images.length !== 1 ||
    frame?.getAttribute("width") !== "1000" ||
    frame.getAttribute("height") !== "700"
  )
    return "1000 × 700 이미지 한 장의 CVAT 주석 XML을 선택하세요."
  const boxes = frame.querySelectorAll("box")
  if (boxes.length !== 2)
    return `상자가 ${boxes.length}개입니다. shelf와 cart를 하나씩 그리세요.`
  const edges = ["왼쪽", "위쪽", "오른쪽", "아래쪽"]
  let largest = 0
  let edge = ""
  for (const label of ["shelf", "cart"] as const) {
    const box = Array.from(boxes).find(
      (el) => el.getAttribute("label") === label
    )
    if (!box || Number(box.getAttribute("rotation")) !== 0)
      return `${label} 상자의 이름과 회전을 확인하세요.`
    for (const [i, field] of ["xtl", "ytl", "xbr", "ybr"].entries()) {
      const value = box.getAttribute(field)?.trim()
      if (!value || !Number.isFinite(Number(value)))
        return "네 경계의 좌표를 숫자로 입력하세요."
      const error = Math.abs(Number(value) - warehouseBoxes[label][i]!)
      if (error > largest) {
        largest = error
        edge = `${label} 상자의 ${edges[i]} 변`
      }
    }
  }
  if (largest > 1)
    return `${edge}이 원본과 ${largest.toFixed(2)} px 다릅니다. 원본 좌표를 비교하세요.`
  return "두 상자의 경계가 기준값과 1 px 이내로 일치합니다."
}

function verifyPoints(text: string) {
  const rows = text
    .trim()
    .split(/\r?\n/)
    .map((row) => row.trim())
  const end = rows.indexOf("end_header")
  if (rows[0] !== "ply" || rows[1] !== "format ascii 1.0" || end < 0)
    return "CloudCompare에서 ASCII PLY 형식으로 저장하세요."
  const header = rows.slice(0, end)
  const count = Number(
    header.find((row) => row.startsWith("element vertex "))?.split(/\s+/)[2]
  )
  const fields = header
    .filter((line) => line.startsWith("property "))
    .map((line) => line.split(/\s+/).at(-1))
  const coords = ["x", "y", "z"].map((c) => fields.indexOf(c))
  const reference = warehouseCloud().filter((p) => count !== 28 || p[2] > 0)
  if (
    coords.includes(-1) ||
    count !== reference.length ||
    rows.length - end - 1 !== count
  )
    return "x, y, z가 있는 전체 91점 또는 바닥을 제외한 28점을 선택하세요."
  const expected = new Set(reference.map((p) => p.join(",")))
  for (const row of rows.slice(end + 1)) {
    const values = row.split(/\s+/)
    const xyz = coords.map((i) => Number(values[i]))
    if (!expected.delete(xyz.join(",")))
      return "점의 좌표나 중복 횟수가 다릅니다. 단위와 좌표 변환을 확인하세요."
  }
  return `${count}점의 x, y, z가 모두 일치합니다.`
}

function FileCheck({ kind }: { kind: "ply" | "xml" }) {
  const [message, setMessage] = useState("")
  const [reading, setReading] = useState(false)
  return (
    <div>
      <label>
        {kind === "ply" ? "CloudCompare · ASCII PLY" : "CVAT · XML"}
        <input
          type="file"
          disabled={reading}
          data-import={kind}
          accept={"." + kind}
          onChange={async (event) => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ""
            if (!file) return
            if (file.size > 256 * 1024) {
              setMessage("256 KiB 이하인 이 실습의 파일을 선택하세요.")
              return
            }
            setReading(true)
            try {
              const text = await file.text()
              setMessage(
                kind === "ply" ? verifyPoints(text) : verifyBoxes(text)
              )
            } catch {
              setMessage("파일을 읽을 수 없습니다. 형식을 확인하세요.")
            } finally {
              setReading(false)
            }
          }}
        />
      </label>
      <div data-verified={kind} role="status">
        {message}
      </div>
    </div>
  )
}

export function OpenNavFiles({ baseUrl = "/" }: { baseUrl?: string }) {
  return (
    <section className={`${panel.root} not-prose`} aria-label="창고 실습 파일">
      <div className={styles.files}>
        {downloads.map(([ext, name, label]) => (
          <a
            key={ext}
            href={baseUrl + "opennav/" + name}
            download={name}
            data-download={ext}
          >
            <strong>{label}</strong>
            <span>{name}</span>
          </a>
        ))}
      </div>
      <div className={styles.verify}>
        <strong>내보낸 파일 검사</strong>
        <div>
          선택한 파일은 이 브라우저 안에서만 원본과 비교합니다. 지도와 경로는
          그대로 유지됩니다.
        </div>
        <FileCheck kind="ply" />
        <FileCheck kind="xml" />
      </div>
    </section>
  )
}
