"use client"

import { useState } from "react"
import { slamDefault, slamUpdate } from "@workspace/kinematics"
import { svgNum } from "./svg-number"

const steps = ["A 발견", "B 발견", "A 재관측"]
const names = ["로봇", "랜드마크 A", "랜드마크 B"]
const colors = ["var(--blue)", "var(--amber)", "var(--green)"]
const sliders = [
  { key: "z", label: "다시 잰 A의 상대 위치 z", min: 2.5, max: 5.5 },
  { key: "qStd", label: "한 번 이동할 때의 오차 표준편차", min: 0, max: 1 },
  { key: "rStd", label: "A를 다시 잴 때의 오차 표준편차", min: 0.25, max: 1.5 },
] as const
const ticks = Array.from({ length: 11 }, (_, x) => x)
const px = (x: number) => svgNum(64 + 37 * x)
const fmt = (value: number, digits = 2) =>
  (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits)

export function SlamLab() {
  const [stage, setStage] = useState(2)
  const [input, setInput] = useState(slamDefault)
  const s = slamUpdate(input)
  const final = stage === 2
  const means = final
    ? s.mean
    : stage === 1
      ? [s.outbound, s.a, s.b]
      : [s.start, s.a]
  const variances = final
    ? s.variance
    : stage === 1
      ? [s.q, s.v, s.q + s.v]
      : [0, s.v]
  const robot = means[0]!
  const reading = final ? input.z : stage === 1 ? 3 : 4
  const description = [
    "로봇은 2 m에서 출발합니다. 오른쪽으로 4 m 떨어진 A를 지도에 처음 기록합니다.",
    "바퀴가 오른쪽으로 3 m 굴렀습니다. 오른쪽 3 m에 있는 B를 발견합니다. 이때의 이동 오차는 로봇과 B에 함께 남습니다.",
    "바퀴 회전량으로는 3 m를 후진했습니다. 이번에는 A만 다시 보입니다. 빈 원과 색 점의 위치를 비교하세요.",
  ][stage]
  return (
    <section className="slam not-prose" aria-label="SLAM 실습">
      <div className="top">
        <strong>두 랜드마크가 있는 복도</strong>
        <button
          className="reset"
          type="button"
          onClick={() => {
            setStage(2)
            setInput(slamDefault)
          }}
        >
          초기화
        </button>
      </div>
      <div role="group" aria-label="관측 단계" className="steps">
        {steps.map((name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={i === stage}
            onClick={() => setStage(i)}
          >
            {i + 1}. {name}
          </button>
        ))}
      </div>
      <p>{description}</p>
      <div className="positions" aria-live="polite" aria-atomic="true">
        {names.map((name, i) => (
          <span key={name}>
            {name}
            <b style={{ color: colors[i] }}>
              {i < means.length ? fmt(means[i]!) + " m" : "미발견"}
            </b>
          </span>
        ))}
      </div>
      <svg
        viewBox="0 0 460 295"
        role="img"
        aria-label={
          steps[stage] +
          ". " +
          means
            .map(
              (m, i) =>
                names[i] +
                "의 위치 " +
                fmt(m) +
                " m, 표준편차 " +
                fmt(Math.sqrt(variances[i]!)) +
                " m"
            )
            .join(". ")
        }
      >
        <text x="8" y="20" fontWeight="600">
          지도에 기록한 위치
        </text>
        <text x="448" y="20" textAnchor="end">
          관측 대상 {stage === 1 ? "B" : "A"}
        </text>
        {ticks.map((x) => (
          <g key={x}>
            <line x1={px(x)} x2={px(x)} y1="80" y2="99" stroke="var(--rule)" />
            <text x={px(x)} y="119" textAnchor="middle">
              {x}
            </text>
            <line x1={px(x)} x2={px(x)} y1="157" y2="283" className="guide" />
          </g>
        ))}
        <text x="446" y="119">
          m
        </text>
        <line
          x1="64"
          x2="434"
          y1="94"
          y2="94"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <g transform={"translate(" + px(robot) + " 0)"} fill="var(--blue)">
          <path
            d="M0 61 V47 M-10 71 V63 H10 V71"
            stroke="var(--blue)"
            strokeWidth="3"
            fill="none"
          />
          <circle cy="45" r="4" />
          <rect x="-18" y="69" rx="5" width="36" height="17" />
          <path
            d="M-9 76 H9"
            stroke="var(--paper)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {[-10, 10].map((dx) => (
            <circle key={dx} cx={dx} cy="88" r="5" fill="var(--ink)" />
          ))}
        </g>
        {means.slice(1).map((m, i) => (
          <g key={i} transform={"translate(" + px(m) + " 0)"}>
            <line y1="57" y2="93" stroke={colors[i + 1]} strokeWidth="3" />
            <circle cy="52" r="15" fill={colors[i + 1]} />
            <text
              y="58"
              textAnchor="middle"
              className="letter"
              fontWeight="700"
            >
              {i === 0 ? "A" : "B"}
            </text>
          </g>
        ))}
        <text x="8" y="144" fontWeight="600">
          평균 ± 표준편차
        </text>
        <text x="449" y="144" textAnchor="end">
          {final ? "빈 원은 보정 전 위치" : "가로축은 위치 (m)"}
        </text>
        {names.map((name, i) => {
          const y = 177 + 44 * i
          const x = means[i]
          const sd = Math.sqrt(variances[i] ?? 0)
          return (
            <g key={name}>
              <text x="52" y={y + 5} textAnchor="end">
                {name.replace("랜드마크 ", "")}
              </text>
              <line x1="64" x2="434" y1={y} y2={y} stroke="var(--rule)" />
              {x === undefined ? (
                <text x="250" y={y + 5} textAnchor="middle">
                  미발견
                </text>
              ) : (
                <>
                  <line
                    x1={px(x - sd)}
                    x2={px(x + sd)}
                    y1={y}
                    y2={y}
                    stroke={colors[i]}
                    strokeWidth="10"
                    strokeLinecap="butt"
                    opacity=".38"
                  />
                  {final && (
                    <circle
                      cx={px(s.prior[i]!)}
                      cy={y}
                      r="9"
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="1.7"
                    />
                  )}
                  <circle
                    cx={px(x)}
                    cy={y}
                    r="6.3"
                    fill={colors[i]}
                    stroke="var(--paper)"
                    strokeWidth="1.5"
                  />
                </>
              )}
            </g>
          )
        })}
      </svg>
      {final ? (
        <div className="reading">
          <span>
            예상 <b>{fmt(s.predicted)} m</b>
          </span>
          <span>
            측정 <b>{fmt(reading)} m</b>
          </span>
          <span>
            차이 <b>{fmt(s.innovation)} m</b>
          </span>
        </div>
      ) : (
        <p>
          로봇 위치 {fmt(robot)} m에 관측값 {fmt(reading)} m를 더해 랜드마크의
          위치를 구합니다.
        </p>
      )}
      {stage !== 0 && (
        <div className="settings">
          {sliders.map(({ key, label, min, max }) =>
            final || key === "qStd" ? (
              <label key={key}>
                <span>
                  {label}
                  <b>{fmt(input[key])} m</b>
                </span>
                <input
                  aria-label={label}
                  type="range"
                  min={min}
                  max={max}
                  step="0.25"
                  aria-valuetext={fmt(input[key]) + " m"}
                  value={input[key]}
                  onChange={(e) =>
                    setInput({ ...input, [key]: e.currentTarget.valueAsNumber })
                  }
                />
              </label>
            ) : null
          )}
        </div>
      )}
      {final && (
        <>
          <label className="compare">
            <input
              type="checkbox"
              checked={input.ignoreCorrelation}
              onChange={(e) =>
                setInput({
                  ...input,
                  ignoreCorrelation: e.currentTarget.checked,
                })
              }
            />
            잘못된 가정으로 비교하기
          </label>
          <p className="note" aria-live="polite">
            {input.ignoreCorrelation
              ? "비교용 계산입니다. 로봇과 B의 공분산을 0으로 두어 B의 위치와 분산이 모두 보정 전과 같습니다."
              : input.qStd === 0
                ? "이동 오차가 없으므로 로봇과 B가 공유하는 이동 오차도 없습니다. B의 추정값은 그대로입니다."
                : s.innovation === 0
                  ? "예상과 측정이 같아 세 위치의 평균은 그대로입니다. B의 분산은 줄어듭니다."
                  : "로봇과 B는 첫 이동 오차를 공유합니다. A만 다시 봐도 B의 추정 위치가 " +
                    (s.innovation < 0 ? "오른쪽" : "왼쪽") +
                    "으로 " +
                    fmt(Math.abs(s.mean[2]! - s.b), 3) +
                    " m 바뀝니다."}
          </p>
          <details>
            <summary>Kalman gain과 보정 전후의 분산 보기</summary>
            <p>
              보정 전 로봇과 B의 공분산은 {fmt(s.priorCovariance[0]![2]!, 4)}{" "}
              m²이고, 측정값과 예상값 차이의 분산 S는 {fmt(s.S, 4)} m²입니다.
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">계산값</th>
                  {names.map((name) => (
                    <th key={name} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "Kalman gain", values: s.gain },
                  {
                    label: "위치 변화 (m)",
                    values: s.mean.map((x, i) => x - s.prior[i]!),
                  },
                  {
                    label: "이전 분산 (m²)",
                    values: s.priorCovariance.map((row, i) => row[i]!),
                  },
                  { label: "이후 분산 (m²)", values: s.variance },
                ].map(({ label, values }) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {values.map((v, i) => (
                      <td key={i}>{fmt(v, 4)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
      <style jsx>{`
        .slam {
          --paper: #fff;
          --ink: #172e42;
          --green: #00735d;
          --amber: #ae4b04;
          --blue: #195db2;
          --rule: #c5d5df;
          --wash: #eef5fa;
          color: var(--ink);
          background: var(--paper);
          margin: 1.5rem 0;
          padding: clamp(10px, 2vw, 20px);
          border: 1px solid var(--rule);
          border-radius: 14px;
          font-size: 0.94rem;
          line-height: 1.5;
          font-variant-numeric: tabular-nums;
          container-type: inline-size;
        }
        :global(.dark) .slam,
        :global([data-theme="dark"]) .slam {
          --ink: #e3edf8;
          --paper: #101e30;
          --blue: #92c3ff;
          --amber: #ffb875;
          --green: #66ddc6;
          --rule: #455e79;
          --wash: #1b3046;
        }
        .top,
        .settings span {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 5px;
          flex-wrap: wrap;
        }
        p {
          margin: 12px 0;
          line-height: 1.6;
        }
        button {
          cursor: pointer;
          border: 1px solid var(--rule);
          border-radius: 8px;
          color: inherit;
          background: transparent;
          font: inherit;
          padding: 9px 2px;
        }
        button:hover {
          border-color: var(--green);
        }
        .reset {
          padding: 6px 11px;
        }
        .steps,
        .positions,
        .reading {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 5px;
          text-align: center;
        }
        .steps {
          font-size: 0.9rem;
          margin: 12px 0;
        }
        button[aria-pressed="true"] {
          color: var(--paper);
          background: var(--green);
          border-color: var(--green);
          font-weight: 700;
        }
        .positions span {
          background: var(--wash);
          padding: 7px 0;
          border-radius: 9px;
          font-size: 0.86rem;
        }
        .positions b {
          display: block;
          font-size: 1.08rem;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 35rem;
          margin: 14px auto 6px;
          font-size: 16px;
        }
        text {
          fill: currentColor;
        }
        .letter {
          fill: var(--paper);
        }
        .guide {
          stroke: var(--rule);
          stroke-dasharray: 3 3;
        }
        .reading {
          background: var(--wash);
          border-radius: 8px;
          font-size: 0.87rem;
          padding: 9px 0;
        }
        .reading b {
          display: block;
        }
        .settings {
          margin-top: 15px;
          display: grid;
          gap: 6px 24px;
          font-size: 0.9rem;
        }
        .settings b,
        summary {
          color: var(--green);
        }
        input {
          accent-color: var(--green);
          cursor: pointer;
          margin: 0;
        }
        input[type="range"] {
          display: block;
          width: 100%;
          height: 28px;
        }
        input[type="checkbox"] {
          width: 19px;
          height: 19px;
        }
        .compare {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          min-height: 38px;
          margin-top: 5px;
          font-weight: 600;
        }
        .note {
          margin: 6px 0 12px;
        }
        details {
          margin: 0;
          padding: 10px 0 0;
          border-top: 1px solid var(--rule);
        }
        summary {
          cursor: pointer;
          font-weight: 600;
        }
        table {
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.82rem;
          display: table;
        }
        th,
        td {
          border: 0;
          border-bottom: 1px solid var(--rule);
          text-align: right;
          padding: 6px 3px;
        }
        th:first-child {
          text-align: left;
        }
        tbody th {
          font-weight: 400;
        }
        thead th {
          background: var(--wash);
        }
        @container (min-width: 590px) {
          .settings {
            grid-template-columns: 1fr 1fr;
          }
          .settings label:first-child {
            grid-column: 1 / -1;
          }
          .reading b {
            display: inline;
          }
        }
      `}</style>
    </section>
  )
}
