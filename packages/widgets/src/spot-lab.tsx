"use client"

import { lazy, useId, useState } from "react"
import {
  brightness,
  derivativesAt,
} from "@workspace/kinematics/gaussian-fields"
import {
  Choices,
  RangeField,
  Values,
  arrow,
  fmt,
  svgId,
} from "./friction-shared"
import { ModelToggle } from "./model-toggle"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum as n, svgPoints } from "./svg-number"

const SpotSurface = lazy(() => import("./spot-surface"))
const presets = [
  [0, 0],
  [1, 0],
  [1, 1],
  [2, 0],
] as const
const ticks = [-2, -1, 0, 1, 2]
const px = (x: number) => 159 + 47 * x
const py = (y: number) => 128 - 47 * y
const plot = (z: number) => n(366 - 84 * z)

export function SpotLab() {
  const id = useId(),
    halo = svgId(id, "light")
  const [x, setX] = useState(1),
    [y, setY] = useState(0),
    [h, setH] = useState(1)
  const { value, dx, dy, xx, xy, yy, laplace, finite } = derivativesAt(x, y, h)
  const gradient = arrow([px(x), py(y)], [px(x) + 74 * dx, py(y) - 74 * dy], 11)
  const point = `(${x}, ${y})`
  return (
    <RebuiltFigure
      label="밝기의 기울기와 라플라시안"
      title="어느 쪽으로 한 칸 가면 밝아질까요?"
      source={{
        name: "Guichard 14.3절의 단면과 편미분",
        href: "https://math.libretexts.org/Bookshelves/Calculus/Calculus_(Guichard)/14%3A_Partial_Differentiation/14.03%3A_Partial_Differentiation",
      }}
      note="폭이 1 px인 가우시안 봉우리를 가로로 잘랐습니다. 최대 밝기를 1로 두었습니다."
    >
      <Choices
        label="관찰점"
        options={presets.map(([u, v]) => ({
          value: `${u},${v}`,
          label: `(${u}, ${v})`,
        }))}
        value={`${x},${y}`}
        onChange={(v) => {
          const [a, b] = v.split(",")
          setX(Number(a))
          setY(Number(b))
        }}
      />
      <RangeField
        id={id + "x"}
        label="가로 x"
        value={x}
        min={-2}
        max={2}
        step={0.5}
        display={x + " px"}
        onChange={setX}
      />
      <RangeField
        id={id + "y"}
        label="세로 y"
        value={y}
        min={-2}
        max={2}
        step={0.5}
        display={y + " px"}
        onChange={setY}
      />
      <svg
        role="img"
        aria-label={`위에서 본 관찰점 ${point}, 밝기 ${fmt(value, 4)}, 가로 단면의 기울기 ${fmt(dx, 4)}`}
        viewBox="0 0 318 393"
        style={{
          display: "block",
          width: "100%",
          maxWidth: "24rem",
          margin: "auto",
        }}
        fontSize="13"
        fill="currentColor"
      >
        <defs>
          <radialGradient id={halo} r="71%">
            {Array.from({ length: 61 }, (_, i) => (
              <stop
                key={i}
                offset={n(i / 60)}
                stopColor="var(--study-yellow)"
                stopOpacity={n(brightness((((236 * 0.71) / 47) * i) / 60, 0))}
              />
            ))}
          </radialGradient>
        </defs>
        <rect
          x="41"
          y="10"
          width="236"
          height="236"
          fill="var(--study-bg)"
          rx="8"
        />
        <rect
          x="41"
          y="10"
          width="236"
          height="236"
          fill={`url(#${halo})`}
          rx="8"
        />
        {ticks.map((t) => (
          <g key={t}>
            <path
              d={`M${px(t)} 10v236M41 ${py(t)}h236`}
              stroke="var(--study-blue)"
              opacity={0.43}
            />
            <text x={px(t)} y="262" textAnchor="middle">
              {t}
            </text>
            <text x="32" y={py(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        <text x="277" y="262">
          x
        </text>
        <text x="20" y="16">
          y
        </text>
        <line
          x1="41"
          x2="277"
          y1={py(y)}
          y2={py(y)}
          stroke="var(--study-cyan)"
          strokeWidth="2.5"
        />
        {gradient && (
          <g fill="var(--study-pink)" stroke="var(--study-pink)">
            <line {...gradient.line} strokeWidth="4" />
            <polygon points={gradient.head} />
          </g>
        )}
        <circle
          cx={px(x)}
          cy={py(y)}
          r="5"
          stroke="var(--study-bg)"
          strokeWidth="2"
          fill="var(--study-panel)"
        />
        <text x="32" y="286" textAnchor="end">
          1
        </text>
        <text x="32" y="370" textAnchor="end">
          0
        </text>
        <path d="M41 282h236M41 366h236" stroke="currentColor" opacity=".4" />
        <polyline
          points={svgPoints(
            Array.from(
              { length: 101 },
              (_, i) =>
                [px(i / 20 - 2.5), plot(brightness(i / 20 - 2.5, y))] as const
            )
          )}
          fill="none"
          stroke="var(--fr-accent)"
          strokeWidth="3.5"
        />
        <line
          x1={px(x - 0.48)}
          x2={px(x + 0.48)}
          y1={plot(value - 0.48 * dx)}
          y2={plot(value + 0.48 * dx)}
          stroke="var(--fr-force)"
          strokeWidth="3"
        />
        <circle cx={px(x)} cy={plot(value)} r="4" fill="currentColor" />
        <text x="159" y="388" textAnchor="middle">
          가로 단면 · y = {y} px
        </text>
      </svg>
      <p>
        위 그림의 붉은 화살표는 밝기가 가장 빠르게 커지는 방향입니다. 중심에서는
        길이가 0입니다. 하늘색 선을 따라 밝기를 그리면 아래 파란 곡선이 됩니다.
        붉은 직선은 접선입니다.
      </p>
      <Values
        items={[
          ["밝기", fmt(value, 4)],
          ["그레이디언트", `(${fmt(dx, 4)}, ${fmt(dy, 4)})`],
          ["가로와 세로의 2차 미분", `${fmt(xx, 4)}, ${fmt(yy, 4)}`],
          ["혼합 편미분", fmt(xy, 4)],
          ["라플라시안", fmt(laplace, 4)],
        ]}
      />
      <Choices
        label="간격 h"
        options={[1, 0.5, 0.1].map((v) => ({
          value: String(v),
          label: v + " px",
        }))}
        value={String(h)}
        onChange={(v) => setH(Number(v))}
      />
      <Values
        items={[
          ["다섯 점으로 구한 근삿값", fmt(finite, 5)],
          ["절대 오차", fmt(Math.abs(finite - laplace), 5)],
        ]}
      />
      <ModelToggle>
        <SpotSurface x={x} y={y} />
      </ModelToggle>
    </RebuiltFigure>
  )
}
