"use client"

/**
 * Near the edge of its reach the arm needs a large turn of the elbow for a small move of the
 * hand. The learner moves the cup outward millimetre by millimetre and reads the turn of the
 * elbow, on the arm and on the curve of the elbow angle against the distance.
 */

import { useId, useState } from "react"
import {
  ARM,
  elbowTurn,
  forward,
  postureToward,
  reach,
} from "@workspace/kinematics/arm-triangles"
import {
  Choices,
  FrictionFigure,
  Legend,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { DEG, degrees, frame, signed } from "./reach-triangle-geometry"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

const { l1, l2 } = ARM
const EDGE = l1 + l2
const MIN = 0.3
const MAX = 0.56
const STEP = 0.001
const PRESETS = ["0.400", "0.540", "0.549", "0.550", "0.551"] as const
const round = (d: number) => Math.round(d * 1000) / 1000

const at = frame(540, [22, 132])
const SHOULDER = at([0, 0])

/** The chart: distance to the right, elbow angle upward. */
const PLOT = { left: 44, right: 328, top: 26, bottom: 150, most: 120 }
const px = (d: number) =>
  PLOT.left + ((d - MIN) / (MAX - MIN)) * (PLOT.right - PLOT.left)
const py = (angle: number) =>
  PLOT.bottom - (angle / DEG / PLOT.most) * (PLOT.bottom - PLOT.top)
const CURVE = Array.from({ length: 251 }, (_, i) => MIN + i * STEP).map(
  (d): [number, number] => [px(d), py(reach(l1, l2, d).theta2)]
)

function Arm({ d }: { d: number }) {
  // The elbow is drawn above the line to the cup.
  const now = forward(l1, l2, postureToward(l1, l2, d, 0, "lefty"))
  const next = forward(l1, l2, postureToward(l1, l2, d + STEP, 0, "lefty"))
  const inside = reach(l1, l2, d).state === "inside"
  const [E, H, C] = [at(now.elbow), at(now.hand), at([d, 0])]
  const edge = at([EDGE, 0])
  return (
    <svg
      viewBox="0 0 340 150"
      role="img"
      aria-label={`옆으로 뻗은 로봇 팔. 컵은 어깨에서 ${fmt(d, 3)} m에 있고 팔꿈치를 굽힌 각은 ${fmt(reach(l1, l2, d).theta2 / DEG, 2)}°입니다.`}
    >
      <line className="floor" {...svgLine(SHOULDER, [edge[0] + 12, edge[1]])} />
      <line
        className="edge"
        {...svgLine([edge[0], edge[1] - 28], [edge[0], edge[1] + 8])}
      />
      <text className="note" x={svgNum(edge[0])} y="98" textAnchor="end">
        닿는 끝 {fmt(EDGE)} m
      </text>
      {inside && (
        <polyline
          className="ghost"
          points={svgPoints([SHOULDER, at(next.elbow), at(next.hand)])}
        />
      )}
      <line className="link" {...svgLine(SHOULDER, E)} />
      <line className="link fore" {...svgLine(E, H)} />
      <circle className="joint" {...svgCircle(SHOULDER, 6)} />
      <circle className="joint" {...svgCircle(E, 5)} />
      <circle className="cup" {...svgCircle(C, 6)} />
      {!inside && <circle className="hand" {...svgCircle(H, 3.5)} />}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0 auto;
        }
        .note {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        .floor {
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .edge {
          stroke: var(--fr-slip);
          stroke-width: 1.5px;
          stroke-dasharray: 3 3;
        }
        .ghost {
          fill: none;
          stroke: var(--fr-tangent);
          stroke-width: 2px;
          stroke-linejoin: round;
        }
        .link {
          stroke: var(--fr-weight);
          stroke-width: 8px;
          stroke-linecap: round;
        }
        .fore {
          stroke: var(--fr-accent);
          stroke-width: 5px;
        }
        .joint {
          fill: var(--fr-gap);
          stroke: currentColor;
          stroke-width: 2px;
        }
        .cup {
          fill: var(--fr-circumscribed);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .hand {
          fill: var(--fr-slip);
          stroke: var(--fr-gap);
          stroke-width: 1px;
        }
      `}</style>
    </svg>
  )
}

function Curve({ d }: { d: number }) {
  const { theta2, state } = reach(l1, l2, d)
  const x = px(Math.min(d, MAX))
  return (
    <svg
      viewBox="0 0 340 184"
      role="img"
      aria-label={`컵까지의 거리에 따른 팔꿈치 각의 그래프. ${fmt(d, 3)} m에서 ${fmt(theta2 / DEG, 2)}°이고, 닿는 끝 ${fmt(EDGE)} m에 가까울수록 곡선이 가파르게 떨어집니다.`}
    >
      {[0, 30, 60, 90, 120].map((angle) => (
        <g key={angle}>
          <line
            className="grid"
            {...svgLine(
              [PLOT.left, py(angle * DEG)],
              [PLOT.right, py(angle * DEG)]
            )}
          />
          <text
            x={PLOT.left - 6}
            y={svgNum(py(angle * DEG) + 4)}
            textAnchor="end"
          >
            {angle}°
          </text>
        </g>
      ))}
      {[0.3, 0.4, 0.5].map((mark) => (
        <text key={mark} x={svgNum(px(mark))} y="168" textAnchor="middle">
          {fmt(mark)}
        </text>
      ))}
      <text x={svgNum(px(EDGE))} y="168" textAnchor="middle" className="end">
        {fmt(EDGE)} m
      </text>
      <line
        className="edge"
        {...svgLine([px(EDGE), PLOT.top], [px(EDGE), PLOT.bottom])}
      />
      <polyline className="curve" points={svgPoints(CURVE)} />
      <line className="here" {...svgLine([x, PLOT.top], [x, PLOT.bottom])} />
      {state === "inside" && (
        <circle className="point" {...svgCircle([x, py(theta2)], 5)} />
      )}
      <text className="title" x="6" y="12">
        팔꿈치를 굽힌 각 θ₂
      </text>
      <text x={PLOT.right} y="182" textAnchor="end">
        컵까지의 거리 d
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0.25rem auto 0;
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
        .end {
          fill: var(--fr-slip);
        }
        .grid {
          stroke: var(--fr-border);
          stroke-width: 1px;
        }
        .edge {
          stroke: var(--fr-slip);
          stroke-width: 1.5px;
          stroke-dasharray: 3 3;
        }
        .curve {
          fill: none;
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
          stroke-linejoin: round;
        }
        .here {
          stroke: var(--fr-circumscribed);
          stroke-width: 1px;
        }
        .point {
          fill: var(--fr-circumscribed);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
      `}</style>
    </svg>
  )
}

export function EdgeOfReach() {
  const id = useId()
  const [d, setD] = useState(0.4)
  const triangle = reach(l1, l2, d)
  const inside = triangle.state === "inside"
  const turn = elbowTurn(l1, l2, d, STEP)
  const move = (to: number) => setD(round(Math.max(MIN, Math.min(MAX, to))))
  return (
    <FrictionFigure label="팔이 닿는 끝에서 팔꿈치가 도는 각">
      <Arm d={d} />
      <Legend
        items={[
          { tone: "circumscribed", label: "컵" },
          { tone: "tangent", label: "컵이 1 mm 더 멀 때의 팔", shape: "line" },
          { tone: "slip", label: "닿는 끝", shape: "dash" },
        ]}
      />
      <Curve d={d} />
      <RangeField
        id={`${id}-distance`}
        label="컵까지의 거리"
        value={d}
        min={MIN}
        max={MAX}
        step={STEP}
        display={`${fmt(d, 3)} m`}
        onChange={move}
      />
      <div className="steps" role="group" aria-label="1 mm씩 옮기기">
        <button
          type="button"
          disabled={d <= MIN}
          onClick={() => move(d - STEP)}
        >
          1 mm 안쪽으로
        </button>
        <button
          type="button"
          disabled={d >= MAX}
          onClick={() => move(d + STEP)}
        >
          1 mm 바깥쪽으로
        </button>
      </div>
      <Choices
        label="거리"
        value={PRESETS.find((value) => Number(value) === d) ?? null}
        options={PRESETS.map((value) => ({ value, label: `${value} m` }))}
        onChange={(value) => move(Number(value))}
      />
      <Verdict tone={inside ? "neutral" : "slip"}>
        {!inside
          ? `cos θ₂가 ${signed(-triangle.cosBeta, 4)}입니다. 코사인이 1보다 큰 각은 없어서 arccos이 답을 내지 못합니다.`
          : turn === null
            ? "팔이 다 펴졌습니다. 컵이 조금이라도 더 멀어지면 닿지 않습니다."
            : `컵이 1 mm 멀어지면 팔꿈치가 ${degrees(turn, 2)} 펴집니다.`}
      </Verdict>
      <Values
        items={[
          [
            "팔꿈치를 굽힌 각 θ₂",
            inside ? degrees(triangle.theta2, 2) : "없음",
          ],
          [
            "다음 1 mm에 팔꿈치가 도는 각",
            turn === null ? "없음" : degrees(turn, 2),
          ],
          ["arccos에 넣는 값 cos θ₂", signed(-triangle.cosBeta, 4)],
        ]}
      />
      <style jsx>{`
        .steps {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
          margin: 0.4rem 0;
        }
        button {
          min-height: 2.75rem;
          padding: 0 0.6rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.45;
          cursor: default;
        }
      `}</style>
    </FrictionFigure>
  )
}
