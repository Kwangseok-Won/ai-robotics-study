"use client"

/**
 * One ray of light and the place where it lands on the picture: a pinhole camera next to a
 * fisheye lens. The unit circle around the lens shows how each mapping measures the distance
 * from the middle: along the arc, along the chord, from the far side or straight up.
 */

import { useId, useState } from "react"

import { radius, type Mapping } from "@workspace/kinematics/fisheye"

import {
  DEG,
  Legend,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgNum, svgPoints } from "./svg-number"

type Lens = Exclude<Mapping, "pinhole">
type Spot = readonly [number, number]

const LENSES: readonly { value: Lens; label: string }[] = [
  { value: "equidistant", label: "r = fθ" },
  { value: "equisolid", label: "r = 2f sin(θ/2)" },
  { value: "stereographic", label: "r = 2f tan(θ/2)" },
  { value: "orthographic", label: "r = f sin θ" },
]

const HOW: Record<Lens, string> = {
  equidistant: "원을 따라 잰 길이를 그대로 사진에 옮깁니다.",
  equisolid: "원의 꼭대기에서 자로 곧게 잰 길이를 사진에 옮깁니다.",
  stereographic: "원의 맨 아래에서 곧은 선을 그어 사진과 만나는 곳을 찾습니다.",
  orthographic: "원 위의 점에서 곧게 올라가 사진과 만나는 곳을 찾습니다.",
}

/** Pixels of the drawing for f, the lens, and the right end of the picture. */
const F = 90
const EYE: Spot = [104, 132]
const TOP = EYE[1] - F
const END = 350

/** A point at `r` (over f) from the lens in the direction theta. */
const at = (theta: number, r: number): Spot => [
  EYE[0] + F * r * Math.sin(theta),
  EYE[1] - F * r * Math.cos(theta),
]
const arc = (theta: number, r: number) =>
  Array.from({ length: 41 }, (_, i) => at((theta * i) / 40, r))

