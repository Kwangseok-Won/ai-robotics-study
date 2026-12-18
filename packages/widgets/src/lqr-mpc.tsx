"use client"

import { useId, useState } from "react"

import {
  jointControlFrame,
  type JointControlMode,
} from "@workspace/kinematics/lqr-mpc"

import { svgCircle, svgNum, svgPoints } from "./svg-number"

const modes = [
  ["matched", "끝 비용 포함"],
  ["short", "끝 비용 제외"],
  ["pause", "한 구간 정지"],
] as const

const angle = (value: number) =>
  (Math.abs(value) < 0.0005 ? 0 : value).toFixed(3) + "°"

export function LqrMpc() {
  const id = useId()
  const [mode, setMode] = useState<JointControlMode>("matched")
  const [initial, setInitial] = useState(4)
  const [step, setStep] = useState(0)
  const { x, lqr, mpc, previousSecond } = jointControlFrame(initial, mode, step)
  const locked = mode === "pause" && step <= 1
  const paused = locked && step === 1

  // Magnify small errors without changing the axis direction for negative angles.
  const span = Math.max(1, Math.ceil(Math.abs(x)))
  const top = x < 0 ? 0 : span
  const height = (value: number) => svgNum(20 + (115 * (top - value)) / span)
  const pixels = [54, 170, 286] as const
  const point = (i: 0 | 1 | 2, value: number) =>
    [pixels[i], height(value)] as const
  const path = (p: typeof mpc) =>
    svgPoints([point(0, x), point(1, p.next), point(2, p.end)])

  return (
    <figure className="control" aria-label="LQR과 MPC 비교 실습">
      <figcaption>지금 한 번 움직이면 오차가 얼마나 줄어들까요?</figcaption>
      <fieldset>
        <legend>MPC 조건</legend>
        <div className="modes">
          {modes.map(([key, label]) => (
            <label key={key}>
              <input
                type="radio"
                name={id}
                checked={mode === key}
                onChange={() => {
                  setMode(key)
                  setStep(0)
                }}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="start">
        처음 오차
        <input
          type="range"
          min={-6}
          max={6}
          step={1}
          value={initial}
          aria-valuetext={initial + "도"}
          onChange={(event) => {
            setInitial(event.target.valueAsNumber)
            setStep(0)
          }}
        />
        <strong>{initial}°</strong>
      </label>
      <div className="status" aria-live="polite" aria-atomic="true">
        <strong>
          현재 k = {step} · 오차 {angle(x)}
        </strong>
        <div>
          지금 입력은 LQR {angle(lqr.first)}, MPC {angle(mpc.first)}입니다.
        </div>
        {previousSecond !== null && (
          <div>직전 계획에서 이번 입력은 {angle(previousSecond)}였습니다.</div>
        )}
      </div>
      <div className="plot">
        <div className="legend">
          <span className="lqr">□ LQR 기준</span>
          <span className="mpc">● MPC 계획</span>
        </div>
        <svg
          viewBox="0 0 324 168"
          role="img"
          aria-label={`두 구간의 오차 예측. 현재 ${angle(x)}에서 LQR은 ${angle(lqr.next)}, ${angle(lqr.end)}로, MPC는 ${angle(mpc.next)}, ${angle(mpc.end)}로 변합니다.`}
        >
          {locked && (
            <rect
              className="lock"
              x={paused ? 54 : 170}
              y="12"
              width="116"
              height="132"
              rx="4"
            />
          )}
          {[top, top - span / 2, top - span].map((value) => (
            <g key={value}>
              <line
                className={value === 0 ? "zero" : "grid"}
                x1="48"
                x2="307"
                y1={height(value)}
                y2={height(value)}
              />
              <text x="40" y={height(value) + 4} textAnchor="end">
                {value}°
              </text>
            </g>
          ))}
          {pixels.map((px, i) => (
            <g key={px}>
              <line className="grid" x1={px} x2={px} y1="12" y2="144" />
              <text x={px} y="161" textAnchor="middle">
                k = {step + i}
              </text>
            </g>
          ))}
          <polyline className="mpc" points={path(mpc)} strokeWidth="4" />
          <polyline
            className="lqr"
            points={path(lqr)}
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          {[x, lqr.next, lqr.end].map((value, i) => (
            <rect
              key={i}
              className="lqr"
              x={pixels[i]! - 6}
              y={svgNum(height(value) - 6)}
              width="12"
              height="12"
            />
          ))}
          {[x, mpc.next, mpc.end].map((value, i) => (
            <circle
              key={i}
              className="mpc"
              {...svgCircle([pixels[i]!, height(value)], 3.5)}
            />
          ))}
        </svg>
      </div>
      <p className="note">
        {locked
          ? "색칠한 구간(k = 1)에는 움직일 수 없습니다. LQR 기준선은 정지 조건을 무시한 가상의 경로입니다."
          : mode === "short"
            ? "끝 비용이 0이므로 두 번째 입력을 0으로 계획합니다. 다음 차례에 다시 계산합니다."
            : "두 선이 겹칩니다. 끝 비용이 남은 최적 비용과 같고 앞으로 정지할 구간도 없습니다."}
      </p>
      <table>
        <caption>같은 현재 오차에서 계산한 입력과 오차</caption>
        <thead>
          <tr>
            <th scope="col">구분</th>
            <th className="lqr" scope="col">
              LQR 기준
            </th>
            <th className="mpc" scope="col">
              MPC 계획
            </th>
          </tr>
        </thead>
        <tbody>
          {(
            [
              ["지금 입력", "first"],
              ["다음 입력", "second"],
              ["한 구간 뒤", "next"],
              ["두 구간 뒤", "end"],
            ] as const
          ).map(([label, key]) => (
            <tr key={key}>
              <th scope="row">
                {label}
                {key === "next" || key === "end" ? " 오차" : ""}
              </th>
              <td>{angle(lqr[key])}</td>
              <td>{angle(mpc[key])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="buttons">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          이전
        </button>
        <button
          type="button"
          disabled={step === 4}
          onClick={() => setStep(step + 1)}
        >
          한 구간 실행
        </button>
        <button
          type="button"
          onClick={() => {
            setInitial(4)
            setMode("matched")
            setStep(0)
          }}
        >
          초기화
        </button>
      </div>
      <p className="note">
        {step === 4
          ? "네 구간을 실행했습니다. 이전 단계로 돌아가거나 초기화할 수 있습니다."
          : "MPC의 첫 입력만 적용한 뒤 두 구간을 다시 계산합니다."}
      </p>
      <style jsx>{`
        .control {
          --line: color-mix(in srgb, currentColor 22%, transparent);
          --a: #854014;
          --b: #006969;
          --wash: color-mix(in srgb, var(--b) 8%, transparent);
          padding: clamp(10px, 2.5vw, 20px);
          margin: 1.25rem 0;
          border: 1px solid var(--line);
          border-radius: 14px;
          font-size: 0.94rem;
          line-height: 1.55;
          font-variant-numeric: tabular-nums;
        }
        :global(.dark) .control,
        :global([data-theme="dark"]) .control {
          --a: #ffbb7d;
          --b: #5ee1d1;
        }
        figcaption {
          font-weight: 700;
          font-size: 1.08rem;
        }
        fieldset {
          border: 0;
          min-width: 0;
          padding: 0;
          margin: 14px 0 6px;
        }
        legend {
          padding: 0;
          font-weight: 600;
        }
        .modes,
        .buttons,
        .legend {
          display: flex;
          flex-wrap: wrap;
          gap: 5px 12px;
        }
        .modes label,
        .start {
          display: flex;
          gap: 6px;
          align-items: center;
          min-height: 38px;
          cursor: pointer;
        }
        input {
          accent-color: var(--b);
          margin: 0;
        }
        input[type="range"] {
          flex: 1;
          min-width: 0;
          cursor: pointer;
        }
        .start strong {
          min-width: 3ch;
          text-align: right;
        }
        .status {
          background: var(--wash);
          border-radius: 8px;
          padding: 10px 12px;
          margin-top: 8px;
        }
        .lqr {
          color: var(--a);
        }
        .mpc {
          color: var(--b);
        }
        .plot {
          max-width: 30rem;
          margin: 16px auto 0;
        }
        .legend {
          justify-content: center;
          font-weight: 600;
        }
        svg {
          display: block;
          width: 100%;
          height: auto;
        }
        .grid,
        .zero {
          stroke: var(--line);
        }
        .zero {
          stroke: currentColor;
          stroke-width: 1.2;
        }
        .lock {
          fill: color-mix(in srgb, var(--a) 14%, transparent);
        }
        text {
          fill: currentColor;
          font-size: 13px;
        }
        polyline {
          fill: none;
          stroke: currentColor;
          stroke-linejoin: round;
        }
        rect.lqr {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
        }
        circle.mpc {
          fill: currentColor;
        }
        table {
          display: table;
          border-collapse: collapse;
          width: 100%;
          margin: 12px 0;
          font-size: 0.9rem;
        }
        caption {
          text-align: left;
          padding-bottom: 6px;
          font-weight: 600;
        }
        th,
        td {
          border: 0;
          border-bottom: 1px solid var(--line);
          text-align: right;
          padding: 6px 3px;
        }
        th:first-child {
          text-align: left;
          font-weight: 500;
        }
        .buttons {
          gap: 6px;
        }
        button {
          flex: 1 0 auto;
          padding: 8px 9px;
          min-height: 42px;
          background: transparent;
          color: inherit;
          cursor: pointer;
          font: inherit;
          border-radius: 7px;
          border: 1px solid var(--line);
        }
        button:nth-child(2) {
          background: var(--wash);
          color: var(--b);
          border-color: currentColor;
          font-weight: 700;
        }
        button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        button:not(:disabled):hover {
          border-color: currentColor;
        }
        button:focus-visible,
        input:focus-visible {
          outline: 2px solid var(--b);
          outline-offset: 2px;
        }
        .note {
          font-size: 0.9rem;
          margin: 10px 0 0;
        }
      `}</style>
    </figure>
  )
}
