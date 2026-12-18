"use client"

import { useMemo } from "react"
import ServoChart from "./servo-chart"
import { formatServo, servoSummary, type ServoViewProps } from "./servo-data"
import ServoTable from "./servo-table"

export default function ServoReport({ rows, step, onSeek }: ServoViewProps) {
  const { peak, landmarks } = useMemo(() => servoSummary(rows), [rows])
  const current = rows[step]!
  return (
    <div className="mj-readout">
      <strong>두 모델의 오차는 언제 가장 많이 벌어질까요?</strong>
      <div>
        차이 = MuJoCo 오차 − 이상적 모델의 오차입니다. 양수이면 MuJoCo에 오차가
        더 많이 남았습니다.
      </div>
      <div className="mj-row">
        <button type="button" onClick={() => onSeek(peak.step)}>
          최대 간격 시점 {peak.time.toFixed(2)}초
        </button>
        <span>간격 {formatServo(Math.abs(peak.delta))}°</span>
      </div>
      <ServoChart rows={rows} step={step} onSeek={onSeek} />
      <strong>
        현재 {current.time.toFixed(2)}초 · 차이 {formatServo(current.delta)}°
      </strong>
      <div>
        그래프의 점이나 표의 시각을 누르면 그때의 움직임에서 멈춥니다. 열 제목을
        누르면 표가 정렬됩니다.
      </div>
      <ServoTable rows={landmarks} step={step} onSeek={onSeek} />
      <small>차이는 반올림하기 전의 값으로 계산합니다.</small>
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
