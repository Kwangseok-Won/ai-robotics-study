"use client"

import { useState } from "react"
import { cornerPlan } from "@workspace/kinematics/mppi"
import panel from "./robot-digital-twin.module.css"
import { svgNum, svgPoints } from "./svg-number"

const turns = [1, 0, -1] as const
const labels = ["왼쪽", "직진", "오른쪽"]
type Point = { x: number; y: number }

// Top view, +x forward and +y to the driver's left. One metre spans 94 units.
const screen = (p: Point) => [180 - 94 * p.y, 232 - 94 * p.x] as const
const translate = (p: Point) => `translate(${screen(p).map(svgNum).join(" ")})`
const xy = (p: Point) => `(${p.x.toFixed(3)}, ${p.y.toFixed(3)}) m`

export function MppiCorner() {
  const [turn, setTurn] = useState<(typeof turns)[number]>(1)
  const [lambda, setLambda] = useState(4)
  const [index, setIndex] = useState(3)
  const [compare, setCompare] = useState(false)
  const { candidates, rate, path, frames } = cornerPlan(turn, lambda)
  const { time, pose, mean } = frames[index]!
  const target = candidates.find((c) => c.rate === turn)!
  const targetPoints = svgPoints(target.path.map(screen))

  return (
    <section
      className={`${panel.root} not-prose`}
      aria-label="MPPI 코너 주행 실습"
    >
      <div className="bar">
        <strong>목표 경로</strong>
        <button
          type="button"
          onClick={() => {
            setTurn(1)
            setLambda(4)
            setIndex(3)
            setCompare(false)
          }}
        >
          처음으로
        </button>
      </div>
      <div className={panel.modes} role="group" aria-label="목표 경로">
        {turns.map((v, i) => (
          <button
            key={v}
            type="button"
            aria-pressed={turn === v}
            onClick={() => setTurn(v)}
          >
            {labels[i]}
          </button>
        ))}
      </div>
      <label className="temperature">
        <strong>λ = {lambda}</strong>
        <input
          type="range"
          min="1"
          max="12"
          step="1"
          value={lambda}
          aria-label="가중치 조절 λ"
          onChange={(e) => setLambda(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="columns">
        <div>
          <svg
            className="course"
            viewBox="0 0 360 266"
            role="img"
            aria-label={`위에서 본 세 후보 경로입니다. 녹색 띠는 ${labels[turns.indexOf(turn)]} 목표 경로입니다. 노란 화살표는 ${time}초 뒤 예측 위치 ${xy(pose)}입니다.${compare ? ` 분홍색 십자는 위치의 가중 평균 ${xy(mean)}입니다.` : ""}`}
          >
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M39 44H321 M39 91H321 M39 138H321 M39 185H321 M39 232H321 M39 44V232 M86 44V232 M133 44V232 M180 44V232 M227 44V232 M274 44V232 M321 44V232"
                stroke="var(--study-grid)"
              />
              <polyline
                points={targetPoints}
                stroke="var(--study-green-soft)"
                strokeWidth="26"
              />
              {candidates.map((c) => (
                <polyline
                  key={c.rate}
                  points={svgPoints(c.path.map(screen))}
                  stroke={
                    turn === c.rate ? "var(--study-green)" : "var(--study-line)"
                  }
                  strokeWidth="2.5"
                  strokeDasharray="5 6"
                />
              ))}
              <polyline
                points={svgPoints(path.map(screen))}
                stroke="var(--study-yellow)"
                strokeWidth="4"
              />
              {frames.map((f) => (
                <circle
                  key={f.time}
                  transform={translate(f.pose)}
                  r="3.5"
                  fill="var(--study-yellow)"
                  stroke="var(--study-bg)"
                  strokeWidth="1.5"
                />
              ))}
              <circle
                cx="180"
                cy="232"
                r="5"
                fill="var(--study-bg)"
                stroke="var(--study-bg)"
              />
              <path
                d="M22 226V234 M22 230H69 M69 226V234"
                stroke="var(--study-line)"
                strokeWidth="2"
              />
              <path
                d="M0 -13 L9 10 L0 6 L-9 10 Z"
                transform={`${translate(pose)} rotate(${svgNum((-pose.angle * 180) / Math.PI)})`}
                fill="var(--study-yellow)"
                stroke="var(--study-bg)"
                strokeWidth="2"
              />
              {compare && (
                <g transform={translate(mean)}>
                  <path
                    d="M-7 0H7 M0 -7V7"
                    stroke="var(--study-bg)"
                    strokeWidth="6"
                  />
                  <path
                    d="M-7 0H7 M0 -7V7"
                    stroke="var(--study-pink)"
                    strokeWidth="3"
                  />
                </g>
              )}
            </g>
            <g textAnchor="middle" fill="var(--study-ink)" fontSize="15">
              <text x="45" y="180">
                왼쪽
              </text>
              <text x="180" y="24">
                직진
              </text>
              <text x="315" y="180">
                오른쪽
              </text>
              <text x="180" y="255">
                출발
              </text>
              <text x="45" y="253">
                0.5 m
              </text>
            </g>
          </svg>
          <div className="caption">
            녹색 띠는 목표, 점선은 후보, 노란 선은 새 명령으로 예측한
            경로입니다.
          </div>
        </div>
        <div className="results">
          <div className="command" role="status" aria-atomic="true">
            <span>첫 0.5초에 줄 각속도</span>
            <strong>{rate.toFixed(6)} rad/s</strong>
          </div>
          <div className="weights">
            <div className="entry">
              <span>후보</span>
              <span>비용</span>
              <span>가중치</span>
            </div>
            {candidates.map((c, i) => (
              <div key={c.rate}>
                <div className="entry">
                  <span>{labels[i]}</span>
                  <span>{c.cost.toFixed(3)}</span>
                  <strong>{c.weight.toFixed(6)}</strong>
                </div>
                <svg
                  viewBox="0 0 100 6"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <rect width="100" height="6" fill="var(--panel-bg)" />
                  <rect
                    width={svgNum(c.weight * 100)}
                    height="6"
                    fill="var(--accent-text)"
                  />
                </svg>
              </div>
            ))}
          </div>
          <strong>예측 시점</strong>
          <div className="times" role="group" aria-label="예측 시점">
            {frames.map((f, i) => (
              <button
                type="button"
                key={f.time}
                onClick={() => setIndex(i)}
                aria-pressed={index === i}
              >
                {f.time}초
              </button>
            ))}
          </div>
          <label className="compare">
            <input
              type="checkbox"
              checked={compare}
              onChange={(e) => setCompare(e.currentTarget.checked)}
            />
            위치의 가중 평균도 표시
          </label>
        </div>
      </div>
      <div className="readout" role="status" aria-atomic="true">
        <div>
          {time}초 뒤 예측 위치 (x, y) <b>{xy(pose)}</b>
        </div>
        {compare && (
          <div>
            분홍색 십자 (위치 평균) <b>{xy(mean)}</b>
          </div>
        )}
        <div className="caption">
          {index === 0
            ? "여기까지 움직인 뒤 새로 측정하고 다시 계획합니다."
            : "첫 명령을 그대로 유지했을 때의 예측입니다. 다음 계획은 반영하지 않았습니다."}
        </div>
      </div>
      <style jsx>{`
        .bar,
        .temperature,
        .compare {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          min-height: 44px;
        }
        .bar {
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }
        .temperature strong {
          min-width: 3.6rem;
        }
        input {
          accent-color: var(--accent-text);
          cursor: pointer;
        }
        input[type="range"] {
          flex: 1;
          min-width: 0;
          height: 44px;
        }
        input[type="checkbox"] {
          width: 1.15rem;
          height: 1.15rem;
        }
        .columns {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 17rem), 1fr)
          );
          gap: 0.8rem;
        }
        .course {
          display: block;
          width: 100%;
          border-radius: 0.7rem;
          background: var(--study-bg);
        }
        .caption {
          margin-top: 0.4rem;
          font-size: 0.875rem;
        }
        .command,
        .readout {
          padding: 0.65rem 0.8rem;
          border-radius: 0.6rem;
          background: var(--panel-bg);
        }
        .command strong {
          display: block;
          font-size: 1.28rem;
          color: var(--accent-text);
        }
        .weights {
          display: grid;
          gap: 0.5rem;
          margin: 0.7rem 0;
        }
        .weights svg {
          display: block;
          height: 0.4rem;
          width: 100%;
          border-radius: 0.2rem;
        }
        .entry {
          display: grid;
          grid-template-columns: 1fr 1fr 1.5fr;
          text-align: right;
        }
        .entry span:first-child {
          text-align: left;
        }
        .times {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.3rem;
          margin-top: 0.3rem;
        }
        .times button {
          padding-inline: 0;
        }
        .compare {
          cursor: pointer;
        }
        .readout b {
          display: inline-block;
        }
      `}</style>
    </section>
  )
}
