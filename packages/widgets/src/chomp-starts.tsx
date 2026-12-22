"use client"

/**
 * The straight path leads into a gap that is too narrow. The reader bends the first path
 * and lets the updates run: below the centre of the upper pole the path falls back into the
 * gap, above it the path goes around (chomp.ts). The second picture shows why: the cost of
 * the path over its distance from the straight line is a hill between two valleys.
 */

import { useId, useMemo, useState } from "react"

import {
  clearance,
  costs,
  heightAt,
  improve,
  narrowGap,
  straightPath,
} from "@workspace/kinematics/chomp"

import { ChompFloor, UpdateControls, cm } from "./chomp-floor"
import {
  FrictionFigure,
  Legend,
  RangeField,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const POINTS = 30
const MOST = 20
/** The x of both poles, where the distance of a path from the straight line is read. */
const MIDDLE = 4

const bent = (bend: number) => straightPath(narrowGap, POINTS, [0, bend])
type Spot = readonly [aside: number, cost: number]
const HILL: Spot[] = Array.from({ length: 84 }, (_, i) => {
  const path = bent((i - 17) / 20)
  return [heightAt(narrowGap, path, MIDDLE), costs(narrowGap, path).total]
})

/** The cost of the first paths, and the updates of one of them on this hill. */
function CostHill({ trail }: { trail: readonly Spot[] }) {
  const x = (aside: number) => 88 + 71 * aside
  const y = (cost: number) => 130 - 34 * cost
  const at = ([aside, cost]: Spot) => [x(aside), y(cost)] as const
  const now = trail.at(-1)!
  const pole = narrowGap.obstacles[0]!
  const near = pole.y - pole.r
  return (
    <svg
      viewBox="0 0 324 182"
      role="img"
      aria-label={`경로가 곧은 길에서 벗어난 거리에 따른 비용. 기둥의 중심에 언덕이 있고 양쪽에 골짜기가 있습니다. 지금 경로는 거리 ${fmt(now[0]).replace("-", "−")} m, 비용 ${fmt(now[1])}에 있습니다.`}
    >
      <text className="title" x="0" y="12">
        비용의 합 {fmt(now[1])}
      </text>
      {[0, 1, 2, 3].map((cost) => (
        <g key={cost}>
          <line className="grid" {...svgLine([26, y(cost)], [318, y(cost)])} />
          <text x="19" y={svgNum(y(cost) + 4)} textAnchor="end">
            {cost}
          </text>
        </g>
      ))}
      <rect
        className="pole"
        x={svgNum(x(near))}
        y="131"
        width={svgNum(71 * 2 * pole.r)}
        height="18"
      />
      <rect
        className="pole"
        x="26"
        y="131"
        width={svgNum(x(-near) - 26)}
        height="18"
      />
      <text className="place" x={svgNum(x(0))} y="144" textAnchor="middle">
        틈
      </text>
      <text className="place" x={svgNum(x(pole.y))} y="144" textAnchor="middle">
        기둥
      </text>
      <text className="place" x={svgNum(x(2.67))} y="144" textAnchor="middle">
        바깥쪽
      </text>
      {[0, 1, 2, 3].map((aside) => (
        <text key={aside} x={svgNum(x(aside))} y="163" textAnchor="middle">
          {aside}
        </text>
      ))}
      <text x="318" y="179" textAnchor="end">
        기둥이 선 곳에서 옆으로 벗어난 거리 (m)
      </text>
      <polyline className="hill" points={svgPoints(HILL.map(at))} />
      {trail.slice(0, -1).map((spot, i) => (
        <circle key={i} className="step" {...svgCircle(at(spot), 3)} />
      ))}
      <circle className="ball" {...svgCircle(at(now), 6)} />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.75rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .title {
          fill: currentColor;
          font-size: 12.5px;
          font-weight: 600;
        }
        .place {
          fill: currentColor;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        .pole {
          fill: color-mix(in srgb, var(--fr-tangent) 45%, transparent);
        }
        .hill {
          fill: none;
          stroke: var(--fr-muted);
          stroke-linejoin: round;
          stroke-width: 2px;
        }
        .step,
        .ball {
          fill: var(--fr-accent);
        }
        .ball {
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function ChompStarts() {
  const id = useId()
  const [bend, setBend] = useState(1.2)
  const [updates, setUpdates] = useState(0)
  const { paths, trail } = useMemo(() => {
    const run = improve(narrowGap, bent(bend), MOST)
    return {
      paths: run.paths,
      trail: run.paths.map((path, i): Spot => [
        heightAt(narrowGap, path, MIDDLE),
        run.costs[i]!.total,
      ]),
    }
  }, [bend])
  const stuck = paths.length === 1
  const count = Math.min(updates, paths.length - 1)
  const path = paths[count]!
  const D = clearance(narrowGap, path)
  const verdict =
    D > 0
      ? `기둥을 비켜 갑니다. 여유는 ${cm(D)}입니다.`
      : stuck
        ? `${cm(D)} 파고든 채로 더 고칠 방향이 없습니다.`
        : `로봇이 기둥에 ${cm(D)} 파고듭니다.`
  return (
    <FrictionFigure label="처음 경로를 바꿔 다시 고치기">
      <Verdict tone={D > 0 ? "stick" : "slip"}>{verdict}</Verdict>
      <div className="layout">
        <div>
          <ChompFloor
            problem={narrowGap}
            path={path}
            first={paths[0]!}
            top={3.45}
            bottom={-2.6}
            label={`위에서 본 바닥. 두 기둥 사이의 틈이 로봇보다 좁습니다. 옆으로 ${bend.toFixed(1)} m 굽힌 처음 경로를 ${count}번 고쳤습니다. ${verdict}`}
          />
          <RangeField
            id={`${id}-bend`}
            label="옆으로 굽힌 거리"
            value={bend}
            min={0}
            max={2}
            step={0.1}
            display={`${bend.toFixed(1)} m`}
            onChange={setBend}
          />
          <UpdateControls
            id={id}
            updates={count}
            most={MOST}
            stuck={stuck}
            onChange={setUpdates}
          />
        </div>
        <div>
          <CostHill trail={trail.slice(0, count + 1)} />
          <Legend
            items={[
              { tone: "muted", label: "처음 경로의 비용", shape: "line" },
              { tone: "accent", label: "고쳐 가는 경로" },
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
