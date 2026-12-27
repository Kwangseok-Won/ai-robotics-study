"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo, useState } from "react"
import {
  dt,
  goal,
  initialSettings,
  pushStep,
  pushSpeed,
  type Settings,
} from "@workspace/kinematics/mujoco-mpc"
import { LessonData } from "./lesson-data"
import { particleXml, runParticle } from "./mjpc-model"
import { useMjModel, usePlayback } from "./mj-shared"
import { formatValue } from "./sample-data"
import { svgPoints, svgNum } from "./svg-number"

type Round = ReturnType<typeof runParticle>[number]
const time = (i: number) => (i * dt).toFixed(1)
const teal = "var(--study-green)"
const ink = "var(--study-ink)"
const orange = "var(--study-orange)"

function Predictions({ frame }: { frame: Round }) {
  const { state, best, candidates } = frame
  const values = candidates.flatMap((c) => c.steps.map((s) => s.x))
  const low = Math.floor(Math.min(0, state.x, ...values) * 10) / 10
  const high = Math.ceil(Math.max(0.4, state.x, ...values) * 10) / 10
  const y = (x: number) => svgNum(198 - (144 * (x - low)) / (high - low))
  const px = (i: number) => 50 + 52 * i
  const path = (c: Round["best"]) =>
    svgPoints([state, ...c.steps].map((s, i) => [px(i), y(s.x)]))
  const first = best.steps[0]!
  return (
    <svg
      className="mj-plot"
      viewBox="0 0 344 284"
      role="img"
      aria-label={`현재 위치 ${formatValue(state.x)} m에서 출발한 후보 ${candidates.length}개. 선택한 ${best.index}번의 첫 구간 뒤에는 ${formatValue(first.x)} m입니다.`}
    >
      <g fontSize="13" fill={ink}>
        <text x="12" y="22" fontWeight="700">
          위치 (m)
        </text>
        <line x1="105" x2="125" y1="17" y2="17" stroke={teal} strokeWidth="4" />
        <text x="130" y="22">
          선택 {best.index}번
        </text>
        <line
          x1="213"
          x2="234"
          y1="17"
          y2="17"
          stroke={orange}
          strokeWidth="2.5"
          strokeDasharray="4 2"
        />
        <text x="240" y="22">
          기준 0번
        </text>
        <rect
          x="50"
          y="39"
          width="52"
          height="165"
          fill="var(--study-green-soft)"
        />
        {[low, (low + high) / 2, high].map((x) => (
          <g key={x}>
            <line
              x1="50"
              x2="310"
              y1={y(x)}
              y2={y(x)}
              stroke="var(--study-grid)"
            />
            <text x="44" y={y(x) + 4} textAnchor="end">
              {formatValue(x, 2)}
            </text>
          </g>
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <line
              x1={px(i)}
              x2={px(i)}
              y1="39"
              y2="204"
              stroke="var(--study-grid)"
              strokeDasharray="3 4"
            />
            <text x={px(i)} y="222" textAnchor="middle">
              {i === 0 ? "지금" : time(i)}
            </text>
          </g>
        ))}
        {candidates.map((c) => (
          <polyline
            key={c.index}
            points={path(c)}
            fill="none"
            stroke="var(--study-muted)"
            opacity=".45"
            strokeWidth="1.25"
          />
        ))}
        <line
          x1="50"
          x2="310"
          y1={y(goal)}
          y2={y(goal)}
          stroke="var(--study-violet)"
          strokeWidth="1.6"
          strokeDasharray="3 3"
        />
        <polyline
          points={path(candidates[0]!)}
          fill="none"
          stroke={orange}
          strokeWidth="2.5"
          strokeDasharray="5 3"
        />
        <polyline
          points={path(best)}
          fill="none"
          stroke={teal}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="50" cy={y(state.x)} r="5" fill={ink} />
        {best.steps.map((s, i) => (
          <circle
            key={i}
            cx={px(i + 1)}
            cy={y(s.x)}
            r={i === 0 ? 5 : 3.5}
            fill={i === 0 ? teal : "var(--study-bg)"}
            stroke={teal}
            strokeWidth="2"
          />
        ))}
        <text x="51" y="246" fill={teal} fontWeight="700">
          첫 칸만 실행
        </text>
        <text x="310" y="246" textAnchor="end">
          지금부터 지난 시간 (초)
        </text>
        <line
          x1="52"
          x2="75"
          y1="265"
          y2="265"
          stroke="var(--study-violet)"
          strokeWidth="2"
          strokeDasharray="3 3"
        />
        <text x="81" y="270" fill="var(--study-violet)">
          목표 {goal} m
        </text>
        <text x="310" y="270" textAnchor="end" fill="var(--study-muted)">
          회색은 다른 후보
        </text>
      </g>
    </svg>
  )
}

