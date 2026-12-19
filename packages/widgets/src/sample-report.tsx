"use client"

import { useMemo } from "react"
import SampleChart from "./sample-chart"
import {
  displayX,
  formatValue,
  summarize,
  type SampleView,
} from "./sample-data"
import SampleTable from "./sample-table"

export default function SampleReport(props: SampleView) {
  const {
    samples,
    step,
    onSeek,
    columns,
    title,
    description,
    highlight,
    details,
    servo,
  } = props
  const { peak, landmarks } = useMemo(
    () => summarize(samples, highlight),
    [samples, highlight]
  )
  const current = samples[step]
  const x = columns[0]!
  const y = columns[1]!
  const xUnit = x.unit ?? ""
  const yUnit = y.unit ?? ""
  const peakName =
    highlight === "min"
      ? "최솟값"
      : highlight === "absolute"
        ? "절댓값 최대"
        : "최댓값"
  return (
    <div className="mj-readout">
      <strong>{title}</strong>
      <div>{description}</div>
      <div className="mj-row">
        <button type="button" onClick={() => onSeek(peak.step)}>
          {servo
            ? `최대 간격 시점 ${displayX(peak, x)}${xUnit}`
            : `${x.label} ${displayX(peak, x)}${xUnit} 보기`}
        </button>
        <span>
          {servo ? "간격" : `${y.label} ${peakName}`}{" "}
          {formatValue(servo ? Math.abs(peak.y) : peak.y, y.digits)}
          {yUnit}
        </span>
      </div>
      <SampleChart {...props} />
      <strong>
        {current
          ? `현재 ${displayX(current, x)}${xUnit} · ${y.label} ${formatValue(current.y, y.digits)}${yUnit}`
          : "현재 설정은 표시 범위를 벗어났습니다."}
      </strong>
      {details?.[step] && (
        <div>
          <output>{details[step]}</output>
        </div>
      )}
      <div>
        {servo
          ? "그래프의 점이나 표의 시각을 누르면 그때의 움직임에서 멈춥니다."
          : "그래프나 표의 첫 열을 눌러 값을 선택하세요."}{" "}
        열 제목을 누르면 표가 정렬됩니다.
      </div>
      <SampleTable {...props} samples={landmarks} />
      {servo && <small>차이는 반올림하기 전의 값으로 계산합니다.</small>}
      <style jsx>{`
        small {
          display: block;
          text-align: center;
          margin-top: 0.4rem;
        }
        .mj-row {
          margin-top: 0.55rem;
        }
      `}</style>
    </div>
  )
}
