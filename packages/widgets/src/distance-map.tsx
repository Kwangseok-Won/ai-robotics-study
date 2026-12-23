"use client"

/**
 * Three maps without pits on the walls of the first exercise: the wavefront steps, the
 * distance around the walls, and the mean of the neighbours. The reader compares the
 * contour bands, the number in a cell with the way that the robot really walks, the
 * distance that the path keeps from the walls, and the smallest drop to a neighbour.
 */

import { useId, useMemo, useState } from "react"

import {
  cellIndex,
  descend,
  dropRange,
  eikonal,
  isWall,
  settle,
  stepCount,
  straightDistance,
  uRoom,
  walkClearance,
  walkLength,
  wallDistance,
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

type Kind = "steps" | "distance" | "mean"

const ROOM = uRoom()
const KINDS: { value: Kind; label: string }[] = [
  { value: "steps", label: "걸음 수" },
  { value: "distance", label: "거리" },
  { value: "mean", label: "이웃 평균" },
]
const DIAGONAL: Cell = [16, 38]
const PROBES = [
  { value: "diagonal", label: "대각선 칸 (16, 38)", cell: DIAGONAL },
  { value: "start", label: "출발 칸 (18, 20)", cell: ROOM.start },
] as const

/** The three tables, the walk on each with diagonal steps, and what the lesson reads. */
function compare() {
  const toWall = wallDistance(ROOM)
  const fields: Record<Kind, Float64Array> = {
    steps: stepCount(ROOM),
    distance: eikonal(ROOM),
    mean: settle(ROOM).field,
  }
  const farthest = Math.max(...fields.steps.filter((v) => v < Infinity))
  const of = (kind: Kind) => {
    const field = fields[kind]
    const walk = descend(ROOM, field, ROOM.start, true)
    return {
      field,
      walk,
      length: walkLength(ROOM, walk.path),
      clearance: walkClearance(toWall, walk.path),
      least: dropRange(ROOM, field).least,
      level:
        kind === "mean"
          ? banded(field, (u) => -Math.log10(1 - u) / 6, 13)
          : banded(field, (t) => t / farthest, 14),
    }
  }
  return { steps: of("steps"), distance: of("distance"), mean: of("mean") }
}

/** A drop of 0.0000012 needs more digits than one of 0.71. */
const drop = (value: number) =>
  value >= 0.01 ? fmt(value, 2) : value.toFixed(7).replace(/0+$/, "")

export function DistanceMap() {
  const id = useId()
  const [kind, setKind] = useState<Kind>("steps")
  const [probe, setProbe] = useState<Cell>(DIAGONAL)
  const maps = useMemo(compare, [])
  const now = maps[kind]
  const start = cellIndex(ROOM, ROOM.start)
  const name = KINDS.find(({ value }) => value === kind)!.label
  const walked = `로봇은 ${fmt(now.length, 1)}칸을 걸어 도착합니다.`
  const verdict =
    kind === "mean"
      ? `출발 칸의 수 ${fmt(now.field[start]!, 5)}은 거리가 아닙니다. ${walked}`
      : kind === "steps"
        ? `출발 칸에 ${fmt(now.field[start]!, 0)}가 적혀 있고, ${walked}`
        : `출발 칸에 ${fmt(now.field[start]!, 1)}이 적혀 있고, ${walked}`
  const at = cellIndex(ROOM, probe)
  const straight = straightDistance(ROOM, probe)
  const preset = PROBES.find(({ cell }) => sameCell(cell, probe))?.value ?? null
  return (
    <FrictionFigure label="구덩이가 없는 세 지도 비교">
      <RadioChoices
        name={`${id}-kind`}
        label="칸에 적는 수"
        value={kind}
        options={KINDS}
        onChange={setKind}
      />
      <div className="verdict" aria-live="polite">
        <Verdict tone="neutral">{verdict}</Verdict>
      </div>
      <div className="layout">
        <div>
          <GridPicture
            map={ROOM}
            level={now.level}
            paths={KINDS.map(({ value }) => ({
              path: maps[value].walk.path,
              chosen: value === kind,
              key: value,
            })).sort((a, b) => Number(a.chosen) - Number(b.chosen))}
            robot={cellIndex(ROOM, ROOM.goal)}
            probe={probe}
            onProbe={setProbe}
            label={`위에서 본 방. 칸에 적은 수는 ${name}입니다. ${verdict} 벽과 가장 가까울 때의 거리는 ${fmt(now.clearance, 1)}칸입니다.`}
          />
          <GridScale low="목표에 가까움" high="멂" />
          <p className="note">
            굵은 선은 고른 지도의 길이고, 점선은 다른 두 지도의 길입니다. 색이
            바뀌는 경계가 등고선입니다.
          </p>
        </div>
        <div>
          <Values
            items={[
              ["로봇이 걸은 길이", `${fmt(now.length, 1)}칸`],
              ["벽과 가장 가까울 때", `${fmt(now.clearance, 1)}칸`],
              ["가장 완만한 칸의 낙차", drop(now.least)],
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
            {isWall(ROOM, probe) ? (
              <p className="reading">이 칸은 벽입니다.</p>
            ) : (
              <Values
                items={[
                  ["걸음 수", fmt(maps.steps.field[at]!, 0)],
                  ["거리", fmt(maps.distance.field[at]!, 1)],
                  ["벽이 없을 때의 직선거리", fmt(straight, 1)],
                  ["이웃 평균", fmt(maps.mean.field[at]!, 5)],
                ]}
              />
            )}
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
        .probe {
          margin-top: 0.75rem;
          padding-top: 0.5rem;
          border-top: 1px solid var(--fr-border);
        }
        .reading {
          margin: 0.5rem 0;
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
