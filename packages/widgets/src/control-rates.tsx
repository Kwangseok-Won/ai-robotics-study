"use client"

/**
 * How often each layer of control calculates, on one logarithmic scale of time. The plant
 * is Fig. 2 of Qin and Badgwell (2003, p. 736). Its drawing may not be copied, so this one
 * places the four periods of its text next to those of the robots of arXiv:2409.10469 (p. 4)
 * and arXiv:2109.01365 (p. 7).
 */

import { RebuiltFigure } from "./rebuilt-figure"
import { svgLine, svgNum } from "./svg-number"

/** Seconds between two calculations. A label is set where no line of the scale says it. */
interface Layer {
  name: string
  seconds: number
  label?: string
  mpc?: boolean
}

const systems: { name: string; x: number; layers: Layer[] }[] = [
  {
    name: "화학 공장",
    x: 66,
    layers: [
      { name: "공장 전체 최적화", seconds: 86400 },
      { name: "공정별 최적화", seconds: 3600 },
      { name: "MPC", seconds: 60, mpc: true },
      { name: "PID", seconds: 1 },
    ],
  },
  {
    name: "사족보행 로봇",
    x: 178,
    layers: [
      { name: "MPPI", seconds: 0.01, mpc: true },
      { name: "상태 추정", seconds: 0.002, label: "2 ms" },
      { name: "PD", seconds: 0.00005, label: "0.05 ms" },
    ],
  },
  {
    name: "드론",
    x: 280,
    layers: [
      { name: "NMPC", seconds: 0.01, mpc: true },
      { name: "INDI", seconds: 1 / 300, label: "3.3 ms" },
    ],
  },
]

const scale = [
  ["하루", 86400],
  ["1시간", 3600],
  ["1분", 60],
  ["1초", 1],
  ["10 ms", 0.01],
] as const

/** The lean of the pole of this lesson doubles in this time: ln 2 / 4.54 per second. */
const DOUBLES = 0.153

const height = (seconds: number) => 42 + 33 * (5 - Math.log10(seconds))
const LEFT = 46
const RIGHT = 356

export function ControlRates() {
  return (
    <RebuiltFigure
      label="제어기마다 다시 계산하는 간격"
      title="얼마나 자주 다시 계산할까요?"
      source={{
        name: "Qin과 Badgwell, A survey of industrial model predictive control technology, 736쪽 그림 2",
        href: "https://utw10249.utweb.utexas.edu/edgar_group/che391/Lecture%20Notes/qinbadgwellMPC.pdf#page=4",
      }}
      note={
        <>
          공장의 네 간격은 원본의 값입니다. 로봇의 간격은{" "}
          <a href="https://arxiv.org/pdf/2409.10469v1#page=4">
            arXiv:2409.10469 4쪽
          </a>
          , 드론의 간격은{" "}
          <a href="https://arxiv.org/pdf/2109.01365v6#page=7">
            arXiv:2109.01365 7쪽
          </a>
          에서 가져와 같은 눈금에 놓았습니다. 눈금은 한 칸마다 같은 배수로
          줄어드는 로그 눈금입니다.
        </>
      }
    >
      <svg
        viewBox="0 0 360 382"
        role="img"
        aria-label="위로 갈수록 느린 시간 눈금. 화학 공장은 하루, 1시간, 1분, 1초마다 계산하고 그중 1분이 MPC입니다. 사족보행 로봇의 MPPI와 드론의 NMPC는 10 ms마다 계산합니다. 막대가 두 배로 기우는 시간 0.15초는 그 사이에 있습니다."
      >
        {scale.map(([label, seconds]) => (
          <g key={label}>
            <line
              className="grid"
              {...svgLine([LEFT, height(seconds)], [RIGHT, height(seconds)])}
            />
            <text
              className="tick"
              x={LEFT - 6}
              y={svgNum(height(seconds) + 4)}
              textAnchor="end"
            >
              {label}
            </text>
          </g>
        ))}
        <line
          className="doubles"
          {...svgLine([LEFT, height(DOUBLES)], [RIGHT, height(DOUBLES)])}
        />
        <text
          className="tick"
          x={RIGHT}
          y={svgNum(height(DOUBLES) - 6)}
          textAnchor="end"
        >
          이 수업의 막대가 두 배로 기우는 시간 0.15초
        </text>
        {systems.map(({ name, x, layers }) => (
          <g key={name}>
            <text className="title" x={x - 8} y="14">
              {name}
            </text>
            <line
              className="stem"
              {...svgLine(
                [x, height(layers[0]!.seconds)],
                [x, height(layers.at(-1)!.seconds)]
              )}
            />
            {layers.map((layer) => (
              <g key={layer.name} className={layer.mpc ? "mpc" : undefined}>
                <circle
                  cx={x}
                  cy={svgNum(height(layer.seconds))}
                  r={layer.mpc ? 6 : 4.5}
                />
                <text x={x + 11} y={svgNum(height(layer.seconds) - 5)}>
                  {layer.name}
                  {layer.label && (
                    <tspan className="tick"> {layer.label}</tspan>
                  )}
                </text>
              </g>
            ))}
          </g>
        ))}
        <style jsx>{`
          svg {
            display: block;
            width: 100%;
            max-width: 28rem;
            margin: 0 auto;
          }
          text {
            fill: currentColor;
            font-size: 12px;
          }
          .title {
            font-weight: 600;
          }
          .tick {
            fill: var(--fr-muted);
            font-size: 11.5px;
          }
          .grid {
            stroke: color-mix(in srgb, currentColor 14%, transparent);
          }
          .stem {
            stroke: var(--fr-muted);
            stroke-width: 1.5px;
          }
          .doubles {
            stroke: var(--fr-slip);
            stroke-width: 1.5px;
            stroke-dasharray: 5 5;
          }
          circle {
            fill: var(--fr-weight);
            stroke: var(--fr-gap);
            stroke-width: 1.5px;
          }
          .mpc circle {
            fill: var(--fr-tangent);
          }
          .mpc text {
            font-weight: 700;
          }
        `}</style>
      </svg>
    </RebuiltFigure>
  )
}
