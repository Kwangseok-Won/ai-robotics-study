"use client"

/**
 * A robot that has to pass every cell of a room once and come back to its charger. Colouring
 * the cells like a chessboard shows why some rooms do not allow it.
 */

import { useState } from "react"

import {
  ROOMS,
  cellsOf,
  isDark,
  isNeighbour,
  sameCell,
  type Cell,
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

type Name = keyof typeof ROOMS
const rooms: { value: Name; label: string }[] = [
  { value: "empty", label: "5×5" },
  { value: "middle", label: "가운데 기둥" },
  { value: "light", label: "위 기둥" },
  { value: "even", label: "4×4" },
]
const WIDTH = 330
const CHARGER: Cell = [0, 0]
const BOLT = "M27 56L18 69H24L21 80L31 65H25Z"

export function RoomTour() {
  const [name, setName] = useState<Name>("empty")
  const [path, setPath] = useState<readonly Cell[]>([CHARGER])
  const [home, setHome] = useState(false)
  const [moves, setMoves] = useState(0)
  const [painted, setPainted] = useState(false)
  const [best, setBest] = useState<Partial<Record<Name, number>>>({})
  const [hint, setHint] = useState("")
  const { size, pillars, route } = ROOMS[name]
  const cells = cellsOf(size, size, pillars)
  const cell = WIDTH / size
  const middle = ([row, column]: Cell): XY => [
    svgNum(15 + cell * (column + 0.5)),
    svgNum(15 + cell * (row + 0.5)),
  ]
  const here = home ? CHARGER : path.at(-1)!
  const left = cells.length - path.length
  const canClose = !home && path.length > 2 && isNeighbour(here, CHARGER)
  const visited = (at: Cell) => path.findIndex((c) => sameCell(c, at))
  const free = (at: Cell) =>
    cells.some((c) => sameCell(c, at)) && visited(at) < 0
  const next = home
    ? []
    : cells.filter((c) => isNeighbour(c, here) && visited(c) < 0)

  const go = (to: readonly Cell[], closed = false) => {
    setMoves(Math.max(0, to.length - path.length) + (closed ? 1 : 0))
    setPath(to)
    setHome(closed)
    setHint("")
    if (closed)
      setBest({ ...best, [name]: Math.max(best[name] ?? 0, to.length) })
  }
  const tap = (at: Cell) => {
    const seen = visited(at)
    if (seen === 0 && canClose) return go(path, true)
    if (seen === 0 && path.length > 1 && !home)
      return setHint("충전기 옆 칸에 왔을 때 충전기를 누르면 돌아갑니다.")
    if (seen >= 0) return go(path.slice(0, seen + 1))
    if (home) return
    // Straight on over free cells of the same row or column.
    const rows = Math.sign(at[0] - here[0])
    const columns = Math.sign(at[1] - here[1])
    const added: Cell[] = []
    if (rows === 0 || columns === 0)
      for (
        let step: Cell = [here[0] + rows, here[1] + columns];
        free(step);
        step = [step[0] + rows, step[1] + columns]
      ) {
        added.push(step)
        if (sameCell(step, at)) return go([...path, ...added])
      }
    setHint("로봇은 같은 줄에서 막히지 않은 칸까지만 곧게 갑니다.")
  }
  const change = (value: Name) => {
    setName(value)
    setPath([CHARGER])
    setHome(false)
    setMoves(0)
    setHint("")
  }

  const line: XY[] = [...path.map(middle), ...(home ? [middle(CHARGER)] : [])]
  const dark = cells.filter(isDark).length
  const verdict =
    hint ||
    (home
      ? left === 0
        ? `${cells.length}칸을 한 번씩 지나 충전기로 돌아왔습니다.`
        : `충전기로 돌아왔습니다. 지나지 못한 칸이 ${left}개입니다.`
      : left === 0
        ? canClose
          ? "모든 칸을 지났고 충전기가 바로 옆입니다. 충전기를 누르세요."
          : "모든 칸을 지났습니다. 충전기가 옆에 없어서 지나온 칸을 다시 밟아야 돌아갑니다."
        : next.length === 0
          ? `막혔습니다. 지나지 못한 칸이 ${left}개입니다.${canClose ? " 충전기로는 돌아갈 수 있습니다." : ""}`
          : path.length === 1
            ? "칸을 눌러 로봇을 움직이세요. 같은 줄의 먼 칸도 됩니다."
            : `남은 칸은 ${left}개입니다.${canClose ? " 충전기를 누르면 돌아갑니다." : ""}`)

  return (
    <FrictionFigure label="모든 칸을 지나 충전기로 돌아오기">
      <Choices label="방" value={name} options={rooms} onChange={change} />
      <div className="layout">
        <div>
          <svg viewBox="0 0 360 360" role="group" aria-label="방의 칸">
            <rect
              className="wall"
              x="8"
              y="8"
              width="344"
              height="344"
              rx="8"
            />
            {cells.map((at) => {
              const [x, y] = middle(at)
              const seen = visited(at)
              const reachable = next.some((c) => sameCell(c, at))
              return (
                <g
                  key={at.join()}
                  className={`cell ${painted && isDark(at) ? "dark" : ""}`}
                  aria-label={`${at[0] + 1}행 ${at[1] + 1}열${
                    sameCell(at, CHARGER) ? ", 충전기" : ""
                  }${
                    sameCell(at, here)
                      ? ", 로봇이 있는 칸"
                      : seen >= 0
                        ? ", 지나온 칸"
                        : reachable
                          ? ", 갈 수 있는 칸"
                          : ""
                  }`}
                  {...asButton(() => tap(at))}
                  tabIndex={reachable || seen >= 0 ? 0 : -1}
                >
                  <rect
                    x={svgNum(x - cell / 2)}
                    y={svgNum(y - cell / 2)}
                    width={svgNum(cell)}
                    height={svgNum(cell)}
                  />
                  {seen >= 0 && (
                    <rect
                      className="seen"
                      x={svgNum(x - cell / 2)}
                      y={svgNum(y - cell / 2)}
                      width={svgNum(cell)}
                      height={svgNum(cell)}
                    />
                  )}
                  {reachable && <circle cx={x} cy={y} r="6" />}
                </g>
              )
            })}
            {pillars.map((at) => {
              const [x, y] = middle(at)
              return (
                <rect
                  key={at.join()}
                  className="pillar"
                  x={svgNum(x - cell / 2 + 3)}
                  y={svgNum(y - cell / 2 + 3)}
                  width={svgNum(cell - 6)}
                  height={svgNum(cell - 6)}
                  rx="8"
                />
              )
            })}
            <polyline className="trail" points={svgPoints(line)} />
            <path className="charger" d={BOLT} />
            <Robot
              at={middle(here)}
              trip={moves > 0 ? line.slice(-moves - 1) : undefined}
              scale={1.3}
            />
          </svg>
          <div className="signs">
            <span>
              <svg viewBox="16 54 17 28" aria-hidden="true">
                <path className="charger" d={BOLT} />
              </svg>
              충전기
            </span>
            <Legend
              items={[
                { tone: "accent", shape: "line", label: "로봇이 지나온 길" },
              ]}
            />
          </div>
        </div>
        <div>
          <div className="verdict" aria-live="polite">
            <Verdict
              tone={home && left === 0 ? "stick" : home ? "slip" : "neutral"}
            >
              {verdict}
            </Verdict>
          </div>
          <Actions
            items={[
              {
                label: "한 칸 되돌리기",
                onClick: () => (home ? go(path) : go(path.slice(0, -1))),
                disabled: path.length === 1,
              },
              {
                label: "처음부터",
                onClick: () => go([CHARGER]),
                disabled: path.length === 1,
              },
              {
                label: "길 하나 보기",
                onClick: () => {
                  if (route.length === 0) {
                    go([CHARGER])
                    setHint("이 방에는 모든 칸을 한 번씩 지나는 길이 없습니다.")
                    return
                  }
                  const closes = isNeighbour(route.at(-1)!, CHARGER)
                  go(route, closes)
                  setMoves(route.length - (closes ? 0 : 1))
                },
              },
            ]}
          />
          <Choices
            label="바닥"
            value={painted ? "painted" : "plain"}
            options={[
              { value: "plain", label: "한 가지 색" },
              { value: "painted", label: "체스판 색" },
            ]}
            onChange={(value) => setPainted(value === "painted")}
          />
          <Values
            items={[
              ["지나온 칸", `${path.length} / ${cells.length}`],
              [
                "충전기로 돌아온 길의 최고 기록",
                best[name] ? `${best[name]}칸` : "아직 없음",
              ],
              ...(painted
                ? ([
                    [
                      "색칠한 칸 : 나머지 칸",
                      `${dark} : ${cells.length - dark}`,
                    ],
                  ] as const)
                : []),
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
          max-width: 26rem;
          margin: 0.5rem auto 0;
        }
        .signs {
          display: flex;
          gap: 0.75rem;
          font-size: 0.8rem;
        }
        .signs span {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          margin-top: 0.4rem;
        }
        .signs svg {
          width: 0.7rem;
          margin: 0;
        }
        .wall {
          fill: color-mix(in srgb, var(--fr-weight) 60%, var(--fr-gap));
        }
        .cell {
          cursor: pointer;
          outline: none;
        }
        .cell rect {
          fill: var(--fr-gap);
          stroke: color-mix(in srgb, var(--fr-weight) 30%, var(--fr-gap));
          stroke-width: 1.5px;
        }
        .dark rect {
          fill: color-mix(in srgb, var(--fr-weight) 50%, var(--fr-gap));
        }
        .cell .seen {
          fill: var(--fr-accent);
          fill-opacity: 0.2;
          stroke: none;
        }
        .cell circle {
          fill: var(--fr-accent);
          fill-opacity: 0.45;
        }
        .cell:focus-visible rect {
          stroke: var(--fr-accent);
          stroke-width: 4px;
        }
        .pillar {
          fill: color-mix(in srgb, var(--fr-weight) 85%, var(--fr-gap));
        }
        .trail {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 6px;
          stroke-linejoin: round;
          stroke-linecap: round;
          pointer-events: none;
        }
        .charger {
          fill: var(--fr-circumscribed);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
          pointer-events: none;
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
