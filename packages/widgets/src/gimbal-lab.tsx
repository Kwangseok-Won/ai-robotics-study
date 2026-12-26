"use client"

import { lazy, useId, useState } from "react"
import {
  Choices,
  DEG,
  Legend,
  RangeField,
  Values,
  Verdict,
  arrow,
  fmt,
} from "./friction-shared"
import { ModelToggle } from "./model-toggle"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum as n } from "./svg-number"

const GimbalModel = lazy(() => import("./gimbal-model"))

// At yaw = roll = 0, the roll axis is Ry(pitch) ex. Solve for
// unit angular velocity around the world x axis, not the rotated x axis.
export function gimbalAt(pitch: number) {
  const x = pitch === 90 ? 0 : Math.cos(pitch * DEG)
  const z = -Math.sin(pitch * DEG)
  return {
    x,
    z,
    rates: x === 0 ? null : { yaw: -z / x, roll: 1 / x },
  }
}

const blue = "var(--fr-accent)"
const red = "var(--fr-force)"
const teal = "var(--fr-cone)"
const border = "var(--fr-border)"

export function GimbalLab() {
  const id = useId()
  const [pitch, setPitch] = useState(60)
  const { x, z, rates } = gimbalAt(pitch)
  const tipX = n(96 * x)
  const tipY = n(-96 * z)
  const yaw = arrow([0, 0], [0, -96], 11)!
  const roll = arrow([0, 0], [tipX, tipY], 11)!
  return (
    <RebuiltFigure
      label="피치와 Gimbal lock"
      title="파란 축이 세로로 서면 어느 방향으로 돌 수 없을까요?"
      source={{
        name: "Gimbal lock의 In three dimensions 절",
        href: "https://en.wikipedia.org/w/index.php?title=Gimbal_lock&oldid=1392926170#In_three_dimensions",
      }}
      note="이 실습은 ZYX 순서로 세 축을 놓고 월드 x축으로 초당 1 rad만큼 돌려고 합니다."
    >
      <Choices
        label="피치"
        options={[0, 60, 89, 90].map((v) => ({
          value: String(v),
          label: v + "°",
        }))}
        value={String(pitch)}
        onChange={(v) => setPitch(Number(v))}
      />
      <RangeField
        id={id}
        label="피치 조절"
        min={0}
        max={90}
        value={pitch}
        display={pitch + "°"}
        step={1}
        onChange={setPitch}
      />
      <svg
        role="img"
        aria-label={`피치 ${pitch}°. 롤 축의 x 성분은 ${fmt(x, 4)}입니다.`}
        viewBox="0 0 300 244"
        style={{
          display: "block",
          width: "100%",
          maxWidth: "23rem",
          margin: "auto",
        }}
        fill="currentColor"
        fontSize="13"
      >
        <g transform="translate(150 122)">
          <path d="M0 -96A96 96 0 0 1 0 96" fill="none" stroke={border} />
          <path
            d="M-10 0H110 M0 -105V104"
            stroke="var(--fr-faint)"
            strokeDasharray="3 4"
          />
          <text x="115" y="4">
            +x
          </text>
          <text x="0" y="-105" textAnchor="middle" fill={red}>
            +z
          </text>
          <text x="0" y="116" textAnchor="middle">
            −z
          </text>
          <path
            d={`M0 ${tipY}H${tipX}V0H0Z`}
            fill={blue}
            fillOpacity=".08"
            stroke={blue}
            strokeDasharray="3 4"
          />
          <line {...yaw.line} stroke={red} strokeWidth="4" />
          <polygon points={yaw.head} fill={red} />
          <line {...roll.line} stroke={blue} strokeWidth="4" />
          <polygon points={roll.head} fill={blue} />
          <circle r="9" fill="var(--fr-gap)" stroke={teal} strokeWidth="2.5" />
          <path d="M-4 -4L4 4M-4 4L4 -4" stroke={teal} strokeWidth="2.5" />
          <text x="-18" y="5" fill={teal} textAnchor="end">
            +y
          </text>
          <text x="-135" y="-79" fill={blue}>
            롤 축의 x 성분
          </text>
          <rect x="-135" y="-68" width="85" height="7" rx="2" fill={border} />
          <rect
            x="-135"
            y="-68"
            width={n(85 * x)}
            height="7"
            rx="2"
            fill={blue}
          />
          <text x="-135" y="-43">
            {fmt(x, 4)}
          </text>
        </g>
      </svg>
      <Legend
        items={[
          { tone: "force", label: "요 축" },
          { tone: "cone", label: "피치 축 ⊗" },
          { tone: "accent", label: "롤 축" },
        ]}
      />
      <p>⊗는 화면 안쪽을 향합니다. 목표는 월드 x축 둘레로 1 rad/s입니다.</p>
      <Values
        items={[
          ["|det A|", fmt(x, 4)],
          ["독립인 축의 수", rates ? "3" : "2"],
        ]}
      />
      <Verdict tone={rates ? "neutral" : "slip"}>
        {rates
          ? `필요한 각속도는 요 ${fmt(rates.yaw, 3)}, 피치 0, 롤 ${fmt(rates.roll, 3)} rad/s입니다.`
          : "요와 롤 축이 한 직선에 놓입니다. 지금은 x축 방향의 각속도를 만들 수 없습니다."}
      </Verdict>
      <ModelToggle>
        <GimbalModel pitch={pitch * DEG} />
      </ModelToggle>
    </RebuiltFigure>
  )
}
