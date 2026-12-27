"use client"

import { useId, useState } from "react"
import {
  alarmCounts,
  sensorReadings,
  type Pairing,
} from "@workspace/kinematics/probability-basics"
import { Choices, RangeField, Values, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum } from "./svg-number"

const blue = "var(--fr-accent)"
const red = "var(--fr-force)"
const grid = "var(--fr-border)"
const horizontal = (x: number) => svgNum(60 + 21 * (x - 96))
const vertical = (y: number) => svgNum(214 - 22 * (y - 100))

function SensorLab() {
  const [offset, setOffset] = useState("0")
  const [spread, setSpread] = useState("2")
  const [pairing, setPairing] = useState<Pairing>("rising")
  const s = sensorReadings(Number(offset), Number(spread), pairing)
  const points = s.x.map((x, i) => ({ x, y: s.y[i]!, index: i + 1 }))
  return (
    <RebuiltFigure
      label="거리 분포와 같은 순간에 잰 두 센서 값"
      title="측정값 네 쌍에서 중심과 퍼짐 찾기"
      source={{
        name: "Deep Learning 3.8절의 분산과 공분산",
        href: "https://www.deeplearningbook.org/contents/prob.html#pf9",
      }}
      note="교재의 기댓값을 네 기록의 평균으로 구했습니다. 두 센서의 거리와 짝짓는 순서는 수업에서 정했습니다."
    >
      <Choices
        label="X에 더할 값"
        value={offset}
        onChange={setOffset}
        options={[
          { value: "0", label: "0 cm" },
          { value: "3", label: "+3 cm" },
        ]}
      />
      <Choices
        label="X의 양 끝"
        value={spread}
        onChange={setSpread}
        options={[
          { value: "2", label: "평균 ±2 cm" },
          { value: "4", label: "평균 ±4 cm" },
        ]}
      />
      <Choices<Pairing>
        label="Y의 순서"
        value={pairing}
        onChange={setPairing}
        options={[
          { value: "rising", label: "뒤가 큼" },
          { value: "falling", label: "앞이 큼" },
          { value: "ends", label: "양 끝이 큼" },
        ]}
      />
      <div className="experiment">
        <svg
          viewBox="0 0 330 326"
          role="img"
          fontSize="14"
          fill="currentColor"
          aria-label={`위쪽은 X의 분포입니다. ${s.distribution.map(({ value, probability }) => value + " cm " + 100 * probability + "%").join(", ")}. 아래쪽은 X와 Y의 측정 쌍입니다. ${points.map(({ x, y }) => "(" + x + ", " + y + ")").join(", ")} cm.`}
        >
          <text x="8" y="17" fontWeight="600">
            X의 확률
          </text>
          <text x="322" y="17" textAnchor="end" fill={red}>
            평균 {s.meanX} cm
          </text>
          <path d="M40 94H318" stroke="currentColor" />
          <path
            d={`M${horizontal(100)} 149V281`}
            stroke="currentColor"
            strokeDasharray="3 3"
            opacity="0.5"
          />
          <path
            d={`M${horizontal(s.meanX)} 149V281`}
            stroke={red}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          {s.distribution.map(({ value, probability }) => (
            <g
              key={value}
              transform={`translate(${horizontal(value)} 94)`}
              textAnchor="middle"
            >
              <rect
                x="-12"
                width="24"
                height={svgNum(probability * 108)}
                y={svgNum(-probability * 108)}
                fill={blue}
                rx="3"
              />
              <text y={svgNum(-probability * 108 - 6)}>
                {100 * probability}%
              </text>
              <text y="18">{value}</text>
            </g>
          ))}
          <text x="8" y="137">
            Y (cm)
          </text>
          <text x="322" y="137" textAnchor="end">
            점 안의 수는 회차입니다.
          </text>
          {[98, 100, 102].map((y) => (
            <g key={y} transform={`translate(0 ${vertical(y)})`}>
              <path
                d="M40 0H318"
                stroke={y === 100 ? red : grid}
                strokeDasharray={y === 100 ? "5 4" : undefined}
              />
              <text x="32" y="5" textAnchor="end">
                {y}
              </text>
            </g>
          ))}
          <path d="M40 149V281H318" fill="none" stroke="currentColor" />
          {[96, 98, 100, 102, 104, 106].map((x) => (
            <g key={x} transform={`translate(${horizontal(x)} 281)`}>
              <path d="M0 0v5" stroke="currentColor" />
              <text y="22" textAnchor="middle">
                {x}
              </text>
            </g>
          ))}
          <text x="179" y="322" textAnchor="middle">
            X (cm)
          </text>
          {points.map(({ x, y, index }) => {
            const same = points.filter((p) => p.x === x && p.y === y)
            if (same[0]!.index !== index) return null
            return (
              <g
                key={index}
                transform={`translate(${horizontal(x)} ${vertical(y)})`}
              >
                <circle r={same.length === 1 ? 12 : 17} fill={blue} />
                <text
                  y="5"
                  textAnchor="middle"
                  fill="var(--fr-gap)"
                  fontWeight="600"
                >
                  {same.map((p) => p.index).join("·")}
                </text>
              </g>
            )
          })}
        </svg>
        <div role="status">
          <Values
            items={[
              ["X (cm)", s.x.join(", ")],
              ["Y (cm)", s.y.join(", ")],
              ["X 평균", s.meanX + " cm"],
              ["X 분산", s.varX + " cm²"],
              ["X 표준편차", fmt(s.sdX, 4) + " cm"],
              ["편차의 곱", s.products.join(", ") + " cm²"],
              ["공분산", s.covariance + " cm²"],
              ["상관계수", fmt(s.correlation, 4)],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .experiment {
          display: grid;
          gap: 1rem;
          align-items: center;
          padding-top: 0.8rem;
          margin-top: 0.8rem;
          border-top: 1px solid var(--fr-border);
        }
        svg {
          width: 100%;
          max-width: 26rem;
          justify-self: center;
        }
        @container (min-width: 570px) {
          .experiment {
            grid-template-columns: 1.3fr 1fr;
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}

function AlarmLab() {
  const id = useId()
  const [prior, setPrior] = useState(10)
  const [falseRate, setFalseRate] = useState("10")
  const a = alarmCounts(prior, Number(falseRate))
  const width = svgNum(300 * a.posterior)
  return (
    <RebuiltFigure
      label="장애물 유무에 따른 경보 횟수와 사후확률"
      title="1,000회 검사에서 경보가 울린 경우만 모으기"
      source={{
        name: "Deep Learning 3.11절의 베이즈 정리",
        href: "https://www.deeplearningbook.org/contents/prob.html#pf12",
      }}
      note="수업에서 장애물이 있을 때 경보를 울릴 확률을 90%로 정했습니다. 막대의 전체 길이는 각 줄의 검사 횟수에 맞춰 100%로 표시합니다."
    >
      <RangeField
        id={id}
        label="장애물 비율"
        min={1}
        max={50}
        step={1}
        value={prior}
        display={prior + "%"}
        onChange={setPrior}
      />
      <Choices
        label="장애물 비율 선택"
        value={String(prior)}
        onChange={(v) => setPrior(Number(v))}
        options={[1, 10, 50].map((v) => ({ value: String(v), label: v + "%" }))}
      />
      <Choices
        label="빈 곳의 경보율"
        value={falseRate}
        onChange={setFalseRate}
        options={[0, 10, 20].map((v) => ({ value: String(v), label: v + "%" }))}
      />
      <svg
        viewBox="0 0 336 298"
        role="img"
        fontSize="14"
        fill="currentColor"
        aria-label={`장애물이 있는 ${a.occupied}회 중 경보 ${a.hits}회, 빈 곳 ${a.empty}회 중 경보 ${a.falseAlarms}회. 전체 경보 ${a.alarms}회 중 장애물이 있는 비율 ${fmt(100 * a.posterior, 2)}%.`}
      >
        {[
          {
            label: "장애물 있음",
            count: a.occupied,
            alarm: a.hits,
            tone: blue,
          },
          { label: "빈 곳", count: a.empty, alarm: a.falseAlarms, tone: red },
        ].map(({ label, count, alarm, tone }, i) => (
          <g key={label} transform={`translate(18 ${21 + 93 * i})`}>
            <text fontWeight="600">
              {label} {count}회
            </text>
            <text x="300" textAnchor="end">
              경보율 {fmt((100 * alarm) / count, 0)}%
            </text>
            <rect y="11" width="300" height="20" fill={grid} />
            <rect
              y="11"
              width={svgNum((300 * alarm) / count)}
              height="20"
              fill={tone}
            />
            <text y="53" fill={tone}>
              경보 {alarm}회
            </text>
            <text y="53" x="300" textAnchor="end">
              경보 없음 {count - alarm}회
            </text>
          </g>
        ))}
        <path d="M18 184H318" stroke={grid} strokeWidth="2" />
        <g transform="translate(18 211)">
          <text fontWeight="600">전체 경보 {a.alarms}회</text>
          <text x="300" textAnchor="end">
            장애물 {fmt(100 * a.posterior, 2)}%
          </text>
          <rect y="13" width={width} height="34" fill={blue} />
          <rect
            x={width}
            y="13"
            width={svgNum(300 - width)}
            height="34"
            fill={red}
          />
          <text y="70" fill={blue}>
            장애물 있음 {a.hits}회
          </text>
          <text y="70" x="300" textAnchor="end" fill={red}>
            빈 곳 {a.falseAlarms}회
          </text>
        </g>
      </svg>
      <div role="status">
        <Values
          items={[
            ["장애물 중 경보", `${a.hits} / ${a.occupied} = 90%`],
            [
              "경보 중 장애물",
              `${a.hits} / ${a.alarms} = ${fmt(100 * a.posterior, 2)}%`,
            ],
          ]}
        />
      </div>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.8rem auto;
        }
        div {
          max-width: 28rem;
          margin: 0 auto;
        }
      `}</style>
    </RebuiltFigure>
  )
}

export function ProbabilityBasicsLab({
  mode = "sensor",
}: {
  mode?: "sensor" | "alarm"
}) {
  return mode === "alarm" ? <AlarmLab /> : <SensorLab />
}
