"use client"

/**
 * Coverage around a tree: big cells of two by two small ones, borders to join, and the way
 * around the joined cells. A tree gives one loop through every small cell.
 */

import { useState } from "react"

import {
  CUPBOARD,
  CUPBOARD_FLOOR,
  CUPBOARD_START,
  SQUARE_FLOOR,
  SQUARE_START,
  bordersOf,
  routeAround,
  turnsOf,
  type Cell,
  type Join,
} from "@workspace/kinematics/graph-routes-floor"

import {
  Choices,
  FrictionFigure,
  Legend,
  Values,
  Verdict,
} from "./friction-shared"
import { Actions, Robot, asButton, type XY } from "./routes-shared"
import { svgNum, svgPoints } from "./svg-number"

type Name = "square" | "cupboard"
const floors = {
  square: { cells: SQUARE_FLOOR, start: SQUARE_START, rows: 3, columns: 3 },
  cupboard: {
    cells: CUPBOARD_FLOOR,
    start: CUPBOARD_START,
    rows: 3,
    columns: 4,
  },
}
const WIDTH = 344
const EDGE = 8

export function TreeSweep() {
  const [name, setName] = useState<Name>("square")
  const [joins, setJoins] = useState<readonly Join[]>(SQUARE_START)
  /** How often the robot has been sent round since the joins last changed. */
  const [sent, setSent] = useState(0)
  const [best, setBest] = useState<Partial<Record<Name, number>>>({})
  const { cells, start, rows, columns } = floors[name]
  const big = WIDTH / columns
  const height = big * rows + 2 * EDGE
  const center = ([row, column]: Cell): XY => [
    svgNum(EDGE + big * (column + 0.5)),
    svgNum(EDGE + big * (row + 0.5)),
  ]
  const spot = ([row, column]: Cell): XY => [
    svgNum(EDGE + (big * (column + 0.5)) / 2),
    svgNum(EDGE + (big * (row + 0.5)) / 2),
  ]
  const loops = routeAround(cells, joins)
  const first = loops[0]!
  const whole = loops.length === 1
  const total = 4 * cells.length
  const isJoined = (border: Join) =>
    joins.some((join) => join.every((value, i) => value === border[i]))

  const change = (next: readonly Join[], floor = name) => {
    setJoins(next)
    setSent(0)
    const around = routeAround(floors[floor].cells, next)
    if (around.length === 1)
      setBest({
        ...best,
        [floor]: Math.min(best[floor] ?? Infinity, turnsOf(around[0]!).length),
      })
  }

  return (
    <FrictionFigure label="큰 칸을 이어 고리를 하나로 만들기">
      <Choices
        label="바닥"
        value={name}
        options={[
          { value: "square", label: "3×3 큰 칸" },
          { value: "cupboard", label: "찬장이 있는 방" },
        ]}
        onChange={(value) => {
          setName(value)
          change(floors[value].start, value)
        }}
      />
      <div className="layout">
        <div>
          <svg
            viewBox={`0 0 360 ${svgNum(height)}`}
            role="group"
            aria-label="큰 칸으로 나눈 바닥"
          >
            <rect className="wall" width="360" height={svgNum(height)} rx="8" />
            {cells.map((cell) => {
              const [x, y] = center(cell)
              return (
                <g key={cell.join()} className="cell">
                  <rect
                    x={svgNum(x - big / 2)}
                    y={svgNum(y - big / 2)}
                    width={svgNum(big)}
                    height={svgNum(big)}
                  />
                  <path
                    d={`M${svgNum(x - big / 2)} ${y}h${svgNum(big)}M${x} ${svgNum(y - big / 2)}v${svgNum(big)}`}
                  />
                </g>
              )
            })}
            {name === "cupboard" && (
              <text
                x={center(CUPBOARD)[0]}
                y={center(CUPBOARD)[1] + 5}
                textAnchor="middle"
              >
                찬장
              </text>
            )}
            {joins.map(([a, b, c, d]) => {
              const [x1, y1] = center([a, b])
              const [x2, y2] = center([c, d])
              return (
                <line
                  key={`${a}${b}${c}${d}`}
                  className="branch"
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                />
              )
            })}
            {cells.map((cell) => {
              const [x, y] = center(cell)
              return (
                <circle
                  key={cell.join()}
                  className="node"
                  cx={x}
                  cy={y}
                  r="6"
                />
              )
            })}
            {loops.map((loop, i) => (
              <polygon
                key={loop[0]!.join()}
                className={i === 0 ? "loop" : "loop missed"}
                points={svgPoints(loop.map(spot))}
              />
            ))}
            {bordersOf(cells).map((border) => {
              const [a, b, c, d] = border
              const [x1, y1] = center([a, b])
              const [x2, y2] = center([c, d])
              const x = svgNum((x1 + x2) / 2)
              const y = svgNum((y1 + y2) / 2)
              const joined = isJoined(border)
              return (
                <g
                  key={border.join()}
                  className={`handle ${joined ? "joined" : ""}`}
                  aria-label={`큰 칸 ${a + 1}행 ${b + 1}열과 ${c + 1}행 ${d + 1}열 사이`}
                  aria-pressed={joined}
                  {...asButton(() =>
                    change(
                      joined
                        ? joins.filter((join) => join.join() !== border.join())
                        : [...joins, border]
                    )
                  )}
                >
                  <circle className="target" cx={x} cy={y} r="25" />
                  <circle className="knob" cx={x} cy={y} r="11" />
                  <path
                    d={`M${svgNum(x - 5)} ${y}h10${joined ? "" : `M${x} ${svgNum(y - 5)}v10`}`}
                  />
                </g>
              )
            })}
            <Robot
              key={sent}
              at={spot(first[0]!)}
              trip={sent > 0 ? [...first, first[0]!].map(spot) : undefined}
              scale={0.9}
            />
          </svg>
          <Legend
            items={[
              {
                tone: "circumscribed",
                shape: "line",
                label: "큰 칸을 이은 가지",
              },
              { tone: "accent", shape: "line", label: "로봇이 도는 고리" },
              { tone: "force", shape: "line", label: "로봇이 못 가는 고리" },
            ]}
          />
        </div>
        <div>
          <div className="verdict" aria-live="polite">
            <Verdict tone={whole ? "stick" : "neutral"}>
              {whole
                ? `고리가 하나입니다. 로봇이 ${total}칸을 모두 지나 제자리로 옵니다.`
                : `고리가 ${loops.length}개입니다. 로봇은 ${total}칸 가운데 ${first.length}칸만 지납니다.`}
            </Verdict>
          </div>
          <Actions
            items={[
              {
                label: "로봇 보내기",
                onClick: () => setSent(sent + 1),
                main: true,
              },
              {
                label: "모두 지우기",
                onClick: () => change([]),
                disabled: joins.length === 0,
              },
              { label: "처음 상태로", onClick: () => change(start) },
            ]}
          />
          <Values
            items={[
              ["큰 칸", `${cells.length}개`],
              ["이은 곳", `${joins.length}곳`],
              ["고리", `${loops.length}개`],
              [
                "꺾는 횟수",
                whole
                  ? `${turnsOf(first).length}번`
                  : "고리가 하나일 때 셉니다",
              ],
              [
                "가장 적게 꺾은 길",
                best[name] ? `${best[name]}번` : "아직 없음",
              ],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0.5rem auto 0;
        }
        .wall {
          fill: color-mix(in srgb, var(--fr-weight) 60%, var(--fr-gap));
        }
        text {
          fill: var(--fr-gap);
          font-size: 15px;
          font-weight: 700;
        }
        .cell rect {
          fill: var(--fr-gap);
          stroke: color-mix(in srgb, var(--fr-weight) 55%, var(--fr-gap));
          stroke-width: 2px;
        }
        .cell path {
          stroke: color-mix(in srgb, var(--fr-weight) 22%, var(--fr-gap));
          stroke-width: 1px;
        }
        .branch {
          stroke: color-mix(
            in srgb,
            var(--fr-circumscribed) 55%,
            var(--fr-gap)
          );
          stroke-width: 9px;
          stroke-linecap: round;
        }
        .node {
          fill: var(--fr-circumscribed);
        }
        .loop {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .missed {
          stroke: var(--fr-force);
        }
        .handle {
          cursor: pointer;
          outline: none;
        }
        .target {
          fill: transparent;
        }
        .knob {
          fill: var(--fr-gap);
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .handle path {
          stroke: currentColor;
          stroke-width: 2px;
        }
        .joined .knob {
          fill: var(--fr-circumscribed);
          stroke: var(--fr-circumscribed);
        }
        .joined path {
          stroke: var(--fr-gap);
        }
        .handle:focus-visible .target {
          stroke: var(--fr-accent);
          stroke-width: 3px;
        }
        .verdict {
          min-height: 3.9rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
