"use client"

/** Rollouts of a four-legged robot in the browser: where they end and how long they take. */

import type { MainModule } from "@mujoco/mujoco"
import { useEffect, useId, useMemo, useState } from "react"

import {
  FrictionFigure,
  Legend,
  RadioChoices,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import {
  PERIOD_MS,
  STEP,
  STEPS,
  createRollouts,
  forward,
  type Drawing,
  type Pose,
  type Rollouts,
} from "./mj-rollout-model"
import { LessonData } from "./lesson-data"
import { svgLine, svgPoints } from "./svg-number"

const COUNTS = ["8", "30", "120", "240"] as const
/** Robots drawn at once. More of them only darken the picture. */
const DRAWN = 30

const at = ([x, z]: readonly [number, number]) =>
  [180 + 430 * x, 176 - 430 * z] as const

const cm = (metres: number) => `${fmt(100 * metres, 1).replace("-", "−")} cm`
const columns = [
  { label: "후보", digits: 0 },
  { label: "앞으로 간 거리", unit: "cm", digits: 1 },
  { label: "몸통이 올라간 높이", unit: "cm", digits: 1 },
  { label: "앞이 들린 각도", unit: "°", digits: 1 },
]

/** Number, travel, rise of the middle and pitch of the trunk of each candidate. */
function candidateRows(standing: Pose, poses: Pose[]) {
  const middle = ({ trunk: [front, rear] }: Pose) => (front![1] + rear![1]) / 2
  const pitch = ({ trunk: [front, rear] }: Pose) =>
    Math.atan2(front![1] - rear![1], front![0] - rear![0])
  return poses.map((pose, i) => [
    i + 1,
    100 * (forward(pose) - forward(standing)),
    100 * (middle(pose) - middle(standing)),
    (180 / Math.PI) * (pitch(pose) - pitch(standing)),
  ])
}

function Robot({ pose, className }: { pose: Pose; className: string }) {
  return (
    <g className={className}>
      {pose.legs.map((points, i) => (
        <polyline key={i} points={svgPoints(points.map(at))} />
      ))}
      <line
        className="trunk"
        {...svgLine(at(pose.trunk[0]!), at(pose.trunk[1]!))}
      />
    </g>
  )
}

export default function RolloutLab({ mj }: { mj: MainModule }) {
  const id = useId()
  const [rollouts, setRollouts] = useState<Rollouts | null>(null)
  const [count, setCount] = useState<(typeof COUNTS)[number]>("30")
  const [way, setWay] = useState<Drawing>("knots")
  const [seed, setSeed] = useState(1)
  const [picked, setPicked] = useState<number | null>(null)
  const [result, setResult] = useState<{
    standing: Pose
    poses: Pose[]
    milliseconds: number
  } | null>(null)

  useEffect(() => {
    const created = createRollouts(mj)
    setRollouts(created)
    return () => created.dispose()
  }, [mj])

  useEffect(() => {
    if (!rollouts) return
    // Let the browser show the new setting before the calculation blocks it.
    const timer = setTimeout(() => {
      const standing = rollouts.standing()
      setResult({
        standing,
        poses: rollouts.run(Number(count), seed, way),
        milliseconds: rollouts.time(Number(count)),
      })
    }, 30)
    return () => {
      clearTimeout(timer)
      setResult(null)
      setPicked(null)
    }
  }, [rollouts, count, seed, way])

  const rows = useMemo(
    () => (result ? candidateRows(result.standing, result.poses) : []),
    [result]
  )
  const moved = rows.map((row) => row[1]! / 100)
  const furthest = Math.max(...moved)
  const first = moved.indexOf(furthest)
  const shown = picked ?? first
  const inTime = result !== null && result.milliseconds <= PERIOD_MS
  return (
    <FrictionFigure label="사족보행 로봇의 rollout을 이 기기에서 계산하는 실습">
      <RadioChoices
        name={`${id}-count`}
        label="후보 수"
        value={count}
        options={COUNTS.map((value) => ({ value, label: `${value}개` }))}
        onChange={setCount}
      />
      <RadioChoices
        name={`${id}-way`}
        label="목표 각도를 뽑는 방법"
        value={way}
        options={[
          { value: "knots", label: "네 점을 곡선으로 잇기" },
          { value: "every step", label: "칸마다 따로 뽑기" },
        ]}
        onChange={setWay}
      />
      <Verdict tone={result ? (inTime ? "stick" : "slip") : "neutral"}>
        <span role="status">
          {result
            ? inTime
              ? `이 기기는 ${PERIOD_MS} ms 안에 계산을 마칩니다.`
              : `이 기기에서는 ${PERIOD_MS} ms를 넘깁니다.`
            : "후보를 계산하고 시간을 재고 있습니다."}
        </span>
      </Verdict>
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-label={
          result
            ? `옆에서 본 사족보행 로봇. 같은 자세에서 출발한 후보 ${count}개의 0.4초 뒤 모습입니다. 앞으로 간 거리가 가장 긴 후보는 ${cm(furthest)}입니다.`
            : "옆에서 본 사족보행 로봇. 계산하고 있습니다."
        }
      >
        <line className="floor" x1="10" y1="176" x2="350" y2="176" />
        <path className="ruler" d="M264 188v5h43v-5" />
        <text x="314" y="196">
          10 cm
        </text>
        {result?.poses.slice(0, DRAWN).map((pose, i) => (
          <Robot key={i} pose={pose} className="candidate" />
        ))}
        {result && <Robot pose={result.standing} className="start" />}
        {result && <Robot pose={result.poses[shown]!} className="best" />}
      </svg>
      <Legend
        items={[
          { tone: "weight", label: "출발 자세", shape: "line" },
          { tone: "muted", label: "0.4초 뒤의 후보", shape: "line" },
          {
            tone: "tangent",
            label:
              picked === null ? "가장 앞으로 간 후보" : `${shown + 1}번 후보`,
            shape: "line",
          },
        ]}
      />
      <Values
        items={[
          ["가장 앞으로 간 거리", result ? cm(furthest) : "계산 중"],
          [
            `후보 ${count}개를 계산한 시간`,
            result
              ? `${fmt(result.milliseconds, result.milliseconds < 10 ? 1 : 0)} ms`
              : "재는 중",
          ],
          [
            "후보 하나의 시간",
            result
              ? `${fmt(result.milliseconds / Number(count), 2)} ms`
              : "재는 중",
          ],
          [
            "물리 계산",
            `${Number(count) * STEPS}번 (${count} × ${STEPS}칸, 한 칸 ${1000 * STEP} ms)`,
          ],
        ]}
      />
      <button
        type="button"
        disabled={!result}
        onClick={() => setSeed(seed + 1)}
      >
        다른 후보 뽑기
      </button>
      {result && (
        <LessonData
          title="어느 후보가 가장 앞으로 갔을까요?"
          description="0.4초 뒤의 몸통을 출발 자세와 비교합니다. 행을 선택하면 그 후보를 주황색으로 보여 줍니다. 음수는 뒤로 간 거리입니다."
          columns={columns}
          rows={rows}
          chart="points"
          highlight="max"
          step={shown}
          onSeek={setPicked}
        />
      )}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0 auto;
        }
        text {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .floor {
          stroke: var(--fr-muted);
          stroke-width: 2px;
        }
        .ruler {
          fill: none;
          stroke: var(--fr-muted);
        }
        svg :global(polyline),
        svg :global(.trunk) {
          fill: none;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        svg :global(.candidate) {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          opacity: 0.28;
        }
        svg :global(.start) {
          stroke: var(--fr-weight);
          stroke-width: 4px;
        }
        svg :global(.best) {
          stroke: var(--fr-tangent);
          stroke-width: 4px;
        }
        svg :global(.start .trunk),
        svg :global(.best .trunk) {
          stroke-width: 12px;
        }
        svg :global(.candidate .trunk) {
          stroke-width: 4px;
        }
        button {
          min-height: 2.75rem;
          margin-top: 0.6rem;
          padding: 0 0.8rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.55;
          cursor: default;
        }
      `}</style>
    </FrictionFigure>
  )
}
