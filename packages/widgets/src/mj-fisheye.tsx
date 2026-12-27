"use client"

/** A robot hand that looks for a cup with a pinhole camera or with a fisheye camera. */

import type { MainModule } from "@mujoco/mujoco"
import { useEffect, useId, useMemo, useRef, useState } from "react"

import { placeLine } from "@workspace/kinematics/fisheye"
import type { Vec3 } from "@workspace/kinematics/se3"

import {
  DEG,
  FrictionFigure,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import {
  CUP,
  FOCAL,
  LENS,
  LENS_OF,
  PICTURE,
  READINGS,
  STEP,
  TABLE,
  VIEW,
  fromHand,
  openHand,
  wayTo,
  type Camera,
  type Hand,
  type Reading,
} from "./mj-fisheye-model"
import { svgNum, svgPoints } from "./svg-number"

const SPACING = 0.1
const lines = (count: number) =>
  Array.from({ length: 2 * count + 1 }, (_, i) => (i - count) * SPACING)
const segment = (a: Vec3, b: Vec3) => [a, b] as const
/** The squares drawn on the table. */
const GRID = [
  ...lines(Math.round(TABLE[0] / SPACING)).map((x) =>
    segment([x, -TABLE[1], 0], [x, TABLE[1], 0])
  ),
  ...lines(Math.round(TABLE[1] / SPACING)).map((y) =>
    segment([-TABLE[0], y, 0], [TABLE[0], y, 0])
  ),
]
const ring = (z: number): Vec3[] =>
  Array.from({ length: 33 }, (_, i) => {
    const turn = (i / 16) * Math.PI
    return [CUP.radius * Math.cos(turn), CUP.radius * Math.sin(turn), z]
  })
const RIM = ring(CUP.height)
const FOOT = ring(0)
const WALL = RIM.slice(1).map((_, i) => [
  FOOT[i]!,
  FOOT[i + 1]!,
  RIM[i + 1]!,
  RIM[i]!,
])

/** What the camera sees from a hand at x. */
function View({ eye, x }: { eye: Camera; x: number }) {
  const draw = (points: readonly Vec3[], steps: number) =>
    svgPoints(
      points
        .slice(1)
        .flatMap((b, i) =>
          placeLine(
            LENS_OF[eye],
            FOCAL[eye],
            fromHand(x, points[i]!),
            fromHand(x, b),
            steps
          )
        )
    )
  return (
    <svg
      viewBox={`${-PICTURE / 2} ${-PICTURE / 2} ${PICTURE} ${PICTURE}`}
      role="img"
      aria-label={
        eye === "pinhole"
          ? "핀홀 카메라가 본 탁자. 칸의 선이 곧습니다."
          : "어안 카메라가 본 탁자. 칸의 선이 바깥쪽으로 휘어 있습니다."
      }
    >
      <polygon
        className="table"
        points={draw(
          [
            [-TABLE[0], -TABLE[1], 0],
            [TABLE[0], -TABLE[1], 0],
            [TABLE[0], TABLE[1], 0],
            [-TABLE[0], TABLE[1], 0],
            [-TABLE[0], -TABLE[1], 0],
          ],
          30
        )}
      />
      {GRID.map((line, i) => (
        <polyline key={i} points={draw(line, 30)} />
      ))}
      {WALL.map((piece, i) => (
        <polygon
          key={i}
          className="wall"
          points={draw([...piece, piece[0]!], 1)}
        />
      ))}
      <polygon className="rim" points={draw(RIM, 1)} />
      <path d="M-12 0H12M0 -12V12" />
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 17rem;
          margin: 0 auto;
          border: 1px solid var(--fr-faint);
          border-radius: 0.25rem;
          background: var(--study-line);
        }
        .table {
          fill: var(--study-bg);
        }
        polyline {
          fill: none;
          stroke: var(--study-grid);
          stroke-width: 2px;
        }
        .wall {
          fill: var(--study-orange);
          stroke: var(--study-orange);
          stroke-width: 1px;
        }
        .rim {
          fill: color-mix(in srgb, var(--study-orange) 60%, var(--study-bg));
          stroke: var(--study-ink);
          stroke-width: 3px;
        }
        path {
          fill: none;
          stroke: var(--study-blue);
          stroke-width: 4px;
        }
      `}</style>
    </svg>
  )
}

const SCALE = 150
const across = (x: number) => svgNum(180 + SCALE * x)
const GROUND = 86

export default function FisheyeLab({ mj }: { mj: MainModule }) {
  const id = useId()
  const [hand, setHand] = useState<Hand | null>(null)
  const [reading, setReading] = useState<Reading>("pinhole")
  const [x, setX] = useState(-0.45)
  const [moving, setMoving] = useState(false)
  const [done, setDone] = useState(false)
  const frame = useRef(0)

  useEffect(() => {
    const opened = openHand(mj)
    setHand(opened)
    return () => {
      cancelAnimationFrame(frame.current)
      opened.dispose()
      setHand(null)
      setMoving(false)
    }
  }, [mj])

  const eye = READINGS[reading].camera
  const seen = useMemo(() => hand?.look(eye, x), [hand, eye, x])
  if (!hand || !seen) return null
  const way = wayTo(reading, seen[0])
  // A new camera or place ends a move that is still running.
  const change = (update: () => void) => {
    cancelAnimationFrame(frame.current)
    setMoving(false)
    update()
    setDone(false)
  }
  const go = () => {
    if (way === null) return
    const path = hand.move(x, x + way)
    const finish = () => {
      setX(path.at(-1)!)
      setMoving(false)
      setDone(true)
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish()
    setMoving(true)
    const start = performance.now()
    const show = (now: number) => {
      const step = Math.floor(Math.max(0, now - start) / 1000 / STEP)
      if (step >= path.length - 1) return finish()
      setX(path[step]!)
      frame.current = requestAnimationFrame(show)
    }
    frame.current = requestAnimationFrame(show)
  }
  const left = Math.abs(x)
  const reach = LENS * Math.tan((VIEW[eye] / 2) * DEG)
  const cm = (metres: number) => `${fmt(100 * metres, 1)} cm`
  return (
    <FrictionFigure label="손에 단 카메라로 컵을 찾아가는 실습">
      <RadioChoices
        name={`${id}-reading`}
        label="카메라와 식"
        value={reading}
        options={[
          { value: "pinhole", label: "핀홀 카메라 69°" },
          { value: "fisheye", label: "어안 카메라 155°, r = fθ로 읽기" },
          { value: "mistaken", label: "어안 카메라 155°, 핀홀 식으로 읽기" },
        ]}
        onChange={(value) => change(() => setReading(value))}
      />
      <RangeField
        id={`${id}-start`}
        label="손의 자리"
        value={x}
        min={-0.9}
        max={0.9}
        step={0.05}
        display={cm(x)}
        disabled={moving}
        onChange={(value) => change(() => setX(value))}
      />
      <button type="button" disabled={moving || way === null} onClick={go}>
        사진을 보고 컵 위로 가기
      </button>
      <Verdict
        tone={
          way === null || (done && left > 0.02)
            ? "slip"
            : done
              ? "stick"
              : "neutral"
        }
      >
        <span role="status">
          {moving
            ? "손이 움직이고 있습니다."
            : way === null
              ? "컵이 사진 밖에 있습니다. 손은 어디로 갈지 알 수 없습니다."
              : done
                ? left > 0.02
                  ? `컵까지 ${cm(left)}를 남기고 멈췄습니다.`
                  : "손이 컵 바로 위에 왔습니다."
                : "컵이 사진에 보입니다."}
        </span>
      </Verdict>
      <div className="layout">
        <View eye={eye} x={x} />
        <div>
          <svg
            viewBox="0 0 360 112"
            role="img"
            aria-label={`옆에서 본 손과 컵. 손은 컵에서 ${cm(left)} 떨어져 있습니다.`}
          >
            <polygon
              className="cone"
              points={svgPoints([
                [across(x), GROUND - SCALE * LENS],
                [across(x + reach), GROUND],
                [across(x - reach), GROUND],
              ])}
            />
            <rect
              className="top"
              x={across(-TABLE[0])}
              y={GROUND}
              width={2 * TABLE[0] * SCALE}
              height="6"
            />
            <rect
              className="cup"
              x={across(-CUP.radius)}
              y={GROUND - SCALE * CUP.height}
              width={2 * CUP.radius * SCALE}
              height={SCALE * CUP.height}
            />
            <rect
              className="hand"
              x={across(x - 0.06)}
              y={GROUND - SCALE * LENS - 12}
              width={0.12 * SCALE}
              height="12"
              rx="2"
            />
            <text x="180" y="108">
              컵
            </text>
          </svg>
          <Values
            items={[
              [
                "사진 가운데에서 컵까지",
                way === null ? "사진 밖" : `${fmt(Math.abs(seen[0]), 0)}픽셀`,
              ],
              [
                "식으로 계산한 거리",
                way === null ? "알 수 없음" : cm(Math.abs(way)),
              ],
              ["컵까지 실제 거리", cm(left)],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        button {
          min-height: 2.75rem;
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
        button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        .layout {
          display: grid;
          gap: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .layout div svg {
          display: block;
          width: 100%;
          max-width: 30rem;
          margin: 0 auto 0.5rem;
        }
        .cone {
          fill: color-mix(in srgb, var(--fr-normal) 22%, transparent);
        }
        .top {
          fill: var(--fr-weight);
        }
        .cup {
          fill: var(--fr-tangent);
        }
        .hand {
          fill: var(--fr-normal);
        }
        text {
          fill: currentColor;
          font-size: 12px;
          text-anchor: middle;
        }
        @container (min-width: 620px) {
          .layout {
            grid-template-columns: 17rem minmax(0, 1fr);
            align-items: center;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
