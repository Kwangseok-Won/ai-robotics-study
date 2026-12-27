"use client"

import { useId, useState } from "react"
import {
  jointCost,
  jointSolution,
  jointIterations,
  qpLimits,
  type MovePair,
} from "@workspace/kinematics/osqp"
import { LessonData } from "./lesson-data"
import { OsqpSurface } from "./osqp-surface"
import { svgPoints, svgCircle, svgNum } from "./svg-number"
import panel from "./robot-digital-twin.module.css"
import styles from "./osqp-lab.module.css"

const xPos = (a: number) => 304 + 88 * a
const yPos = (b: number) => 24 - 88 * b
const point = ([a, b]: MovePair): MovePair => [xPos(a), yPos(b)]
const ticks = [-3, -2.5, -2, -1.5, -1, -0.5, 0]
const fmt = (v: number) => String(Number(v.toFixed(4)))
const pair = (values: number[]) => "(" + values.map(fmt).join(", ") + ")"
const residual = (r: number) => (r === 0 ? "0" : r.toExponential(2))

// J-32 = 5(da + 0.4 db)^2 + 3.2 db^2, measured from (-2, -1).
function contour(cost: number) {
  const r = Math.sqrt(cost - 32)
  return svgPoints(
    Array.from({ length: 129 }, (_, i) => {
      const theta = (Math.PI * i) / 64
      const db = (r * Math.sin(theta)) / Math.sqrt(3.2)
      return point([
        -2 + (r * Math.cos(theta)) / Math.sqrt(5) - 0.4 * db,
        -1 + db,
      ])
    })
  )
}

