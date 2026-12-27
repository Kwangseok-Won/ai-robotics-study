"use client"

import { useMemo, useState } from "react"
import { enuToEcef } from "@workspace/kinematics/robot-digital-twin"
import { formatValue } from "./sample-data"
import { arms } from "./spatial-arms"
import { control } from "./spatial-control"
import { lagrangian } from "./spatial-lagrangian"
import { hamiltonian } from "./spatial-hamiltonian"
import { routes } from "./spatial-routes"
import { flow } from "./spatial-flow"
import { chomp } from "./spatial-chomp"
import { names } from "./spatial-names"
import { fisheye } from "./spatial-fisheye"
import { reward } from "./spatial-reward"
import { rollout } from "./spatial-rollout"
import { manipulation } from "./spatial-manipulation"
import { truckExperiment, elbowExperiment } from "./spatial-dynamics"
import { rotatingFramesExperiment } from "./spatial-rotating-frames"
import { adjointExperiment } from "./spatial-adjoint"
import { dhExperiment } from "./spatial-dh"
import { handEyeExperiment } from "./spatial-hand-eye"
import { projectiveExperiment } from "./spatial-projective"
import { tfExperiment } from "./spatial-tf"
import { frameExperiment } from "./spatial-frame-actions"
import { px100Experiment } from "./spatial-px100"
import { triangles } from "./spatial-triangles"
import { linearExperiment } from "./spatial-linear-basics"
import { odeSystemsExperiment } from "./spatial-ode-systems"
import { differentialEquationsExperiment } from "./spatial-differential-equations"
import { calculusExperiment } from "./spatial-calculus-basics"
import { probabilityExperiment } from "./spatial-probability-basics"
import { controlExperiment } from "./spatial-control-basics"
import { pointExperiment } from "./spatial-math-basics"
import { brakingExperiment } from "./spatial-physics-basics"
import { liftExperiment } from "./spatial-machine-basics"
import { distanceExperiment } from "./spatial-ml-basics"
import { fieldOrbit } from "./spatial-fields"
import { elbowBranches } from "./spatial-jacobian"
import { probeDirection } from "./spatial-directional"
import { policyRoute } from "./spatial-policy-gradient"
import { orbStereo } from "./spatial-orb-slam"
import { triangulation } from "./spatial-triangulation"
import { rotations } from "./spatial-rotations"
import { harmonic } from "./spatial-harmonic"
import { tilt } from "./spatial-tilt"
import { globe } from "./spatial-globe"
import { modes } from "./spatial-modes"
import { pulse } from "./spatial-pulse"
import { sensing } from "./spatial-sensing"
import type { Diagram, Experiment, Point, Tone } from "./spatial-types"
import { svgCircle, svgNum, svgPoints } from "./svg-number"
import { EarthPosition, TwinPanel, type Mount } from "./twin-panel"
import styles from "./robot-digital-twin.module.css"

export const experiments = {
  "linear-algebra": linearExperiment,
  "linear-basics": linearExperiment,
  "ode-systems": odeSystemsExperiment,
  "first-order-ode": differentialEquationsExperiment,
  "boundary-values": pulse,
  "differential-equations": differentialEquationsExperiment,
  "calculus-basics": calculusExperiment,
  "probability-basics": probabilityExperiment,
  "control-basics": controlExperiment,
  "math-basics": pointExperiment,
  "physics-basics": brakingExperiment,
  "machine-basics": liftExperiment,
  "ml-basics": distanceExperiment,
  ...arms,
  ...control,
  ...sensing,
  "lagrangian-mechanics": lagrangian,
  "hamiltonian-mechanics": hamiltonian,
  "eulerian-path": routes,
  "flow-descriptions": flow,
  chomp,
  "mppi-rollout": rollout,
  "ros2-names": names,
  manipulation,
  "engineering-dynamics": truckExperiment,
  "newton-euler": elbowExperiment,
  "rotating-frames": rotatingFramesExperiment,
  adjoint: adjointExperiment,
  "denavit-hartenberg": dhExperiment,
  "hand-eye-calibration": handEyeExperiment,
  "projective-transforms": projectiveExperiment,
  "tf-frames": tfExperiment,
  "homogeneous-transforms": frameExperiment,
  "modern-robotics-course": px100Experiment,
  trigonometry: triangles,
  "arm-triangles": triangles,
  triangulation,
  "gaussian-vision": fieldOrbit(1),
  "vector-fields": fieldOrbit(0),
  "jacobian-lab": elbowBranches,
  "directional-derivative": probeDirection,
  "policy-gradient": policyRoute,
  "orb-slam": orbStereo,
  "small-rotations": rotations,
  "harmonic-potential": harmonic,
  "sensor-angles": tilt,
  "great-circle": globe,
  vibration: modes,
  "heat-and-waves": pulse,
  "fisheye-lens": fisheye,
  "reward-design": reward,
}
export type SpatialLesson = keyof typeof experiments

const mountLesson: Mount<Diagram> = (renderer, host, diagram, assets) =>
  renderer.createLessonView(host, diagram, assets)

const colors: Record<Tone, string> = {
  teal: "var(--study-cyan)",
  blue: "var(--study-blue)",
  red: "var(--study-red)",
  slate: "var(--study-muted)",
  violet: "var(--study-violet)",
  amber: "var(--study-orange)",
}

