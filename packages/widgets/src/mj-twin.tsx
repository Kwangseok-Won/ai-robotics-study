"use client"

import { useMemo, useState } from "react"
import type { MainModule } from "@mujoco/mujoco"
import { LessonData } from "./lesson-data"
import { useMjModel } from "./mj-shared"
import { routeSweep, xml } from "./mj-twin-model"
import { formatValue } from "./sample-data"

const timeColumn = { label: "시각", unit: "초", digits: 0 }
const east = { label: "동쪽 E", unit: "m" }
const north = { label: "북쪽 N", unit: "m" }
const velocity = ["동쪽 속도", "북쪽 속도", "속력"].map((label) => ({
  label,
  unit: "m/s",
}))
const columns = {
  east: [timeColumn, east, north, ...velocity],
  north: [timeColumn, north, east, ...velocity],
}

export default function Twin({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, xml)
  const sweep = useMemo(() => sim && routeSweep(mj, sim), [mj, sim])
  const [time, setTime] = useState(10)
  const [axis, setAxis] = useState<"east" | "north">("east")
  if (!sweep) return null
  const point = sweep.readings[time]!
  return (
    <>
      <strong>로봇이 가장 동쪽에 있을 때 어느 방향으로 움직일까요?</strong>
      <div>
        출발점에서 북쪽으로 20 m 떨어진 곳에 회전 joint를 둡니다. 길이 20 m인
        막대를 위에서 볼 때 반시계 방향으로 40초에 한 바퀴씩 돌립니다. 이 기구학
        모형에서 막대 끝점이 로봇의 위치를 나타냅니다. MuJoCo는 지정한 회전각과
        각속도로 끝점의 위치와 속도를 구합니다. 바퀴에 작용하는 힘과 미끄러짐은
        생략합니다.
      </div>
      <div className="mj-sliders">
        <label>
          주행 시각 <b>{time}초</b>
          <input
            type="range"
            min={0}
            max={40}
            step={1}
            value={time}
            aria-label="MuJoCo 주행 시각"
            aria-valuetext={time + "초"}
            onChange={(event) => setTime(event.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <div className="mj-row">
        {[0, 10, 20, 30, 40].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={time === t}
            onClick={() => setTime(t)}
          >
            {t}초
          </button>
        ))}
      </div>
      <div className="mj-readout" aria-live="polite">
        <div>
          위치 (E, N) = ({formatValue(point.east)}, {formatValue(point.north)})
          m
        </div>
        <div>
          속도 (동쪽, 북쪽) = ({formatValue(point.ve)}, {formatValue(point.vn)})
          m/s
        </div>
        <div>
          속력 <strong>{formatValue(point.speed)} m/s</strong>
        </div>
        {time === 10 &&
          "동쪽 좌표가 최대일 때 동쪽 속도는 0입니다. 로봇은 북쪽으로 움직입니다."}
      </div>
      <div className="mj-row">
        그래프 세로축
        <button
          type="button"
          aria-pressed={axis === "east"}
          onClick={() => setAxis("east")}
        >
          동쪽 E
        </button>
        <button
          type="button"
          aria-pressed={axis === "north"}
          onClick={() => setAxis("north")}
        >
          북쪽 N
        </button>
      </div>
      <LessonData
        title="동쪽과 북쪽 좌표가 최대가 되는 시각을 비교하세요."
        description="1초 간격으로 계산했습니다. 그래프에서 좌표가 가장 큰 시각을 고르고 전체 표에서 그 방향의 속도가 0인지 확인하세요."
        columns={columns[axis]}
        rows={sweep[axis]}
        step={time}
        onSeek={setTime}
      />
    </>
  )
}
