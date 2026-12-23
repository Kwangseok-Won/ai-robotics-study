"use client"

/**
 * A room with a U-shaped wall and two tables of heights for it. The first is the pull
 * and push potential of the lesson virtual-potential-fields, where the robot stops in a
 * pit. In the second every free cell is replaced, sweep after sweep, by the mean of its
 * four neighbours. The reader presses the sweeps, watches the cells without a lower
 * neighbour disappear, and checks the mean with the numbers of one cell.
 */

import { useEffect, useId, useMemo, useState } from "react"

import {
  NEIGHBOURS,
  SETTLED,
  cellAt,
  cellValues,
  descend,
  freshField,
  isWall,
  pits,
  pullPush,
  sweep,
  uRoom,
  withCells,
  type Cell,
} from "@workspace/kinematics/harmonic-potential"

import {
  Choices,
  FrictionFigure,
  RadioChoices,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import {
  GridPicture,
  GridScale,
  banded,
  cellName,
  sameCell,
} from "./harmonic-map-grid"

type Kind = "pull" | "mean"
type Scale = "plain" | "log"

const ROOM = uRoom()
const STUCK: Cell = [21, 20]
const BESIDE_GOAL: Cell = [33, 20]
const PROBES = [
  { value: "stuck", label: "멈춘 칸 (21, 20)", cell: STUCK },
  { value: "beside", label: "목표 왼쪽 칸 (33, 20)", cell: BESIDE_GOAL },
  { value: "start", label: "출발 칸 (18, 20)", cell: ROOM.start },
] as const
/** Sweeps in one frame while the map settles. */
const PER_FRAME = 24

/** Seven decimals for the numbers just below 1, four for the others. */
function height(value: number): string {
  if (value === Infinity) return "벽"
  const digits = value > 0.9995 && value < 1 ? 7 : 4
  return fmt(value, digits)
}

const SIDES = ["동쪽", "서쪽", "북쪽", "남쪽"] as const

/** The cell and its four neighbours as they lie on the map, north at the top. */
function Cross({
  values,
  walls,
}: {
  values: { value: number; around: number[] }
  walls: boolean[]
}) {
  const [east, west, north, south] = values.around.map((v, k) =>
    walls[k] && v !== Infinity ? `벽 ${height(v)}` : height(v)
  )
  return (
    <div className="cross" role="img" aria-label="살펴보는 칸과 네 이웃의 값">
      <span className="north">{north}</span>
      <span className="west">{west}</span>
      <span className="centre">{height(values.value)}</span>
      <span className="east">{east}</span>
      <span className="south">{south}</span>
      <style jsx>{`
        .cross {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.25rem;
          max-width: 19rem;
          margin: 0.5rem auto;
          font-variant-numeric: tabular-nums;
          font-size: 0.85rem;
          text-align: center;
        }
        span {
          padding: 0.3rem 0.1rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.3rem;
          white-space: nowrap;
        }
        .north {
          grid-area: 1 / 2;
        }
        .west {
          grid-area: 2 / 1;
        }
        .centre {
          grid-area: 2 / 2;
          border: 2px solid currentColor;
          font-weight: 600;
        }
        .east {
          grid-area: 2 / 3;
        }
        .south {
          grid-area: 3 / 2;
        }
      `}</style>
    </div>
  )
}

export function HarmonicMap() {
  const id = useId()
  const [kind, setKind] = useState<Kind>("pull")
  const [scale, setScale] = useState<Scale>("plain")
  const [start, setStart] = useState<Cell>(ROOM.start)
  const [probe, setProbe] = useState<Cell>(STUCK)
  const [mean, setMean] = useState(() => ({
    field: freshField(ROOM),
    sweeps: 0,
    change: 1,
  }))
  const [running, setRunning] = useState(false)

  const map = useMemo(() => withCells(ROOM, { start }), [start])
  const pull = useMemo(() => pullPush(ROOM), [])
  const field = kind === "pull" ? pull : mean.field
  const walk = useMemo(() => descend(map, field), [map, field])
  const flat = useMemo(() => pits(map, field), [map, field])
  const level = useMemo(
    () =>
      kind === "pull"
        ? banded(field, (p) => p / 8, 17)
        : scale === "plain"
          ? banded(field, (u) => u, 11)
          : banded(field, (u) => -Math.log10(1 - u) / 6, 13),
    [field, kind, scale]
  )

  const settled = mean.sweeps > 0 && mean.change < SETTLED
  const add = (count: number) => {
    setRunning(false)
    setMean((now) => {
      const next = sweep(ROOM, now.field, count)
      return { ...next, sweeps: now.sweeps + count }
    })
  }
  useEffect(() => {
    if (!running) return
    if (settled) {
      setRunning(false)
      return
    }
    const frame = requestAnimationFrame(() =>
      setMean((now) => {
        // One sweep at a time near the end, so that the count stops at the right sweep.
        let { field, change } = now
        let sweeps = now.sweeps
        for (let n = 0; n < PER_FRAME && change >= SETTLED; n++) {
          ;({ field, change } = sweep(ROOM, field, 1))
          sweeps++
        }
        return { field, change, sweeps }
      })
    )
    return () => cancelAnimationFrame(frame)
  }, [running, settled, mean])

  const steps = walk.path.length - 1
  const last = cellAt(map, walk.path[steps]!)
  const verdict = walk.arrived
    ? `로봇이 ${steps}걸음 만에 목표에 도착했습니다.`
    : steps > 0
      ? `로봇이 ${steps}걸음 가서 ${cellName(last)}에서 멈췄습니다. 더 낮은 이웃이 없습니다.`
      : "로봇이 출발 칸에서 움직이지 못합니다. 네 이웃이 모두 같거나 더 높습니다."
  const values = cellValues(map, field, probe)
  const lower = values.lowest < values.value
  const side = SIDES[values.around.indexOf(values.lowest)]!
  const preset = PROBES.find(({ cell }) => sameCell(cell, probe))?.value ?? null
  const canPlace =
    !isWall(map, probe) && !sameCell(probe, map.goal) && !sameCell(probe, start)
  const walls = NEIGHBOURS.map(([dx, dy]) =>
    isWall(map, [probe[0] + dx, probe[1] + dy])
  )
  const name = kind === "pull" ? "당김과 밀침" : "이웃 평균"
  return (
    <FrictionFigure label="U자 벽이 있는 방의 높이 지도">
      <RadioChoices
        name={`${id}-kind`}
        label="지도"
        value={kind}
        options={[
          { value: "pull", label: "당김과 밀침" },
          { value: "mean", label: "이웃 평균" },
        ]}
        onChange={(next) => {
          setRunning(false)
          setKind(next)
        }}
      />
      <div className="verdict" aria-live="polite">
        <Verdict tone={walk.arrived ? "stick" : "slip"}>{verdict}</Verdict>
      </div>
      <div className="layout">
        <div>
          <GridPicture
            map={map}
            level={level}
            flat={flat}
            paths={[{ path: walk.path, chosen: true, key: "walk" }]}
            robot={walk.path[steps]!}
            probe={probe}
            onProbe={setProbe}
            label={`위에서 본 방. 지도는 ${name}입니다. ${verdict} 더 낮은 이웃이 없는 칸은 ${flat.length}개입니다.`}
          />
          <GridScale low="낮음" high="높음" />
          <p className="note">점과 붉은 원은 더 낮은 이웃이 없는 칸입니다.</p>
        </div>
        <div>
          <div
            className="sweeps"
            role="group"
            aria-label="이웃 평균으로 바꾸기"
          >
            <span className="sweeps-label">평균으로 바꾸기</span>
            {[1, 10, 100].map((count) => (
              <button
                key={count}
                type="button"
                disabled={kind === "pull"}
                onClick={() => add(count)}
              >
                {count}번
              </button>
            ))}
            <button
              type="button"
              disabled={kind === "pull" || settled}
              aria-pressed={running}
              onClick={() => setRunning(!running)}
            >
              {running ? "멈춤" : "변하지 않을 때까지"}
            </button>
            <button
              type="button"
              disabled={kind === "pull" || mean.sweeps === 0}
              onClick={() => {
                setRunning(false)
                setMean({ field: freshField(ROOM), sweeps: 0, change: 1 })
              }}
            >
              처음으로
            </button>
          </div>
          <Choices
            label="색"
            value={kind === "pull" ? "plain" : scale}
            options={[
              { value: "plain", label: "값 그대로" },
              { value: "log", label: "로그 눈금" },
            ]}
            onChange={(next) => kind === "mean" && setScale(next)}
          />
          <Values
            items={[
              [
                "평균으로 바꾼 횟수",
                kind === "pull"
                  ? "쓰지 않음"
                  : `${mean.sweeps}번${settled ? " (더 변하지 않음)" : ""}`,
              ],
              ["더 낮은 이웃이 없는 칸", `${flat.length}개`],
              ["로봇이 걸은 걸음", `${steps}걸음`],
            ]}
          />
          <div className="probe">
            <Choices
              label="살펴볼 칸"
              value={preset}
              options={PROBES}
              onChange={(next) =>
                setProbe(PROBES.find(({ value }) => value === next)!.cell)
              }
            />
            <p className="note">
              지도를 눌러도 칸을 고릅니다. 지금 칸은 {cellName(probe)}입니다.
            </p>
            {isWall(map, probe) ? (
              <p className="reading">이 칸은 벽입니다.</p>
            ) : (
              <>
                <Cross values={values} walls={walls} />
                <p className="reading" aria-live="polite">
                  네 이웃의 평균은 {height(values.mean)}입니다.{" "}
                  {sameCell(probe, map.goal)
                    ? "목표 칸은 0으로 고정합니다."
                    : lower
                      ? `가장 낮은 이웃은 ${side} 칸입니다.`
                      : "더 낮은 이웃이 없습니다."}
                </p>
              </>
            )}
            <button
              type="button"
              className="place"
              disabled={!canPlace}
              onClick={() => setStart(probe)}
            >
              로봇을 이 칸에 놓기
            </button>
          </div>
        </div>
      </div>
      <style jsx>{`
        /* Room for two lines on a phone, so that the map below does not move. */
        .verdict {
          min-height: 3.9rem;
        }
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .note {
          max-width: 26rem;
          margin: 0.35rem auto 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        .sweeps {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.4rem;
          margin-bottom: 0.5rem;
        }
        .sweeps-label {
          flex-basis: 100%;
        }
        button {
          min-height: 2.75rem;
          padding: 0 0.8rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-variant-numeric: tabular-nums;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        button[aria-pressed="true"] {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
        }
        .probe {
          margin-top: 0.75rem;
          padding-top: 0.5rem;
          border-top: 1px solid var(--fr-border);
        }
        .reading {
          min-height: 2.7rem;
          margin: 0 0 0.5rem;
          font-variant-numeric: tabular-nums;
        }
        @container (min-width: 640px) {
          .verdict {
            min-height: 0;
          }
          .layout {
            grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