function Plan({
  diagram,
  description,
}: {
  diagram: Diagram
  description: string
}) {
  const { center, radius, focus, dots, strokes } = diagram
  // Orthographic, north up. A square is radius/4 in both horizontal axes.
  function project([x, y]: Point) {
    return [
      160 + (120 * (x - center[0])) / radius,
      144 - (120 * (y - center[1])) / radius,
    ] as const
  }
  const [x, y] = project(focus)
  return (
    <svg viewBox="0 0 320 288" role="img" aria-label={description}>
      <g stroke="var(--study-grid)" strokeWidth="0.9">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M${10 + 30 * i} 0v288 M0 ${i * 30 - 6}h320`} />
        ))}
      </g>
      <g
        fill="var(--study-ink)"
        fontWeight="600"
        fontSize="12"
        textAnchor="middle"
      >
        <path d="M21 13l-5 15 5-3 5 3z M49 40l-12-5v10z" />
        <text x="21" y="44">
          N
        </text>
        <text x="58" y="44">
          E
        </text>
        <path
          d="M12 261v5h60v-5"
          fill="none"
          stroke="var(--study-ink)"
          strokeWidth="2"
        />
        <text x="42" y="282">
          {svgNum(radius / 2)} m
        </text>
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {strokes.map(({ points, tone, kind }, i) => {
          const path = points.map(project)
          const end = path.at(-1)
          const prior = path.at(-2)
          const angle =
            end && prior ? Math.atan2(end[1] - prior[1], end[0] - prior[0]) : 0
          return (
            <g key={i}>
              <polyline
                points={svgPoints(path)}
                stroke={colors[tone]}
                strokeWidth={kind === "link" ? 6 : 2.25}
              />
              {kind === "arrow" &&
                end &&
                prior &&
                Math.hypot(end[0] - prior[0], end[1] - prior[1]) > 6 && (
                  <path
                    d="M0 0l-10 -5v10z"
                    fill={colors[tone]}
                    transform={`translate(${svgNum(end[0])} ${svgNum(end[1])}) rotate(${svgNum((angle * 180) / Math.PI)})`}
                  />
                )}
            </g>
          )
        })}
      </g>
      {dots.map(({ at, tone, kind }, i) => (
        <circle
          key={i}
          {...svgCircle(project(at), kind === "joint" ? 6 : 4.5)}
          fill={colors[tone]}
          stroke="var(--study-bg)"
          strokeWidth="1.5"
        />
      ))}
      <g transform={`translate(${svgNum(x)} ${svgNum(y)})`}>
        <circle
          r="9"
          stroke="var(--study-bg)"
          fill={colors.amber}
          strokeWidth="3"
        />
        <circle
          r="7.5"
          stroke="var(--study-orange)"
          fill="none"
          strokeWidth="2"
        />
      </g>
    </svg>
  )
}

export function SpatialLab({
  lesson,
  baseUrl = "/",
}: {
  lesson: SpatialLesson
  baseUrl?: string
}) {
  // Navigating between two lessons must also reset the slider and camera.
  return (
    <Lesson key={lesson} experiment={experiments[lesson]} baseUrl={baseUrl} />
  )
}

function Lesson({
  experiment,
  baseUrl,
}: {
  experiment: Experiment
  baseUrl: string
}) {
  const { title, target, control, unit, min, max, step, initial, presets } =
    experiment
  const [value, setValue] = useState(initial)
  const frame = useMemo(() => experiment.at(value), [experiment, value])
  const earth = frame.earth && enuToEcef(...frame.focus)
  const label = (v: number) =>
    v + (!unit || /^[°%회]$/.test(unit) ? "" : " ") + unit
  return (
    <TwinPanel
      label={title}
      baseUrl={baseUrl}
      frame={frame}
      mount={mountLesson}
      kind="spatial"
      plan={
        <Plan
          diagram={frame}
          description={`${title}. 위에서 본 모습. ${frame.result}`}
        />
      }
      planNote="북쪽(N)이 위, 동쪽(E)이 오른쪽입니다. 높이는 3D에서 확인하세요."
      globeNote={
        frame.earth &&
        "같은 경로를 실제 지구 위에 그렸습니다. 드래그로 지구를 돌리고, 값을 바꾸면 선이 어디로 가는지 보세요."
      }
    >
      <label className={styles.controls}>
        <span>{control}</span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={control}
          aria-valuetext={label(value)}
          onChange={(e) => setValue(e.target.valueAsNumber)}
        />
        <b>{label(value)}</b>
      </label>
      <div
        className={styles.presets}
        role="group"
        aria-label={control + " 선택"}
      >
        {presets.map((v) => (
          <button
            key={v}
            type="button"
            data-value={v}
            aria-pressed={v === value}
            onClick={() => setValue(v)}
          >
            {label(v)}
          </button>
        ))}
      </div>
      <div className={styles.reading} data-result="" aria-live="polite">
        {frame.result}
      </div>
      <strong className={styles.target}>
        <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18">
          <circle
            cx="10"
            cy="10"
            r="8"
            fill={colors.amber}
            stroke="var(--study-orange)"
            strokeWidth="2"
          />
        </svg>
        {target}
      </strong>
      <div className={styles.values} data-enu="">
        {frame.focus.map((v, i) => (
          <span key={i}>
            {["동쪽 E", "북쪽 N", "위쪽 U"][i]}
            <b>{formatValue(v, 4)} m</b>
          </span>
        ))}
      </div>
      {earth && (
        <>
          <EarthPosition xyz={[earth.x, earth.y, earth.z]} digits={4} />
          <div className={styles.note}>
            작업장 모형 위의 같은 점을 동쪽, 북쪽, 위쪽(ENU)과 지구 중심
            좌표(ECEF)로 표시합니다. CesiumJS의 <b>지구 전체</b>에서는 같은
            경로가 실제 지구 위에 나타납니다.
          </div>
        </>
      )}
    </TwinPanel>
  )
}