type Frames = ReturnType<typeof jointIterations>
function Plan({
  trace,
  step,
  hard,
  limit,
  solution,
}: {
  trace: Frames
  step: number
  hard: boolean
  limit: number
  solution: MovePair | null
}) {
  const clip = useId()
  const current = trace[step]!
  const px = xPos(current.z[0]!),
    py = yPos(current.z[1]!)
  const side = 88 * limit
  return (
    <svg
      className={styles.plot}
      viewBox="0 0 344 330"
      role="img"
      aria-label={`첫 입력 a와 둘째 입력 b의 비용 등고선. ${step}회 후보 ${pair(current.x)}, ${solution ? "최적점 " + pair(solution) : "해 없음"}`}
    >
      <defs>
        <clipPath id={clip}>
          <rect x="40" y="24" width="264" height="264" />
        </clipPath>
      </defs>
      <rect width="344" height="330" rx="12" fill="var(--study-panel)" />
      <rect x="40" y="24" width="264" height="264" fill="var(--study-bg)" />
      <rect
        x={304 - side}
        y="24"
        width={side}
        height={side}
        fill={hard ? "var(--study-blue-soft)" : "var(--study-green-soft)"}
      />
      <g fontSize="12.5" fill="var(--study-ink)" textAnchor="middle">
        {ticks.map((t) => (
          <g key={t}>
            <path
              stroke="var(--study-blue-soft)"
              d={`M${xPos(t)} 24v264M40 ${yPos(t)}h264`}
            />
            <text x={xPos(t)} y="306">
              {t}
            </text>
            <text x="32" y={yPos(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        <text x="172" y="323">
          첫 입력 a (°)
        </text>
        <text x="40" y="16" textAnchor="start">
          둘째 입력 b (°)
        </text>
      </g>
      <g clipPath={`url(#${clip})`} fill="none">
        {[33, 36, 42, 54].map((level) => (
          <polyline
            key={level}
            points={contour(level)}
            stroke="var(--study-line)"
            strokeWidth="1.25"
          />
        ))}
      </g>
      <path
        d={`M${304 - side} 24v${side}h${side}`}
        fill="none"
        stroke={hard ? "var(--study-muted)" : "var(--study-green)"}
        strokeWidth="2"
      />
      {hard && (
        <line
          x1="40"
          y1="112"
          x2="216"
          y2="288"
          stroke="var(--study-red)"
          strokeDasharray="5 4"
          strokeWidth="2"
        />
      )}
      {hard && solution && (
        <line
          x1={304 - side}
          y1={yPos(limit - 4)}
          x2={xPos(limit - 4)}
          y2={24 + side}
          stroke="var(--study-cyan)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
      <polyline
        points={svgPoints(trace.slice(0, step + 1).map((row) => point(row.x)))}
        fill="none"
        stroke="var(--study-orange)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <rect
        x={svgNum(px - 7)}
        y={svgNum(py - 7)}
        width="14"
        height="14"
        fill="var(--study-cyan)"
        stroke="var(--study-bg)"
        strokeWidth="1.5"
      />
      <circle
        {...svgCircle(point(current.x), 4)}
        fill="var(--study-orange)"
        stroke="var(--study-orange)"
        strokeWidth="1.5"
      />
      {solution && (
        <circle
          {...svgCircle(point(solution), 11)}
          fill="none"
          stroke="var(--study-violet)"
          strokeWidth="3"
        />
      )}
    </svg>
  )
}

export function OsqpLab({ baseUrl = "/" }: { baseUrl?: string }) {
  const [limit, setLimit] = useState<number>(1.5)
  const [hard, setHard] = useState(false)
  const [step, setStep] = useState(2)
  const [surface, setSurface] = useState(false)
  const trace = jointIterations(limit, hard)
  const row = trace[step]!
  const solution = jointSolution(limit, hard)
  const last = trace.length - 1
  return (
    <div data-osqp="" className={styles.container}>
      <section
        className={`${panel.root} not-prose`}
        aria-label="두 입력으로 푸는 OSQP"
      >
        <div className={styles.settings}>
          <strong>한 구간의 이동 한도 U</strong>
          <div className={panel.times} role="group" aria-label="이동 한도">
            {qpLimits.map((u) => (
              <button
                type="button"
                key={u}
                aria-pressed={limit === u}
                onClick={() => setLimit(u)}
              >
                {u}°
              </button>
            ))}
          </div>
          <div className={styles.switch} role="group" aria-label="끝 조건">
            <button
              type="button"
              aria-pressed={!hard}
              onClick={() => setHard(false)}
            >
              끝 오차에 비용
            </button>
            <button
              type="button"
              aria-pressed={hard}
              onClick={() => setHard(true)}
            >
              끝 오차 0° 필수
            </button>
          </div>
          <div data-answer="" role="status" className={styles.answer}>
            {solution ? (
              <>
                <strong>최적 입력 {pair(solution)}°</strong>
                <div>
                  비용 {fmt(jointCost(...solution))} · 끝 오차{" "}
                  {fmt(4 + solution[0] + solution[1])}°
                </div>
              </>
            ) : (
              <>
                <strong>해 없음 · 두 번에 최대 {2 * limit}°</strong>
                <div>
                  4°를 되돌리려면 한 번에 2° 이상 움직일 수 있어야 합니다.
                </div>
              </>
            )}
          </div>
        </div>
        <div className={styles.columns}>
          <div>
            <div className={styles.switch} role="group" aria-label="비용 보기">
              <button
                type="button"
                aria-pressed={!surface}
                onClick={() => setSurface(false)}
              >
                평면도
              </button>
              <button
                type="button"
                aria-pressed={surface}
                onClick={() => setSurface(true)}
              >
                3D 비용 곡면
              </button>
            </div>
            {surface ? (
              <OsqpSurface
                {...{ hard, limit, solution, baseUrl }}
                current={row.x}
                projected={step === 0 ? null : [row.z[0]!, row.z[1]!]}
              />
            ) : (
              <>
                <Plan {...{ trace, step, hard, limit, solution }} />
                <div className={styles.key}>
                  <span>반복 후보</span>
                  <span>투영한 두 값</span>
                  {solution && <span>최적점</span>}
                </div>
                <div className={styles.explain}>
                  {hard
                    ? "회색 사각형은 이동 한도입니다. 붉은 점선 위에서만 끝 오차가 0°입니다."
                    : "연두색 안과 경계에서 입력을 고릅니다. 등고선은 안쪽부터 비용 33, 36, 42, 54입니다."}{" "}
                  두 축 모두 0° 이하만 표시합니다.
                </div>
              </>
            )}
          </div>
          <div className={styles.steps}>
            <label className={panel.controls}>
              반복
              <input
                data-iteration={step}
                type="range"
                aria-label="반복 횟수"
                min={0}
                max={last}
                value={step}
                onChange={(e) => setStep(e.currentTarget.valueAsNumber)}
              />
              <b>{step}회</b>
            </label>
            <div className={panel.presets}>
              <button type="button" onClick={() => setStep(0)}>
                처음
              </button>
              <button
                type="button"
                disabled={step === last}
                onClick={() => setStep(step + 1)}
              >
                한 단계
              </button>
              <button type="button" onClick={() => setStep(last)}>
                40회
              </button>
            </div>
            <div className={styles.readout} role="status" aria-atomic="true">
              <div>
                <span>후보 x</span>
                <b>{pair(row.x)}</b>
              </div>
              <div>
                <span>투영 z</span>
                <b>
                  {step === 0 ? "초기값 " : ""}
                  {pair(row.z)}
                </b>
              </div>
              <div>
                <span>원시 잔차</span>
                <b>{residual(row.primal)}</b>
              </div>
              <div>
                <span>쌍대 잔차</span>
                <b>{residual(row.dual)}</b>
              </div>
            </div>
            <div className={styles.explain}>
              {!solution
                ? "두 제약이 서로 충돌합니다. 반복 중의 값을 명령으로 쓰면 안 됩니다."
                : step === 0
                  ? "세 벡터를 모두 0으로 놓았습니다. 한 단계씩 계산해 보세요."
                  : hard
                    ? "투영의 세 번째 값은 두 입력의 합이 맞춰야 할 값입니다. 앞의 두 값이 아직 이 합을 만족하지 않을 수 있습니다."
                    : "후보가 한도를 벗어나도 투영한 값은 한도 안에 있습니다. 두 잔차가 함께 작아지는지 확인하세요."}
            </div>
          </div>
        </div>
      </section>
      <LessonData
        title="반복 횟수와 잔차"
        description="가로축은 반복 횟수, 세로축은 원시 잔차입니다. 표의 잔차는 소수점 아래 여섯 자리까지 반올림합니다. 행을 선택하면 위에서 작은 잔차도 지수로 볼 수 있습니다."
        columns={[
          { label: "반복", digits: 0 },
          { label: "원시 잔차", digits: 6 },
          { label: "쌍대 잔차", digits: 6 },
          { label: "첫 입력 후보", unit: "°", digits: 4 },
          { label: "둘째 입력 후보", unit: "°", digits: 4 },
        ]}
        rows={trace.map((t) => [t.step, t.primal, t.dual, ...t.x])}
        step={step}
        onSeek={setStep}
      />
    </div>
  )
}