export default function MjpcSampling({ mj }: { mj: MainModule }) {
  const [settings, setSettings] = useState<Settings>(initialSettings)
  const sim = useMjModel(mj, particleXml)
  const frames = useMemo(
    () => (sim ? runParticle(mj, sim, settings) : []),
    [mj, sim, settings]
  )
  const { step, setStep, controls } = usePlayback(
    Math.max(0, frames.length - 1),
    0.65
  )
  const frame = frames[step]
  if (!frame) return null
  const { state, candidates, best } = frame
  const first = best.steps[0]!
  function change(update: Partial<Settings>, at = 0) {
    setStep(at)
    setSettings({ ...settings, ...update })
  }
  return (
    <>
      <div className="mj-row">
        <strong>MuJoCo · {time(step)}초</strong>
        <span>위치 {formatValue(state.x, 4)} m</span>
        <span>속도 {formatValue(state.v, 4)} m/s</span>
      </div>
      <Predictions frame={frame} />
      <div className="mj-readout" aria-live="polite">
        <div className="mj-row">
          <span>기준 비용 {formatValue(candidates[0]!.total, 4)}</span>
          <strong>
            선택 {best.index}번 · {formatValue(best.total, 4)}
          </strong>
        </div>
        <div>
          첫 힘 <strong>{formatValue(first.u, 4)} N</strong>을 쓰면{" "}
          {time(step + 1)}초에 {formatValue(first.x, 4)} m입니다.
        </div>
        {settings.push && step === pushStep && (
          <div>방금 밀어 속도를 {pushSpeed} m/s 늘렸습니다.</div>
        )}
      </div>
      {controls}
      <div className="mj-row">
        <button type="button" onClick={() => setStep(pushStep)}>
          1초로 이동
        </button>
        <button
          type="button"
          aria-pressed={settings.push}
          onClick={() => change({ push: !settings.push }, pushStep)}
        >
          1초에 밀기
        </button>
        <button type="button" onClick={() => change(initialSettings)}>
          기본 설정
        </button>
      </div>
      <div className="mj-sliders">
        <label>
          후보 수 N
          <select
            value={settings.count}
            onChange={(e) => change({ count: Number(e.currentTarget.value) })}
          >
            {[1, 8, 32, 64].map((n) => (
              <option key={n} value={n}>
                {n}개
              </option>
            ))}
          </select>
        </label>
        <label>
          탐색 폭 σ <b>{settings.sigma.toFixed(1)} N</b>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={settings.sigma}
            onChange={(e) => change({ sigma: e.currentTarget.valueAsNumber })}
          />
        </label>
      </div>
      <div>
        한 칸은 0.2초입니다. 매번 새로 고른 1초짜리 계획을 천천히 재생합니다.
        후보 수나 탐색 폭을 바꾸면 같은 난수열로 처음부터 계산합니다.
      </div>
      <LessonData
        title="어느 시각에 계획을 고친 효과가 가장 클까요?"
        description="비용 감소량은 같은 시각에 비교한 기준 비용에서 선택 비용을 뺀 값입니다. 행을 선택하면 그때의 예측을 봅니다."
        columns={[
          { label: "시각", unit: "초", digits: 1 },
          { label: "비용 감소량", digits: 4 },
          { label: "기준 비용", digits: 4 },
          { label: "선택 비용", digits: 4 },
          { label: "첫 힘", unit: "N", digits: 4 },
          { label: "위치", unit: "m", digits: 4 },
          { label: "속도", unit: "m/s", digits: 4 },
        ]}
        rows={frames.map((f, i) => [
          dt * i,
          f.candidates[0]!.total - f.best.total,
          f.candidates[0]!.total,
          f.best.total,
          f.best.plan[0]!,
          f.state.x,
          f.state.v,
        ])}
        step={step}
        onSeek={setStep}
      />
    </>
  )
}
