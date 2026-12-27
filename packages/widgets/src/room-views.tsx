"use client"

/**
 * One corridor through two lenses: a pinhole camera and a fisheye lens with r = f theta. Both
 * pictures are equally wide and show the same field of view.
 */

import { useId, useState } from "react"

import {
  clipAhead,
  middleShare,
  placeLine,
  radius,
  type Mapping,
} from "@workspace/kinematics/fisheye"
import type { Vec3 } from "@workspace/kinematics/se3"

import { DEG, RangeField, Values, Verdict, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgPoints } from "./svg-number"

/** The corridor in meters, in camera axes: x right, y down, z ahead. The lens is 1 m high. */
const SIDE = 1.5
const FLOOR = 1
const CEILING = -1.4
const BACK = -1.5
const END = 9
const DOORS = [
  [-SIDE, 0.2],
  [SIDE, 1.6],
  [-SIDE, 3.2],
  [SIDE, 4.8],
  [-SIDE, 6.2],
] as const
/** The box ahead of the robot: 1 m wide, 0.7 m high, 4 m away. */
const BOX = 4
const BOX_ANGLE = 2 * Math.atan(0.5 / BOX)

const upright = (x: number, near: number, far: number, top: number): Vec3[] => [
  [x, top, near],
  [x, top, far],
  [x, FLOOR, far],
  [x, FLOOR, near],
]
const facing = (z: number, half: number, top: number): Vec3[] => [
  [-half, top, z],
  [half, top, z],
  [half, FLOOR, z],
  [-half, FLOOR, z],
]
const level = (y: number, half: number, near: number, far: number): Vec3[] => [
  [-half, y, near],
  [half, y, near],
  [half, y, far],
  [-half, y, far],
]

const FACES: readonly { kind: string; corners: Vec3[] }[] = [
  { kind: "ceiling", corners: level(CEILING, SIDE, BACK, END) },
  { kind: "floor", corners: level(FLOOR, SIDE, BACK, END) },
  { kind: "wall", corners: upright(-SIDE, BACK, END, CEILING) },
  { kind: "wall", corners: upright(SIDE, BACK, END, CEILING) },
  { kind: "end", corners: facing(END, SIDE, CEILING) },
  ...DOORS.map(([x, near]) => ({
    kind: "door",
    corners: upright(x, near, near + 0.9, -1),
  })),
]
const segment = (a: Vec3, b: Vec3) => [a, b] as const
const TILES = [
  ...[-0.5, 0.5].map((x) => segment([x, FLOOR, BACK], [x, FLOOR, END])),
  ...Array.from({ length: 10 }, (_, i) =>
    segment([-SIDE, FLOOR, i - 1], [SIDE, FLOOR, i - 1])
  ),
]
const CRATE: readonly { kind: string; corners: Vec3[] }[] = [
  { kind: "lid", corners: level(0.3, 0.5, BOX, BOX + 0.8) },
  { kind: "crate", corners: facing(BOX, 0.5, 0.3) },
]

const NEAR = 0.04
const STEPS = 28

