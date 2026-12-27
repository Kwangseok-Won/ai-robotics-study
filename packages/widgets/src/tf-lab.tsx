"use client"

import { useState } from "react"
import { tfWall } from "@workspace/kinematics/tf-wall"
import { Choices, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"

const x = (metres: number) => 15 + 53 * metres
const times = [
  { value: "stamp", label: "측정 시각" },
  { value: "latest", label: "최신 시각" },
] as const

function TfTree() {
  const children = ["차 A", "차 B", "위성 C", "달 D"]
  return (
    <RebuiltFigure
      label="지구와 네 좌표계의 연결"
      title="어느 좌표계를 거쳐야 할까요?"
      source={{
        name: "ROS 2 Lyrical, Properties of tf2",
        href: "https://docs.ros.org/en/lyrical/ROS-Framework/interfaces/Working-with-interfaces/About-Tf2/About-Tf2.html#properties-of-tf2",
      }}
      note="공식 그림의 네 가지를 위아래로 배치했습니다. 점을 옮겨 읽을 때 거치는 두 가지를 굵게 표시했습니다."
    >
      <svg
        viewBox="0 0 300 156"
        width="100%"
        style={{ display: "block", margin: "auto", maxWidth: 410 }}
        role="img"
        aria-label="지구 E가 부모이고 자동차 A와 B, 위성 C, 달 D가 자식입니다. 차 A가 관측한 점을 차 B에서 보려면 E를 거칩니다."
        fill="currentColor"
        textAnchor="middle"
        fontSize="14"
      >
        <text x="150" y="19" fontWeight="bold">
          지구 E
        </text>
        {children.map((name, i) => {
          const a = 39 + i * 74
          return (
            <g
              key={name}
              color={i < 2 ? "var(--fr-accent)" : "var(--fr-muted)"}
            >
              <path
                d={`M150 27 L${a} 67 V80`}
                fill="none"
                stroke="currentColor"
                strokeWidth={i < 2 ? 3 : 1.5}
              />
              <path d={`M${a} 85l-5 -8h10Z`} fill="currentColor" />
              <text
                x={a}
                y={106}
                fontWeight={i < 2 ? "bold" : "normal"}
                fill="currentColor"
              >
                {name}
              </text>
            </g>
          )
        })}
        <text x="150" y="140">
          관측점의 좌표 계산 순서 A → E → B
        </text>
      </svg>
    </RebuiltFigure>
  )
}

export function TfLab({ tree = false }: { tree?: boolean }) {
  const [mode, setMode] = useState<"stamp" | "latest">("stamp")
  const [lag, setLag] = useState("1")
  if (tree) return <TfTree />
  const original = tfWall(0, "stamp")
  const record = tfWall(Number(lag), mode)
  const answer = `표시한 벽 ${fmt(record.displayed)} m · 오차 ${fmt(record.error)} m`
  return (
    <RebuiltFigure
      label="TF로 옮긴 벽의 위치"
      title="같은 거리 2.75 m를 언제의 자세로 읽었나요?"
      source={{
        name: "ROS 2 Lyrical, tf2의 위치 변환",
        href: "https://docs.ros.org/en/lyrical/ROS-Framework/interfaces/Working-with-interfaces/About-Tf2/About-Tf2.html#position",
      }}
      note="차가 관측한 점을 지상에서 읽는 예를 로봇과 라이다로 바꾸었습니다. 거리와 시각은 이 수업에서 정했습니다."
    >
      <Choices
        label="TF 기준"
        value={mode}
        onChange={setMode}
        options={times}
      />
      <Choices
        label="수신 지연"
        value={lag}
        onChange={setLag}
        options={["0", "0.5", "1"].map((value) => ({
          value,
          label: value + "초",
        }))}
      />
      <svg
        viewBox="0 0 300 199"
        width="100%"
        style={{ display: "block", maxWidth: 465, margin: "0 auto" }}
        role="img"
        aria-label={answer}
        fontSize="14"
        fill="currentColor"
      >
        {[0, 1, 2, 3, 4, 5].map((tick) => (
          <g key={tick}>
            <path d={`M${x(tick)} 34V169`} stroke="var(--fr-border)" />
            <text textAnchor="middle" x={x(tick)} y={188}>
              {tick}
            </text>
          </g>
        ))}
        <path
          d={`M${x(4)} 34V169`}
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <text x={x(4)} y={24} textAnchor="middle">
          실제 벽
        </text>
        <text x={x(5)} y={24} textAnchor="middle">
          m
        </text>
        {[original, record].map(({ base, sensor, displayed, lookup }, i) => (
          <g key={i} transform={`translate(0 ${i === 0 ? 68 : 145})`}>
            <text x="5" y="-19" fontWeight="bold">
              {i === 0 ? "측정" : "표시"} {lookup}초
            </text>
            <rect
              x={x(base) - 12}
              y="-9"
              width="24"
              height="18"
              rx="4"
              fill="var(--fr-muted)"
              opacity=".28"
            />
            <path
              d={`M${x(base)} 0H${x(sensor)}`}
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle cx={x(base)} cy="0" r="3.5" />
            <rect
              x={x(sensor) - 4}
              y="-4"
              width="8"
              height="8"
              fill="var(--fr-accent)"
            />
            <path
              d={`M${x(sensor)} 0H${x(displayed)}`}
              stroke="var(--fr-accent)"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              x={x((sensor + displayed) / 2)}
              y="-9"
              fontSize="13"
            >
              2.75 m
            </text>
            <circle cx={x(displayed)} cy="0" r="6" fill="var(--fr-force)" />
          </g>
        ))}
      </svg>
      <strong aria-live="polite">{answer}</strong>
      <div>
        로봇 중심 {fmt(record.base)} m에서 센서까지 0.25 m, 센서에서 잰 거리는{" "}
        {fmt(record.range)} m입니다.
      </div>
    </RebuiltFigure>
  )
}