export function LensCircle() {
  const id = useId()
  const [degrees, setDegrees] = useState(30)
  const [lens, setLens] = useState<Lens>("equidistant")
  const theta = degrees * DEG
  const pinhole = radius("pinhole", theta)
  const fisheye = radius(lens, theta)
  const onCircle = at(theta, 1)
  const film = (r: number): Spot => [EYE[0] + F * r, TOP]
  const fits = pinhole !== null && EYE[0] + F * pinhole <= END
  // The ray reaches the picture of the pinhole camera, or leaves the drawing.
  const ray = fits
    ? film(pinhole)
    : at(theta, Math.min(2.7, 2.7 / Math.max(0.01, Math.sin(theta))))
  return (
    <RebuiltFigure
      label="빛 한 줄기가 사진의 어디에 찍히는지 비교하는 실습"
      title="렌즈는 빛을 어디에 찍을까요?"
      source={{
        name: "Kumar 외, Surround-view Fisheye Camera Perception for Automated Driving, 5쪽 그림 5",
        href: "https://arxiv.org/pdf/2205.13281v2#page=5",
      }}
      note="4쪽의 식으로 새로 계산해 그렸습니다. 원본에 없는 r = 2f sin(θ/2)와 핀홀 카메라를 더했습니다. 원의 크기는 수업에서 정했습니다."
    >
      <RangeField
        id={`${id}-angle`}
        label="빛의 방향 θ"
        value={degrees}
        min={0}
        max={110}
        step={1}
        display={`${degrees}°`}
        onChange={setDegrees}
      />
      <RadioChoices
        name={`${id}-lens`}
        label="어안렌즈의 식"
        value={lens}
        options={LENSES}
        onChange={setLens}
      />
      <Verdict tone={pinhole === null ? "slip" : "stick"}>
        <span role="status">
          {pinhole === null
            ? fisheye === null
              ? "두 카메라 모두 이 빛을 찍을 수 없습니다."
              : "핀홀 카메라는 이 빛을 찍을 수 없습니다. 어안렌즈는 찍습니다."
            : fits
              ? "두 카메라 모두 이 빛을 찍습니다."
              : "핀홀 사진에서는 그림 밖으로 나갈 만큼 멀리 찍힙니다."}
        </span>
      </Verdict>
      <svg
        viewBox="0 0 360 232"
        role="img"
        aria-label={`정면에서 ${degrees}° 벗어난 빛. 사진 가운데에서 핀홀 카메라는 ${pinhole === null ? "찍을 수 없고" : `${fmt(pinhole)} f`}, 어안렌즈는 ${fisheye === null ? "찍을 수 없습니다" : `${fmt(fisheye)} f`} 떨어져 있습니다.`}
      >
        <circle className="faint" {...svgCircle(EYE, F)} />
        <line className="axis" {...svgLine(EYE, [EYE[0], TOP - 20])} />
        <text x={EYE[0] - 6} y={TOP - 12} textAnchor="end">
          정면
        </text>
        <line className="film" {...svgLine([12, TOP], [END, TOP])} />
        <text x={END} y={TOP - 12} textAnchor="end">
          사진
        </text>
        {[1, 2].map((tick) => (
          <g key={tick}>
            <line
              className="film"
              {...svgLine([film(tick)[0], TOP - 5], [film(tick)[0], TOP])}
            />
            <text x={film(tick)[0]} y={TOP - 10} textAnchor="middle">
              {tick === 1 ? "f" : `${tick}f`}
            </text>
          </g>
        ))}
        <line className="ray" {...svgLine(ray, EYE)} />
        {degrees > 4 && (
          <>
            <polyline className="angle" points={svgPoints(arc(theta, 0.3))} />
            <text
              x={svgNum(at(theta / 2, 0.44)[0])}
              y={svgNum(at(theta / 2, 0.44)[1] + 4)}
              textAnchor="middle"
            >
              θ
            </text>
          </>
        )}
        {fisheye !== null && (
          <g className="fisheye">
            {lens === "equidistant" && (
              <polyline points={svgPoints(arc(theta, 1))} />
            )}
            {lens === "equisolid" && (
              <>
                <line {...svgLine([EYE[0], TOP], onCircle)} />
                <polyline
                  className="swing"
                  points={svgPoints(
                    Array.from({ length: 21 }, (_, i): Spot => {
                      const turn = (theta / 2) * (1 - i / 20)
                      return [
                        EYE[0] + F * fisheye * Math.cos(turn),
                        TOP + F * fisheye * Math.sin(turn),
                      ]
                    })
                  )}
                />
              </>
            )}
            {lens === "stereographic" && (
              <line
                className="swing"
                {...svgLine([EYE[0], EYE[1] + F], film(fisheye))}
              />
            )}
            {lens === "orthographic" && (
              <line className="swing" {...svgLine(onCircle, film(fisheye))} />
            )}
            <line {...svgLine([EYE[0], TOP], film(fisheye))} />
            <circle {...svgCircle(film(fisheye), 5.5)} />
          </g>
        )}
        {fits && (
          <rect
            className="pinhole"
            x={svgNum(film(pinhole)[0] - 5)}
            y={TOP - 5}
            width="10"
            height="10"
          />
        )}
        <circle className="on" {...svgCircle(onCircle, 3)} />
        <circle className="eye" {...svgCircle(EYE, 5)} />
        <text x={EYE[0] - 10} y={EYE[1] + 5} textAnchor="end">
          렌즈
        </text>
      </svg>
      <Legend
        items={[
          { tone: "tangent", label: "핀홀 카메라에 찍힌 자리" },
          { tone: "normal", label: "어안렌즈에 찍힌 자리" },
          { tone: "weight", label: "들어온 빛", shape: "line" },
        ]}
      />
      <Values
        items={[
          [
            "핀홀 사진의 가운데에서",
            pinhole === null ? "찍을 수 없음" : `${fmt(pinhole)} f`,
          ],
          [
            "어안 사진의 가운데에서",
            fisheye === null ? "찍을 수 없음" : `${fmt(fisheye)} f`,
          ],
        ]}
      />
      <p>{HOW[lens]}</p>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 34rem;
          margin: 0.4rem auto 0;
        }
        text {
          fill: currentColor;
          font-size: 12.5px;
        }
        line,
        polyline {
          fill: none;
        }
        .faint {
          fill: var(--fr-body);
          stroke: var(--fr-faint);
        }
        .axis {
          stroke: var(--fr-muted);
          stroke-dasharray: 4 4;
        }
        .film {
          stroke: currentColor;
          stroke-width: 1.5px;
        }
        .ray {
          stroke: var(--fr-weight);
          stroke-width: 2px;
        }
        .angle {
          stroke: var(--fr-muted);
        }
        .fisheye line,
        .fisheye polyline {
          stroke: var(--fr-normal);
          stroke-width: 4px;
          stroke-linecap: round;
        }
        .fisheye .swing {
          stroke-width: 1.5px;
          stroke-dasharray: 5 4;
        }
        .fisheye circle {
          fill: var(--fr-normal);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .pinhole {
          fill: var(--fr-tangent);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .on,
        .eye {
          fill: currentColor;
        }
        p {
          margin: 0.5rem 0 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
        }
      `}</style>
    </RebuiltFigure>
  )
}