function Picture({ lens, wide }: { lens: Mapping; wide: number }) {
  const half = radius(lens, wide / 2)
  if (half === null) return null
  const f = 160 / half
  // A pinhole camera has no picture of what lies beside or behind it.
  const visible = (corners: Vec3[]) =>
    lens === "pinhole" ? clipAhead(corners, NEAR) : corners
  const outline = (corners: Vec3[]) => {
    const seen = visible(corners)
    return svgPoints(
      seen.flatMap((a, i) =>
        placeLine(lens, f, a, seen[(i + 1) % seen.length]!, STEPS)
      )
    )
  }
  const line = ([a, b]: readonly [Vec3, Vec3]) => {
    const seen = lens === "pinhole" ? clipAhead([a, b], NEAR) : [a, b]
    return seen.length < 2
      ? ""
      : svgPoints(placeLine(lens, f, seen[0]!, seen[1]!, 2 * STEPS))
  }
  return (
    <svg
      viewBox="-160 -120 320 240"
      role="img"
      aria-label={
        lens === "pinhole"
          ? "핀홀 카메라로 본 복도. 문과 바닥의 선이 모두 곧습니다."
          : "어안렌즈로 본 복도. 문과 바닥의 선이 바깥쪽으로 휘어 있습니다."
      }
    >
      {FACES.slice(0, 2).map(({ kind, corners }, i) => (
        <polygon key={i} className={kind} points={outline(corners)} />
      ))}
      {TILES.map((tile, i) => (
        <polyline key={i} points={line(tile)} />
      ))}
      {[...FACES.slice(2), ...CRATE].map(({ kind, corners }, i) => (
        <polygon key={i} className={kind} points={outline(corners)} />
      ))}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          border: 1px solid var(--fr-faint);
          border-radius: 0.25rem;
          background: var(--study-blue-soft);
        }
        polygon {
          stroke: var(--study-ink);
          stroke-width: 1px;
          stroke-linejoin: round;
        }
        polyline {
          fill: none;
          stroke: var(--study-line);
          stroke-width: 1px;
        }
        .ceiling {
          fill: var(--study-panel);
        }
        .floor {
          fill: var(--study-grid);
        }
        .wall {
          fill: var(--study-grid);
        }
        .end {
          fill: var(--study-blue-soft);
        }
        .door {
          fill: var(--study-cyan);
        }
        .crate {
          fill: var(--study-orange);
        }
        .lid {
          fill: var(--study-orange);
        }
      `}</style>
    </svg>
  )
}

export function RoomViews() {
  const id = useId()
  const [degrees, setDegrees] = useState(60)
  const wide = degrees * DEG
  const possible = degrees < 180
  const share = (lens: Mapping) =>
    `${fmt(100 * middleShare(lens, BOX_ANGLE, wide), 1)}%`
  return (
    <RebuiltFigure
      label="같은 복도를 핀홀 카메라와 어안렌즈로 찍어 비교하는 실습"
      title="넓게 찍으면 두 사진이 얼마나 달라질까요?"
      source={{
        name: "Chi 외, Universal Manipulation Interface, 3쪽 그림 3",
        href: "https://arxiv.org/pdf/2402.10329v3#page=3",
      }}
      note="원본은 로봇의 손에 단 카메라의 사진 두 장을 비교합니다. 여기서는 복도와 상자의 크기를 수업에서 정하고 두 렌즈의 식으로 계산해 그렸습니다."
    >
      <RangeField
        id={`${id}-fov`}
        label="화각"
        value={degrees}
        min={60}
        max={180}
        step={5}
        display={`${degrees}°`}
        onChange={setDegrees}
      />
      <Verdict tone={possible ? "stick" : "slip"}>
        <span role="status">
          {possible
            ? `두 사진 모두 왼쪽 끝에서 오른쪽 끝까지 ${degrees}°를 담았습니다.`
            : "핀홀 카메라로는 화각 180°인 사진을 만들 수 없습니다."}
        </span>
      </Verdict>
      <div className="pair">
        <div>
          <h4>핀홀 카메라</h4>
          {possible ? (
            <Picture lens="pinhole" wide={wide} />
          ) : (
            <p className="none">
              옆에서 오는 빛은 아무리 큰 사진과도 만나지 않습니다.
            </p>
          )}
        </div>
        <div>
          <h4>어안렌즈 (r = fθ)</h4>
          <Picture lens="equidistant" wide={wide} />
        </div>
      </div>
      <Values
        items={[
          [
            "핀홀 사진에서 주황색 상자의 너비",
            possible ? share("pinhole") : "사진 없음",
          ],
          ["어안 사진에서 주황색 상자의 너비", share("equidistant")],
        ]}
      />
      <p>사진 전체의 너비를 100%로 했습니다. 상자는 4 m 앞에 있습니다.</p>
      <style jsx>{`
        .pair {
          display: grid;
          gap: 0.75rem;
          margin-bottom: 0.6rem;
        }
        .pair > div {
          min-width: 0;
        }
        h4 {
          margin: 0 0 0.3rem;
          font-size: 0.9rem;
          font-weight: 600;
        }
        .none {
          display: grid;
          place-items: center;
          aspect-ratio: 4 / 3;
          margin: 0;
          padding: 1rem;
          border: 1px dashed var(--fr-faint);
          border-radius: 0.25rem;
          text-align: center;
        }
        p {
          margin: 0.4rem 0 0;
          color: var(--fr-muted);
          font-size: 0.85rem;
        }
        @container (min-width: 560px) {
          .pair {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          }
        }
      `}</style>
    </RebuiltFigure>
  )
}
