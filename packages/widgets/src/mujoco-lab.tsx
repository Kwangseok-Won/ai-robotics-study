"use client"

import { bodyPoe } from "@workspace/kinematics/body-poe"

import { lazy, useCallback, useEffect, useMemo, useState } from "react"
import {
  planar3rJointPoints,
  radToDeg,
  type JointAngles,
} from "@workspace/kinematics/planar3r"
import {
  createArm,
  example,
  gapMillimetres,
  goalPoint,
  lastStep,
  lengths,
  modelXml,
  radians,
  sampleStride,
  stepSeconds,
  type Arm,
  type ArmFrame,
  type Point,
} from "./mujoco-model"
import { loadMujoco } from "./mujoco-loader.mjs"
import { LessonData } from "./lesson-data"
import { ModelToggle } from "./model-toggle"
import { svgCircle, svgPoints } from "./svg-number"

const Scene = lazy(() => import("./mujoco-arm-scene"))
const armColumns = [
  { label: "시간", unit: "초", digits: 2 },
  { label: "남은 거리", unit: "mm", digits: 4 },
  { label: "x", unit: "m", digits: 4 },
  { label: "y", unit: "m", digits: 4 },
  { label: "θ1", unit: "°", digits: 2 },
  { label: "θ2", unit: "°", digits: 2 },
  { label: "θ3", unit: "°", digits: 2 },
]
const zero: JointAngles = [0, 0, 0]
const preview: ArmFrame = {
  step: 0,
  time: 0,
  angles: zero,
  tip: goalPoint(zero),
  trail: [],
}

function xy([x, y]: Point): Point {
  return [180 + 70 * x, 180 - 70 * y]
}
function fixed(x: number) {
  return (Math.abs(x) < 0.00005 ? 0 : x).toFixed(4)
}
function pair(p: Point) {
  return "(" + fixed(p[0]) + ", " + fixed(p[1]) + ") m"
}

function ArmView({ frame, target }: { frame: ArmFrame; target: JointAngles }) {
  const points = planar3rJointPoints(lengths, frame.angles).map(xy)
  points[3] = xy(frame.tip)
  const goal = planar3rJointPoints(lengths, target).map(xy)
  return (
    <svg
      role="img"
      aria-label={`평면 3R 로봇 팔. 현재 ${pair(frame.tip)}, 목표 ${pair(goalPoint(target))}`}
      viewBox="0 0 360 360"
    >
      <rect width="360" height="360" rx="12" fill="var(--study-bg)" />
      {Array.from({ length: 9 }, (_, i) => 40 + i * 35).map((c) => (
        <g
          key={c}
          stroke={c === 180 ? "var(--study-line)" : "var(--study-grid)"}
        >
          <line x1={c} x2={c} y1="16" y2="344" />
          <line y1={c} y2={c} x1="16" x2="344" />
        </g>
      ))}
      <circle
        cx="180"
        cy="180"
        r="154"
        fill="none"
        stroke="var(--study-grid)"
        strokeDasharray="4 5"
      />
      <g fontSize="14" fill="var(--study-muted)">
        <text x="319" y="135">
          x (m)
        </text>
        <text x="192" y="21">
          y (m)
        </text>
        {[-2, -1, 1, 2].map((n) => (
          <g key={n}>
            <text x={180 + 70 * n} y="202" textAnchor="middle">
              {n}
            </text>
            <text x="165" y={185 - 70 * n} textAnchor="end">
              {n}
            </text>
          </g>
        ))}
      </g>
      <polyline
        fill="none"
        points={svgPoints(goal)}
        stroke="var(--study-orange)"
        strokeWidth="3"
        strokeDasharray="6 4"
      />
      <polyline
        fill="none"
        points={svgPoints(frame.trail.map(xy))}
        stroke="var(--study-green)"
        strokeWidth="3"
      />
      <polyline
        fill="none"
        points={svgPoints(points)}
        stroke="var(--study-ink)"
        strokeWidth="13"
        strokeLinejoin="round"
      />
      <polyline
        fill="none"
        points={svgPoints(points)}
        stroke="color-mix(in srgb, var(--study-blue) 40%, var(--study-bg))"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      {points.slice(0, 3).map((p, i) => (
        <circle
          key={i}
          {...svgCircle(p, i ? 7 : 10)}
          fill="var(--study-bg)"
          stroke="var(--study-ink)"
          strokeWidth="4"
        />
      ))}
      <circle
        {...svgCircle(points[3]!, 6)}
        fill="var(--study-blue)"
        stroke="var(--study-bg)"
        strokeWidth="2"
      />
      <circle
        {...svgCircle(goal[3]!, 10)}
        fill="none"
        stroke="var(--study-orange)"
        strokeWidth="3"
      />
    </svg>
  )
}

