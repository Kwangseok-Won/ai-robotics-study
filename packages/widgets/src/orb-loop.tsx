"use client"

import { useId, useState } from "react"

import type { Vec2 } from "@workspace/kinematics"
import { orbLoop, type OrbCandidate } from "@workspace/kinematics/orb-loop"

import { Choices, fmt, Legend, RangeField, Verdict } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const paper =
  "https://courses.cs.washington.edu/courses/csep576/21au/resources/ORB-SLAM_A_Versatile_and_Accurate_Monocular_SLAM_System.pdf#page=8"

// Both drawings use the same number of pixels per map unit.
const left = ([x, y]: Vec2): Vec2 => [30 + 15 * x, 183 - 15 * y]
const right = ([x, y]: Vec2): Vec2 => [181 + 15 * x, 153 - 15 * y]

function Landmarks({
  points,
  past = false,
}: {
  points: Vec2[]
  past?: boolean
}) {
  const color = past ? "var(--fr-accent)" : "var(--fr-circumscribed)"
  return (
    <g stroke={color}>
      <polyline
        points={svgPoints([points[1]!, points[0]!, points[2]!])}
        fill="none"
        strokeWidth={past ? 4 : 2}
        strokeDasharray={past ? undefined : "5 3"}
      />
      {points.map(([x, y], i) =>
        past ? (
          <circle
            key={i}
            {...svgCircle([x, y], 7)}
            fill="var(--fr-gap)"
            strokeWidth={2}
          />
        ) : (
          <polygon
            key={i}
            fill={color}
            points={svgPoints([
              [x, y - 4],
              [x + 4, y],
              [x, y + 4],
              [x - 4, y],
            ])}
          />
        )
      )}
    </g>
  )
}

export function OrbLoop() {
  const id = useId()
  const [candidate, setCandidate] = useState<OrbCandidate>("first")
  const [scale, setScale] = useState(1)
  const {
    current,
    previous,
    aligned,
    fitScale,
    lengthAB,
    errorB,
    errorC,
    verdict,
  } = orbLoop(candidate, scale)
  const status = {
    adjust: "먼저 B를 맞춰 보세요. A는 이미 겹칩니다.",
    agree: "세 점이 모두 겹칩니다. 이 후보는 세 점의 배치와 맞습니다.",
    reject:
      "후보를 제외합니다. 과거의 C가 예상 위치보다 오른쪽으로 2만큼 떨어져 있습니다.",
  }[verdict]
  return (
    <RebuiltFigure
      label="세 지도점으로 루프 후보 검증하기"
      title="두 출입구 가운데 어디를 다시 봤을까요?"
      source={{ name: "ORB-SLAM 논문 1154쪽 VII절", href: paper }}
      note="두 출입구와 점의 좌표는 수업에서 정했습니다. 길이는 지도의 임의 단위로 표시합니다."
    >
      <Choices<OrbCandidate>
        label="과거 후보"
        options={[
          { value: "first", label: "1번 출입구" },
          { value: "second", label: "2번 출입구" },
        ]}
        value={candidate}
        onChange={setCandidate}
      />
      <Legend
        items={[
          {
            tone: "circumscribed",
            shape: "dash",
            label: "현재 지도점 (마름모)",
          },
          { tone: "accent", shape: "line", label: "과거 지도점 (원)" },
        ]}
      />
      <svg
        role="img"
        viewBox="0 0 342 188"
        aria-label={`위로 향한 AB를 오른쪽으로 돌려 과거 후보와 겹칩니다. 변환 후 AB 길이 ${fmt(lengthAB)}, B 오차 ${fmt(errorB)}, C 오차 ${fmt(errorC)}.`}
      >
        <line x1="143" x2="143" y1="5" y2="182" stroke="var(--fr-border)" />
        <text x="72" y="17" fontWeight="600">
          현재 주변
        </text>
        <text x="242" y="17" fontWeight="600">
          과거 후보와 비교
        </text>
        <text x="242" y="43">
          시계 방향 90° 회전
        </text>
        <text x="242" y="64">
          AB 길이 {fmt(lengthAB)}
        </text>
        <Landmarks points={current.map(left)} />
        <text x="85" y="97">
          8
        </text>
        <text x="75" y="141">
          4
        </text>
        <text x="105" y="176">
          A
        </text>
        <text x="124" y="38">
          B
        </text>
        <text x="45" y="176">
          C
        </text>
        <Landmarks past points={previous.map(right)} />
        <line
          {...svgLine(right(previous[2]), right(aligned[2]))}
          stroke="var(--fr-force)"
          strokeWidth={3}
        />
        <Landmarks points={aligned.map(right)} />
        <text x="181" y="176">
          A
        </text>
        <text x="271" y="176">
          B
        </text>
        <text x={svgNum(right(previous[2])[0] + 18)} y="108">
          C
        </text>
      </svg>
      <RangeField
        id={id}
        label="축척 s"
        value={scale}
        min={0.5}
        max={1}
        step={0.05}
        display={fmt(scale)}
        onChange={setScale}
      />
      <Choices
        label="축척 선택"
        options={[
          { value: "one", label: "원래 크기" },
          { value: "fit", label: "AB로 맞추기" },
        ]}
        value={scale === 1 ? "one" : scale === fitScale ? "fit" : null}
        onChange={(choice) => setScale(choice === "one" ? 1 : fitScale)}
      />
      <div role="status">
        <div className="errors">
          B 오차 {fmt(errorB)} · C 오차 {fmt(errorC)}
        </div>
        <Verdict
          tone={
            verdict === "adjust"
              ? "neutral"
              : verdict === "agree"
                ? "stick"
                : "slip"
          }
        >
          {status}
        </Verdict>
      </div>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 32rem;
          margin: 0.65rem auto;
          fill: currentColor;
          text-anchor: middle;
          font-size: 14px;
        }
        .errors {
          margin: 0.65rem 0 0.4rem;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </RebuiltFigure>
  )
}
