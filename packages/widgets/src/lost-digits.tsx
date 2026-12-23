"use client"

/**
 * The gap between two neighbouring readings of a laser scanner, computed in single precision
 * with three formulas that are equal on paper. The reader makes the angle between the readings
 * smaller and sees which digits of each result still agree with the reference.
 */

import { useId, useState } from "react"
import {
  gapCosine32,
  gapHalfAngle32,
  gapReference,
  gapTangent32,
  sameDigits,
  sharedPrefix,
} from "@workspace/kinematics/triangulation"
import {
  Choices,
  DEG,
  FrictionFigure,
  RadioChoices,
  Verdict,
  fmt,
} from "./friction-shared"

const steps = ["1", "0.25", "0.1", "0.01", "0.001"] as const
const pairs = [
  { value: "10.002", label: "10 m와 10.002 m" },
  { value: "10", label: "둘 다 10 m" },
] as const

type Step = (typeof steps)[number]
type Far = (typeof pairs)[number]["value"]

const mm = (metres: number) => fmt(1000 * metres, 4)

function Scan({ step, far, label }: { step: Step; far: Far; label: string }) {
  return (
    <svg viewBox="0 0 340 132" role="img" aria-label={label}>
      <path className="ray" d="M26 66L296 30M26 66L296 102" />
      <path className="angle" d="M85.5 58.1A60 60 0 0 1 85.5 73.9" />
      <path className="gap" d="M308 30V102M303 30H313M303 102H313" />
      <circle className="scanner" cx="26" cy="66" r="6" />
      <circle className="hit" cx="296" cy="30" r="3.5" />
      <circle className="hit" cx="296" cy="102" r="3.5" />
      <text x="170" y="34" textAnchor="middle">
        10 m
      </text>
      <text x="170" y="112" textAnchor="middle">
        {far} m
      </text>
      <text x="94" y="70.5">
        {step}°
      </text>
      <text className="strong" x="318" y="70.5">
        틈
      </text>
      <text className="note" x="6" y="126">
        각도는 실제보다 크게 그렸습니다.
      </text>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 27rem;
          margin: 0.5rem auto;
        }
        text {
          fill: currentColor;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
        }
        .strong {
          font-weight: 600;
        }
        .note {
          fill: var(--fr-muted);
          font-size: 13px;
        }
        .ray {
          fill: none;
          stroke: var(--fr-normal);
          stroke-width: 2;
        }
        .angle {
          fill: none;
          stroke: currentColor;
        }
        .gap {
          fill: none;
          stroke: var(--fr-force);
          stroke-width: 2;
        }
        .scanner,
        .hit {
          fill: currentColor;
        }
      `}</style>
    </svg>
  )
}

function Result({
  name,
  value,
  reference,
}: {
  name: string
  value: string
  reference: string
}) {
  const kept = sharedPrefix(value, reference)
  const digits = sameDigits(value, reference)
  const exact = kept === value.length
  return (
    <div className="result">
      <span className="name">{name}</span>
      <span className="number">
        <span className="kept">{value.slice(0, kept)}</span>
        {!exact && <span className="lost">{value.slice(kept)}</span>} mm
      </span>
      <span className="count">
        {exact
          ? "적은 자리까지 모두 같습니다."
          : digits === 0
            ? "첫 숫자부터 다릅니다."
            : `앞의 ${digits}자리만 같습니다.`}
      </span>
      <style jsx>{`
        .result {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 0 0.75rem;
          padding: 0.4rem 0;
          border-top: 1px solid var(--fr-border);
        }
        .number {
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          text-align: right;
        }
        .kept {
          font-weight: 700;
        }
        .lost {
          color: var(--fr-slip);
          text-decoration: line-through;
        }
        .count {
          grid-column: 1 / -1;
          color: var(--fr-muted);
        }
      `}</style>
    </div>
  )
}

export function LostDigits() {
  const id = useId()
  const [step, setStep] = useState<Step>("0.25")
  const [far, setFar] = useState<Far>("10.002")
  const gamma = Number(step) * DEG
  const b = Number(far)
  const reference = mm(gapReference(10, b, gamma))
  const cosine = mm(gapCosine32(10, b, gamma))
  const digits = sameDigits(cosine, reference)
  const summary =
    cosine === reference
      ? `코사인 법칙으로 구한 틈 ${cosine} mm는 기준값과 같습니다.`
      : `코사인 법칙으로 구한 틈은 ${cosine} mm입니다. 기준값 ${reference} mm와 ${digits === 0 ? "첫 숫자부터 다릅니다" : `앞의 ${digits}자리만 같습니다`}.`
  return (
    <FrictionFigure label="단정밀도로 계산한 두 측정점 사이의 틈">
      <Choices
        label="두 측정 사이의 각도"
        value={step}
        options={steps.map((value) => ({ value, label: `${value}°` }))}
        onChange={setStep}
      />
      <RadioChoices
        name={`${id}-far`}
        label="잰 거리"
        value={far}
        options={pairs}
        onChange={setFar}
      />
      <Scan
        step={step}
        far={far}
        label={`레이저 스캐너가 ${step}° 간격으로 잰 두 점. 거리는 10 m와 ${far} m입니다. ${summary}`}
      />
      <Verdict tone={digits >= 5 ? "neutral" : "slip"}>{summary}</Verdict>
      <div className="results">
        <div className="reference">
          <span>기준값 (배정밀도로 계산)</span>
          <span className="number">
            <b>{reference}</b> mm
          </span>
        </div>
        <Result
          name="코사인 법칙, 단정밀도"
          value={cosine}
          reference={reference}
        />
        <Result
          name="반각으로 고쳐 쓴 식, 단정밀도"
          value={mm(gapHalfAngle32(10, b, gamma))}
          reference={reference}
        />
        <Result
          name="탄젠트 법칙과 사인 법칙, 단정밀도"
          value={mm(gapTangent32(10, b, gamma))}
          reference={reference}
        />
      </div>
      <style jsx>{`
        .reference {
          display: flex;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.4rem 0;
        }
        .number {
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
      `}</style>
    </FrictionFigure>
  )
}
