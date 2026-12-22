"use client"

/**
 * Paths of a Panda arm that MoveIt 2's CHOMP planner recorded while it moved them away
 * from a pole (moveit-chomp-data.ts). The reader picks how often the path was updated and
 * a pose on it, and sees the arm from above and from the side.
 */

import { useId, useState } from "react"

import {
  Choices,
  FrictionFigure,
  Legend,
  Playback,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { usePlayback } from "./mj-shared"
import {
  poleHeight,
  poleRadius,
  scenes,
  thinnest,
  type Name,
  type Path,
  type Place,
  type Pose,
  type Scene,
} from "./moveit-chomp-data"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const SCALE = 168
type Flat = readonly [number, number]
/** From above, the arm looks up the page and its left is the reader's left. */
const above = ([x, y]: Place): Flat => [96 - SCALE * y, 128 - SCALE * x]
/** From its right side, the arm looks to the right. */
const beside = ([x, , z]: Place): Flat => [257 + SCALE * x, 232 - SCALE * z]

function View({
  title,
  at,
  x,
  poses,
  pose,
}: {
  title: string
  at: (place: Place) => Flat
  x: number
  poses: Pose[]
  pose: Pose
}) {
  const tip = ({ arm }: Pose) => at(arm.at(-1)!)
  return (
    <g>
      <text className="title" x={x} y="12">
        {title}
      </text>
      <polyline className="path" points={svgPoints(poses.map(tip))} />
      {poses.map((each, i) => (
        <circle
          key={i}
          className={each.touches ? "bad" : "good"}
          {...svgCircle(tip(each), 2.6)}
        />
      ))}
      <g className={pose.touches ? "arm bad" : "arm"}>
        <polyline points={svgPoints(pose.arm.map(at))} />
        {pose.arm.map((place, i) => (
          <circle key={i} {...svgCircle(at(place), 3.4)} />
        ))}
      </g>
      <style jsx>{`
        .title {
          fill: currentColor;
          font-size: 13px;
          font-weight: 600;
        }
        .path {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 1.5px;
        }
        .good {
          fill: var(--fr-accent);
        }
        .bad {
          fill: var(--fr-slip);
        }
        .arm {
          fill: none;
          stroke: var(--fr-weight);
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-width: 7px;
        }
        .arm.bad {
          stroke: var(--fr-slip);
        }
        .arm circle {
          fill: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </g>
  )
}

function Views({
  scene,
  path,
  step,
}: {
  scene: Scene
  path: Path
  step: number
}) {
  const pose = path.poses[step]!
  const top = beside([scene.pole - poleRadius, 0, poleHeight])
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label={`${path.updates}번 고친 경로를 위와 옆에서 본 모습. ${path.poses.length}개 자세 가운데 ${step + 1}번째 자세에서 팔이 기둥에 ${pose.touches ? "닿습니다" : "닿지 않습니다"}.`}
    >
      <circle className="base" {...svgCircle(above([0, 0, 0]), 11)} />
      <circle
        className="pole"
        {...svgCircle(above([scene.pole, 0, 0]), SCALE * poleRadius)}
      />
      <line
        className="ground"
        {...svgLine(beside([-0.34, 0, 0]), beside([0.61, 0, 0]))}
      />
      <line
        className="column"
        {...svgLine(beside([0, 0, 0]), beside([0, 0, 0.333]))}
      />
      <rect
        className="pole"
        x={svgNum(top[0])}
        y={svgNum(top[1])}
        width={svgNum(2 * SCALE * poleRadius)}
        height={svgNum(SCALE * poleHeight)}
      />
      <View title="위에서" at={above} x={0} poses={path.poses} pose={pose} />
      <View title="옆에서" at={beside} x={204} poses={path.poses} pose={pose} />
      <path className="ruler" d="M8 212v6h33.6v-6" />
      <text x="25" y="234" textAnchor="middle">
        20 cm
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 32rem;
          margin: 0.5rem auto 0;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .base {
          fill: var(--fr-body);
          stroke: var(--fr-weight);
          stroke-width: 1.5px;
        }
        .column {
          stroke: var(--fr-weight);
          stroke-width: 12px;
          opacity: 0.45;
        }
        .pole {
          fill: color-mix(in srgb, var(--fr-tangent) 45%, transparent);
          stroke: var(--fr-tangent);
          stroke-width: 1.5px;
        }
        .ground {
          stroke: var(--fr-faint);
        }
        .ruler {
          fill: none;
          stroke: currentColor;
        }
      `}</style>
    </svg>
  )
}

function CostPlot({ scene, updates }: { scene: Scene; updates: number }) {
  const last = scene.cost.length - 1
  const highest = last > 20 ? 60 : 40
  const x = (count: number) => 34 + (292 * count) / last
  const y = (cost: number) => 118 - (92 * cost) / highest
  return (
    <svg
      viewBox="0 0 340 146"
      role="img"
      aria-label={`고친 횟수에 따른 장애물 비용. 처음은 ${fmt(scene.cost[0]!, 1)}, ${updates}번 고치면 ${fmt(scene.cost[updates]!, 1)}, 마지막은 ${fmt(scene.cost[last]!, 1)}입니다.`}
    >
      <text className="title" x="0" y="12">
        MoveIt이 계산한 장애물 비용
      </text>
      {[0, highest / 2, highest].map((cost) => (
        <g key={cost}>
          <line {...svgLine([34, y(cost)], [326, y(cost)])} />
          <text x="28" y={svgNum(y(cost) + 4)} textAnchor="end">
            {cost}
          </text>
        </g>
      ))}
      {[0, last / 2, last].map((count) => (
        <text
          key={count}
          x={svgNum(x(count))}
          y="138"
          textAnchor={count === last ? "end" : "middle"}
        >
          {count === last ? `${count}번 고침` : count}
        </text>
      ))}
      <polyline
        points={svgPoints(scene.cost.map((cost, i) => [x(i), y(cost)]))}
      />
      <circle {...svgCircle([x(updates), y(scene.cost[updates]!)], 5)} />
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
        line {
          stroke: color-mix(in srgb, currentColor 14%, transparent);
        }
        polyline {
          fill: none;
          stroke: var(--fr-force);
          stroke-linejoin: round;
          stroke-width: 2px;
        }
        circle {
          fill: var(--fr-force);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

function gap({ distance, touches }: Pose) {
  if (distance === null)
    return `${fmt((poleRadius - thinnest) * 100, 1)} cm 넘게 파고듦`
  const size = fmt(Math.abs(distance) * 100, 1)
  return touches ? `${size} cm 파고듦` : `${size} cm`
}

export function MoveItChomp() {
  const id = useId()
  const [name, setName] = useState<Name>("far")
  const [chosen, setChosen] = useState(0)
  const scene = scenes[name]
  const path = scene.paths[chosen]!
  const { step, setStep, controls } = usePlayback(path.poses.length - 1, 0.12)
  const pose = path.poses[step]!
  return (
    <FrictionFigure label="MoveIt 2의 CHOMP가 고친 경로의 기록">
      <Choices
        label="장면"
        value={name}
        options={[
          { value: "far", label: "기둥 30 cm" },
          { value: "near", label: "기둥 26 cm" },
          { value: "via", label: "26 cm, 중간 자세" },
        ]}
        onChange={(next) => {
          setName(next)
          setChosen(0)
          setStep((scenes[next].paths[0]!.poses.length - 1) / 2)
        }}
      />
      <RangeField
        id={`${id}-updates`}
        label="고친 횟수"
        value={chosen}
        min={0}
        max={scene.paths.length - 1}
        step={1}
        display={`${path.updates}번`}
        onChange={setChosen}
      />
      <Verdict tone={path.touching > 0 ? "slip" : "stick"}>
        {path.touching > 0
          ? `경로의 점 ${scene.points}개 가운데 ${path.touching}개에서 팔이 기둥에 닿습니다.`
          : `경로의 점 ${scene.points}개 모두에서 팔이 기둥에 닿지 않습니다.`}
      </Verdict>
      <div className="layout">
        <div>
          <Views scene={scene} path={path} step={step} />
          <Legend
            items={[
              { tone: "accent", label: "손끝이 지나는 길", shape: "line" },
              { tone: "slip", label: "팔이 기둥에 닿는 곳" },
              { tone: "tangent", label: "기둥" },
            ]}
          />
          <Playback>{controls}</Playback>
        </div>
        <div>
          <Values
            items={[
              ["자세", `${step + 1} / ${path.poses.length}`],
              ["이 자세에서 팔과 기둥 사이", gap(pose)],
              ["이 경로의 장애물 비용", fmt(scene.cost[path.updates]!, 1)],
              [
                "MoveIt의 결과",
                `${scene.iterations}번 반복하고 ${scene.success ? "성공" : "실패"}`,
              ],
            ]}
          />
          <CostPlot scene={scene} updates={path.updates} />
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
