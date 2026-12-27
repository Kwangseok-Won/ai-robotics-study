"use client"

import { useState } from "react"
import {
  identity3,
  mul4,
  rpToTrans,
  transToRp,
  type Mat3,
  type Vec3,
} from "@workspace/kinematics/se3"

import { Choices, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"

// The measurements stay fixed when the learner changes the mount estimate.
const motions = {
  y: {
    rotation: [
      [0, 0, 1],
      [0, 1, 0],
      [-1, 0, 0],
    ],
    camera: [0, 1, 0],
    hand: [-1, 1, -1],
  },
  z: {
    rotation: [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
    camera: [0, 0, 0],
    hand: [-1, 1, 0],
  },
} satisfies Record<string, { rotation: Mat3; camera: Vec3; hand: Vec3 }>
type Axis = keyof typeof motions

export function compareMount(axis: Axis, x: number, y: number) {
  const { rotation, camera, hand } = motions[axis]
  const a = rpToTrans(rotation, camera)
  const b = rpToTrans(rotation, hand)
  const guess = rpToTrans(identity3(), [x, y, 0])
  const left = transToRp(mul4(a, guess)).p
  const right = transToRp(mul4(guess, b)).p
  return {
    left,
    right,
    gap: Math.hypot(left[0] - right[0], left[1] - right[1], left[2] - right[2]),
  }
}

const coordinates = (p: Vec3) => "(" + p.join(", ") + ")"
const choices = (labels: string[]) =>
  labels.map((value) => ({ value, label: value }))

export function HandEyeLab() {
  const [axis, setAxis] = useState<Axis>("y")
  const [x, setX] = useState("1")
  const [y, setY] = useState("1")
  const { left, right, gap } = compareMount(axis, Number(x), Number(y))
  // Both paths agree along the axis of rotation. Project onto its normal plane.
  const screenX = (p: Vec3) => 144 + 46 * p[0]
  const screenY = (p: Vec3) => 128 - 46 * p[axis === "y" ? 2 : 1]
  const readout = `AX = ${coordinates(left)} · XB = ${coordinates(right)}`
  return (
    <RebuiltFigure
      label="장착 위치에 따라 달라지는 두 경로의 끝점"
      title="두 경로로 계산한 손끝이 일치할까요?"
      source={{
        name: "Modern Robotics 연습문제 3.25, 그림 3.31",
        href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=145",
      }}
      note="첫 번째 동작은 정오표를 반영했습니다. 두 번째 동작과 장착 위치 후보는 수업용입니다. 한 칸은 길이 한 단위입니다."
    >
      <Choices<Axis>
        label="동작"
        value={axis}
        onChange={setAxis}
        options={[
          { value: "y", label: "y축 90°" },
          { value: "z", label: "z축 90°" },
        ]}
      />
      <Choices
        label="장착 x"
        value={x}
        onChange={setX}
        options={choices(["0", "1", "2"])}
      />
      <Choices
        label="장착 y"
        value={y}
        onChange={setY}
        options={choices(["-1", "0", "1"])}
      />
      <svg
        width="100%"
        viewBox="0 0 288 252"
        style={{ display: "block", margin: "auto", maxWidth: 380 }}
        role="img"
        aria-label={readout}
        fill="currentColor"
        fontSize={14}
        textAnchor="middle"
      >
        {[-2, -1, 0, 1, 2].map((i) => (
          <g key={i}>
            <path
              d={`M52 ${128 - i * 46}h184 M${144 + i * 46} 36v184`}
              stroke={i === 0 ? "currentColor" : "var(--fr-border)"}
            />
            <text x={144 + i * 46} y={241}>
              {i}
            </text>
            <text x={31} y={133 - i * 46}>
              {i}
            </text>
          </g>
        ))}
        <text x={256} y={133}>
          x
        </text>
        <text x={144} y={18}>
          {axis === "y" ? "z" : "y"}
        </text>
        <line
          x1={screenX(left)}
          y1={screenY(left)}
          x2={screenX(right)}
          y2={screenY(right)}
          stroke="currentColor"
          strokeDasharray="4 3"
        />
        <circle
          cx={screenX(left)}
          cy={screenY(left)}
          r={11}
          stroke="var(--fr-accent)"
          strokeWidth={3}
          fill="none"
        />
        <rect
          x={screenX(right) - 5}
          y={screenY(right) - 5}
          width={10}
          height={10}
          fill="var(--fr-force)"
        />
      </svg>
      <div aria-live="polite">
        <div>파란 원 AX = {coordinates(left)}</div>
        <div>분홍 네모 XB = {coordinates(right)}</div>
        <strong>두 점 사이 거리 {fmt(gap, 3)}</strong>
      </div>
      <p>
        카메라 1에서 본 손끝 2의 좌표입니다. {axis === "y" ? "x와 z" : "x와 y"}
        를 눈금에서 읽으세요. 회전축 방향의 좌표는 두 경로에서 같습니다.
      </p>
    </RebuiltFigure>
  )
}
