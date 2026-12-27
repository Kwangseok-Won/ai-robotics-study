"use client"

/**
 * Which lens took this photo? The horizon that each mapping predicts, drawn over a photo of the
 * Perseverance rover, and its distance from the horizon measured in the photo.
 */

import { useId, useState } from "react"

import {
  POINTING,
  bestPointing,
  gaps,
  horizon,
  meanGap,
  type Mapping,
} from "@workspace/kinematics/fisheye"
import { MARS_HORIZON as photo } from "@workspace/kinematics/mars-horizon"

import {
  DEG,
  FrictionFigure,
  RadioChoices,
  RangeField,
  Verdict,
  fmt,
} from "./friction-shared"
import picture from "./reference-figures/pia24430.webp"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

/** 0.46 mrad per pixel of the full image, which is four times as wide (table 2 of the paper). */
const F = photo.width / (0.46e-3 * 5120)
const MIDDLE = [photo.width / 2, photo.height / 2] as const
const MEASURED = photo.points.map(
  ([u, v]) => [u! - MIDDLE[0], v! - MIDDLE[1]] as const
)
/** Largest gap that the bars show, in pixels, and their height for one pixel. */
const MOST = 40
const TALL = 3

const LENSES: readonly { value: Mapping; label: string }[] = [
  { value: "pinhole", label: "핀홀 r = f tan θ" },
  { value: "stereographic", label: "r = 2f tan(θ/2)" },
  { value: "equidistant", label: "r = fθ" },
  { value: "equisolid", label: "r = 2f sin(θ/2)" },
  { value: "orthographic", label: "r = f sin θ" },
]

export function MarsHorizon() {
  const id = useId()
  const [lens, setLens] = useState<Mapping>("pinhole")
  // The paper gives 28 degrees for the front cameras of a level rover.
  const [pitch, setPitch] = useState(28)
  const [roll, setRoll] = useState(0)
  const curve = horizon(lens, F, pitch * DEG, roll * DEG)
  const each = gaps(curve, MEASURED)
  const mean = meanGap(each)
  const find = () => {
    const best = bestPointing(lens, F, MEASURED)
    setPitch(best.pitch)
    setRoll(best.roll)
  }
  return (
    <FrictionFigure label="화성 사진의 지평선에 맞는 렌즈의 식을 찾는 실습">
      <RadioChoices
        name={`${id}-lens`}
        label="렌즈의 식"
        value={lens}
        options={LENSES}
        onChange={setLens}
      />
      <RangeField
        id={`${id}-pitch`}
        label="카메라를 숙인 각도"
        value={pitch}
        min={POINTING.pitch.min}
        max={POINTING.pitch.max}
        step={POINTING.step}
        display={`${fmt(pitch, 1)}°`}
        onChange={setPitch}
      />
      <RangeField
        id={`${id}-roll`}
        label="옆으로 기운 각도"
        value={roll}
        min={POINTING.roll.min}
        max={POINTING.roll.max}
        step={POINTING.step}
        display={`${fmt(roll, 1)}°`}
        onChange={setRoll}
      />
      <button type="button" onClick={find}>
        이 식에 가장 잘 맞는 각도 찾기
      </button>
      <Verdict tone={mean < 1.5 ? "stick" : mean > 5 ? "slip" : "neutral"}>
        <span role="status">
          곡선이 지평선에서 평균 {fmt(mean, 1)}픽셀 벗어났습니다.
        </span>
      </Verdict>
      <svg
        viewBox={`0 0 ${photo.width} ${photo.height}`}
        role="img"
        aria-label={`화성 사진 위에 그린 지평선. 계산한 곡선이 사진의 지평선에서 평균 ${fmt(mean, 1)}픽셀 벗어났습니다.`}
      >
        <image
          href={typeof picture === "string" ? picture : picture.src}
          width={photo.width}
          height={photo.height}
        />
        {photo.points.map(([u, v], i) => (
          <circle key={i} {...svgCircle([u!, v!], 6)} />
        ))}
        <polyline
          points={svgPoints(
            curve.map(([u, v]) => [u + MIDDLE[0], v + MIDDLE[1]] as const)
          )}
        />
      </svg>
      <svg
        className="bars"
        viewBox={`0 ${-MOST * TALL} ${photo.width} ${2 * MOST * TALL}`}
        aria-hidden="true"
      >
        {[-30, -20, -10, 0, 10, 20, 30].map((level) => (
          <line
            key={level}
            className={level ? "grid" : "zero"}
            {...svgLine([0, level * TALL], [photo.width, level * TALL])}
          />
        ))}
        {each.map((gap, i) => {
          const u = photo.points[i]![0]!
          const tall = TALL * Math.max(-MOST, Math.min(MOST, gap))
          return (
            <line key={i} className="bar" {...svgLine([u, 0], [u, tall])} />
          )
        })}
      </svg>
      <ul>
        <li>
          <i className="found" />
          사진에서 찾은 지평선
        </li>
        <li>
          <i className="computed" />
          식으로 계산한 지평선
        </li>
        <li>
          <i className="apart" />
          벗어난 만큼(가로줄 간격 10픽셀, 40픽셀까지)
        </li>
      </ul>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
        }
        image {
          display: block;
        }
        circle {
          fill: var(--study-yellow);
        }
        polyline {
          fill: none;
          stroke: var(--study-blue);
          stroke-width: 2.5px;
          vector-effect: non-scaling-stroke;
        }
        .bars {
          margin-top: 0.4rem;
        }
        .grid,
        .zero {
          stroke: var(--fr-border);
          stroke-width: 1px;
          vector-effect: non-scaling-stroke;
        }
        .zero {
          stroke: var(--fr-muted);
        }
        .bar {
          stroke: var(--fr-slip);
          stroke-width: 6px;
        }
        ul {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem 0.9rem;
          margin: 0.5rem 0 0;
          padding: 0;
          list-style: none;
          font-size: 0.8rem;
        }
        li {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          margin: 0;
        }
        i {
          width: 0.8rem;
          height: 0.8rem;
        }
        .found {
          border-radius: 50%;
          background: var(--study-yellow);
        }
        .computed {
          height: 0.25rem;
          background: var(--study-blue);
        }
        .apart {
          width: 0.3rem;
          background: var(--fr-slip);
        }
        button {
          min-height: 2.5rem;
          margin: 0.4rem 0 0.6rem;
          padding: 0 0.8rem;
          border: 1px solid var(--fr-accent);
          border-radius: 0.375rem;
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          color: inherit;
          font: inherit;
          font-weight: 600;
          cursor: pointer;
        }
      `}</style>
    </FrictionFigure>
  )
}
