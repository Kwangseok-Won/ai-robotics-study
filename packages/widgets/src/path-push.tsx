"use client"

/**
 * A straight path through two poles is corrected one update after another (chomp.ts). The
 * reader counts the updates until the robot passes, watches both costs, and makes the
 * string through the points so tight that the path stays in the poles.
 */

import { useId, useMemo, useState } from "react"

import {
  clearance,
  firstFree,
  improve,
  straightPath,
  twoPoles,
  type Costs,
} from "@workspace/kinematics/chomp"

import { ChompFloor, UpdateControls, cm } from "./chomp-floor"
import {
  FrictionFigure,
  Legend,
  RadioChoices,
  RangeField,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const MOST = 20

/** Both costs over the updates, one on top of the other. */
function CostPlot({
  costs,
  lambda,
  updates,
  free,
}: {
  costs: Costs[]
  lambda: number
  updates: number
  /** The first update after which the robot passes, or -1. */
  free: number
}) {
  const top = [4, 6, 8, 10, 12].find((value) => value >= costs[0]!.total)!
  const x = (count: number) => 26 + (290 * count) / MOST
  const y = (cost: number) => 116 - (90 * cost) / top
  const string = costs.map(
    ({ smooth }, i) => [x(i), y(lambda * smooth)] as const
  )
  const total = costs.map((cost, i) => [x(i), y(cost.total)] as const)
  const end = x(costs.length - 1)
  const now = costs[updates]!
  // The words next to the line of the first free path need 90 pixels.
  const side = x(free) > 230 ? -1 : 1
  return (
    <svg
      viewBox="0 0 324 138"
      role="img"
      aria-label={`고친 횟수에 따른 비용. ${updates}번 고친 경로의 비용은 ${fmt(now.total)}입니다.`}
    >
      <text className="title" x="0" y="12">
        비용의 합 {fmt(now.total)}
      </text>
      <polygon
        className="string"
        points={svgPoints([...string, [end, y(0)], [x(0), y(0)]])}
      />
      <polygon
        className="obstacle"
        points={svgPoints([...total, ...[...string].reverse()])}
      />
      <polyline className="gap" points={svgPoints(string)} />
      <polyline className="total" points={svgPoints(total)} />
      {[0, top / 2, top].map((cost) => (
        <g key={cost}>
          <line
            className="grid"
            {...svgLine([x(0), y(cost)], [316, y(cost)])}
          />
          <text x="19" y={svgNum(y(cost) + 4)} textAnchor="end">
            {cost}
          </text>
        </g>
      ))}
      {[0, 5, 10, 15, 20].map((count) => (
        <text
          key={count}
          x={svgNum(x(count))}
          y="133"
          textAnchor={count === MOST ? "end" : "middle"}
        >
          {count === MOST ? "20번" : count}
        </text>
      ))}
      {free > 0 && updates >= free && (
        <g>
          <line className="free" {...svgLine([x(free), 26], [x(free), y(0)])} />
          <text
            className="passes"
            x={svgNum(x(free) + 5 * side)}
            y="37"
            textAnchor={side < 0 ? "end" : "start"}
          >
            {free}번부터 비켜 감
          </text>
        </g>
      )}
      <line
        className="now"
        {...svgLine([x(updates), y(now.total)], [x(updates), y(0)])}
      />
      <circle {...svgCircle([x(updates), y(now.total)], 5)} />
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
        .passes {
          fill: currentColor;
        }
        .grid {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        polyline {
          fill: none;
          stroke-linejoin: round;
          stroke-width: 2px;
        }
        .gap {
          stroke: var(--fr-gap);
        }
        .total {
          stroke: currentColor;
        }
        .string {
          fill: color-mix(in srgb, var(--fr-accent) 45%, transparent);
        }
        .obstacle {
          fill: color-mix(in srgb, var(--fr-tangent) 45%, transparent);
        }
        .free {
          stroke: var(--fr-stick);
          stroke-width: 1.5px;
          stroke-dasharray: 5 4;
        }
        .now {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        circle {
          fill: currentColor;
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function PathPush() {
  const id = useId()
  const [updates, setUpdates] = useState(0)
  const [lambda, setLambda] = useState(twoPoles.lambda)
  const [points, setPoints] = useState<"30" | "3">("30")
  const { problem, paths, costs, free } = useMemo(() => {
    const problem = { ...twoPoles, lambda }
    const run = improve(problem, straightPath(problem, Number(points)), MOST)
    return { problem, ...run, free: firstFree(problem, run.paths) }
  }, [lambda, points])
  // A run ends before the last update when nothing lowers the cost any more.
  const count = Math.min(updates, paths.length - 1)
  const path = paths[count]!
  const now = costs[count]!
  const D = clearance(problem, path)
  const verdict =
    D > 0
      ? `기둥을 비켜 갑니다. 여유는 ${cm(D)}입니다.`
      : now.nearest > 0
        ? `점에서만 재면 여유가 ${cm(now.nearest)}입니다. 점과 점 사이에서는 기둥에 ${cm(D)} 파고듭니다.`
        : `로봇이 기둥에 ${cm(D)} 파고듭니다.`
  return (
    <FrictionFigure label="경로를 한 번씩 고치기">
      <div className="verdict">
        <Verdict tone={D > 0 ? "stick" : "slip"}>{verdict}</Verdict>
      </div>
      <div className="layout">
        <div>
          <ChompFloor
            problem={problem}
            path={path}
            first={paths[0]!}
            top={1.75}
            bottom={-2.2}
            above
            note={`경로의 길이 ${fmt(now.length)} m`}
            label={`위에서 본 바닥. 기둥 두 개 사이로 가는 경로를 ${count}번 고쳤습니다. ${verdict}`}
          />
          <UpdateControls
            id={id}
            updates={count}
            most={paths.length - 1}
            onChange={setUpdates}
          />
          <Legend
            items={[
              { tone: "accent", label: "로봇의 중심이 가는 길", shape: "line" },
              { tone: "muted", label: "처음 경로", shape: "dash" },
              {
                tone: "tangent",
                label: "로봇의 중심이 들어가면 부딪히는 선",
                shape: "dash",
              },
            ]}
          />
        </div>
        <div>
          <CostPlot costs={costs} lambda={lambda} updates={count} free={free} />
          <Legend
            items={[
              { tone: "tangent", label: `장애물 비용 ${fmt(now.obstacle)}` },
              {
                tone: "accent",
                label: `부드러움 비용 ${fmt(lambda * now.smooth)}`,
              },
            ]}
          />
          <div className="settings">
            <RangeField
              id={`${id}-lambda`}
              label="팽팽한 정도 λ"
              value={lambda}
              min={0.01}
              max={0.3}
              step={0.01}
              display={fmt(lambda)}
              onChange={setLambda}
            />
            <RadioChoices
              name={`${id}-points`}
              label="고칠 점"
              value={points}
              options={[
                { value: "30", label: "30개" },
                { value: "3", label: "3개" },
              ]}
              onChange={setPoints}
            />
          </div>
        </div>
      </div>
      <style jsx>{`
        /* Room for the longest verdict on a phone, so that nothing below it moves. */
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
        .settings {
          margin-top: 0.9rem;
        }
        @container (min-width: 640px) {
          .verdict {
            min-height: 0;
          }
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