function PoseCheck({ angles }: { angles: JointAngles }) {
  const [a, b, c] = angles
  const { body, space } = bodyPoe([radToDeg(a), radToDeg(b), radToDeg(c)])
  return (
    <details>
      <summary>현재 각도로 지수 곱 검산하기</summary>
      <div>공간 기준 {pair(space)}</div>
      <div>손끝 기준 {pair(body)}</div>
      <small>
        두 식 모두 현재 각도를 반올림하기 전에 사용합니다. 결과는 월드
        좌표입니다.
      </small>
    </details>
  )
}

export function MujocoLab({ baseUrl = "/" }: { baseUrl?: string }) {
  const [degrees, setDegrees] = useState<JointAngles>(example)
  const target = useMemo(() => radians(degrees), [degrees])
  const goal = goalPoint(target)
  const [frame, setFrame] = useState<ArmFrame>(preview)
  const [playing, setPlaying] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const [engine, setEngine] = useState<{ arm: Arm; version: string } | null>(
    null
  )
  const samples = useCallback(
    () => (engine ? engine.arm.samples(target) : []),
    [engine, target]
  )
  const assets = baseUrl + "mujoco/"
  const ended = frame.step === lastStep

  useEffect(() => {
    if (!attempt) return
    let cancelled = false
    let arm: Arm | undefined
    loadMujoco(assets + "mujoco.js")
      .then((mj) => {
        if (cancelled) return
        const version = mj.mj_versionString()
        arm = createArm(mj)
        setFrame(arm.reset())
        setEngine({ arm, version })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      arm?.dispose()
    }
  }, [attempt, assets])

  useEffect(() => {
    if (!playing || !engine) return
    const { arm } = engine
    let previous = performance.now()
    let id: number
    function tick(now: number) {
      // Limit work after tab suspension. Only integrate whole fixed steps.
      const elapsed = Math.min(50, now - previous)
      const steps = Math.floor(elapsed / (stepSeconds * 1000))
      if (steps > 0) {
        previous = now - (elapsed - steps * stepSeconds * 1000)
        const next = arm.advance(steps, target)
        setFrame(next)
        if (next.step === lastStep) {
          setPlaying(false)
          return
        }
      }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing, engine, target])

  function reset(next: JointAngles) {
    setPlaying(false)
    setDegrees(next)
    setFrame(engine ? engine.arm.reset() : preview)
  }

  return (
    <section
      className="mujoco not-prose"
      aria-label="MuJoCo 평면 3R 로봇 팔 실습"
    >
      <div className="grid">
        <div>
          <ArmView frame={frame} target={target} />
          <div className="legend">
            <span>● 현재</span>
            <span>○ 목표</span>
            <span>━ 이동 경로</span>
          </div>
          {engine ? (
            <div className="playback">
              <button
                type="button"
                className="primary"
                onClick={() => {
                  if (ended) reset(degrees)
                  setPlaying(!playing)
                }}
              >
                {playing ? "일시 정지" : ended ? "다시 재생" : "재생"}
              </button>
              {[0.1, 1].map((seconds) => (
                <button
                  key={seconds}
                  type="button"
                  disabled={playing || ended}
                  onClick={() =>
                    setFrame(
                      engine.arm.advance(
                        Math.round(seconds / stepSeconds),
                        target
                      )
                    )
                  }
                >
                  {seconds}초 진행
                </button>
              ))}
              <button type="button" onClick={() => reset(degrees)}>
                처음으로
              </button>
            </div>
          ) : (
            <div className="row">
              <button
                type="button"
                className="primary"
                disabled={attempt > 0 && !failed}
                onClick={() => {
                  setFailed(false)
                  setAttempt((n) => n + 1)
                }}
              >
                {failed
                  ? "다시 불러오기"
                  : attempt
                    ? "불러오는 중…"
                    : "MuJoCo 불러오기"}
              </button>
            </div>
          )}
          <div role="status">
            {failed
              ? "MuJoCo를 불러오지 못했습니다. 브라우저의 WebAssembly 지원과 인터넷 연결을 확인하세요. 목표 자세는 계속 바꿀 수 있습니다."
              : engine
                ? "MuJoCo " +
                  engine.version +
                  " · " +
                  (playing ? "재생 중" : ended ? "5초 완료" : "정지") +
                  " · 목표 각도를 바꾸면 처음부터 시작합니다."
                : attempt
                  ? "엔진을 준비하고 있습니다."
                  : "미리보기 · 처음 실행할 때 약 6.3 MB를 받습니다."}
          </div>
        </div>
        <div>
          <div className="row">
            <strong>목표 각도</strong>
            <button type="button" onClick={() => reset(example)}>
              예제 자세
            </button>
            <button type="button" onClick={() => reset(zero)}>
              모두 0°
            </button>
          </div>
          {degrees.map((value, i) => (
            <label key={i}>
              목표 θ{i + 1} <b>{value}°</b>
              <input
                type="range"
                aria-label={"목표 θ" + (i + 1)}
                aria-valuetext={value + "°"}
                min="-150"
                max="150"
                step="5"
                value={value}
                onChange={(e) => {
                  const next: JointAngles = [...degrees]
                  next[i] = e.currentTarget.valueAsNumber
                  reset(next)
                }}
              />
            </label>
          ))}
          <div
            className="reading"
            aria-live={playing ? "off" : "polite"}
            aria-atomic="true"
          >
            <strong>
              {frame.time.toFixed(3)} s · {frame.step} 스텝
            </strong>
            <div>현재 {pair(frame.tip)}</div>
            <div>목표 {pair(goal)}</div>
            <div>남은 거리 {gapMillimetres(frame.tip, goal).toFixed(4)} mm</div>
            <div>
              현재 각도{" "}
              {frame.angles
                .map(
                  (x) =>
                    (Math.abs(radToDeg(x)) < 0.005 ? 0 : radToDeg(x)).toFixed(
                      2
                    ) + "°"
                )
                .join(", ")}
            </div>
          </div>
        </div>
      </div>
      <ModelToggle>
        <Scene angles={frame.angles} target={target} />
      </ModelToggle>
      {engine && (
        <LessonData
          title="End-effector가 목표점에 가까워지다가 다시 멀어지나요?"
          description="목표 각도를 고정한 채 0.05초마다 목표점까지의 거리를 구합니다. 재생 위치와 가장 가까운 시각의 샘플을 표시합니다."
          columns={armColumns}
          rows={samples}
          step={Math.round(frame.step / sampleStride)}
          onSeek={(i) => {
            setPlaying(false)
            setFrame(engine.arm.seekSample(i, target))
          }}
          highlight="min"
        />
      )}
      <PoseCheck angles={frame.angles} />
      <details>
        <summary>실습에 쓰인 MJCF 모델 보기</summary>
        <pre>
          <code>{modelXml}</code>
        </pre>
      </details>
      <a href={assets + "mujoco-notices.txt"} target="_blank" rel="noreferrer">
        MuJoCo 및 포함된 라이브러리의 라이선스
      </a>
      <style jsx>{`
        .mujoco {
          border: 1px solid var(--study-border);
          background: var(--study-panel);
          border-radius: 1rem;
          padding: clamp(0.65rem, 2vw, 1rem);
          margin: 1.25rem 0;
          color: var(--study-ink);
          font-size: 0.94rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.6;
          word-break: keep-all;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 17rem), 1fr)
          );
          align-items: center;
          gap: 0.8rem;
        }
        .grid :global(svg) {
          display: block;
          margin: auto;
          width: 100%;
          max-width: 24rem;
        }
        .legend,
        .row {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-wrap: wrap;
        }
        .legend {
          justify-content: center;
          gap: 1rem;
          margin-top: 0.35rem;
          font-size: 0.9rem;
          color: var(--study-blue);
        }
        .legend span:nth-child(2) {
          color: var(--study-orange);
        }
        .legend span:last-child {
          color: var(--study-green);
        }
        .row {
          margin: 0.65rem 0;
        }
        .playback {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.4rem;
          margin: 0.65rem 0;
        }
        .row strong {
          margin-right: auto;
        }
        button {
          border: 1px solid var(--study-line);
          background: var(--study-bg);
          border-radius: 0.55rem;
          font: inherit;
          font-weight: 600;
          cursor: pointer;
          color: var(--study-accent);
          padding: 0.45rem 0.65rem;
        }
        button:hover {
          background: var(--study-soft);
        }
        button.primary {
          background: var(--study-accent);
          color: var(--study-on-accent);
          border-color: var(--study-accent);
        }
        button.primary:hover {
          background: color-mix(
            in srgb,
            var(--study-accent) 80%,
            var(--study-ink)
          );
        }
        button:disabled {
          color: var(--study-muted);
          background: var(--study-soft);
          cursor: default;
        }
        label {
          display: block;
          font-weight: 600;
        }
        b {
          float: right;
          color: var(--study-accent);
        }
        input {
          accent-color: var(--study-accent);
          width: 100%;
          min-height: 1.9rem;
          margin: 0;
          display: block;
        }
        .reading {
          background: var(--study-bg);
          border-radius: 0.7rem;
          padding: 0.6rem 0.75rem;
          margin-top: 0.5rem;
        }
        .reading strong {
          color: var(--study-blue);
        }
        [role="status"],
        a {
          font-size: 0.875rem;
        }
        details {
          margin: 0.7rem 0;
          min-width: 0;
        }
        summary {
          font-weight: 600;
          cursor: pointer;
        }
        pre {
          font-size: 0.82rem;
          overflow: auto;
          background: var(--study-bg);
          color: var(--study-ink);
          padding: 0.8rem;
          max-height: 22rem;
          white-space: pre;
        }
        code {
          color: inherit;
          background: transparent;
          border: 0;
          padding: 0;
        }
        a {
          color: var(--study-accent);
          text-decoration: underline;
        }
      `}</style>
    </section>
  )
}
