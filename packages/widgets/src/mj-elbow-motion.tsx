"use client"

import type { MainModule } from "@mujoco/mujoco"
import { useMemo } from "react"
import { useMjModel, type Sim } from "./mj-shared"
import { MotionComparison } from "./mj-motion-comparison"

export function elbowRun(
  mj: MainModule,
  { model, data }: Sim,
  update: boolean
) {
  mj.mj_resetData(model, data)
  const frames = []
  const steps = Math.round(1 / model.opt.timestep)
  for (let k = 0; k <= steps; k++) {
    if (k === 0 || update) {
      // Inverse dynamics proposes a torque. Only the forward solver advances
      // the arm. Neither run imposes positions or velocities.
      data.qacc.set([1, 2])
      mj.mj_inverse(model, data)
      data.qfrc_applied.set(data.qfrc_inverse)
    }
    if (k % 10 === 0) {
      mj.mj_forward(model, data)
      // Body 2 starts at the elbow. Its COM is half way to the tip.
      const x = data.xpos[6]!,
        y = data.xpos[7]!
      frames.push({
        time: data.time,
        elbow: [x, y] as const,
        tip: [2 * data.xipos[6]! - x, 2 * data.xipos[7]! - y] as const,
        shoulderTorque: data.qfrc_applied[0]!,
        elbowTorque: data.qfrc_applied[1]!,
        elbowAcceleration: data.qacc[1]!,
      })
    }
    if (k < steps) mj.mj_step(model, data)
  }
  return frames
}

export function ElbowMotion({ mj, xml }: { mj: MainModule; xml: string }) {
  const sim = useMjModel(mj, xml)
  const runs = useMemo(
    () =>
      sim && {
        updated: elbowRun(mj, sim, true),
        fixed: elbowRun(mj, sim, false),
      },
    [mj, sim]
  )
  if (!runs) return null
  return (
    <MotionComparison
      title="시간에 따른 팔의 움직임"
      question="출발할 때 구한 토크로 1초 내내 가속할 수 있을까요?"
      runs={[
        ["토크 갱신", runs.updated],
        ["토크 고정", runs.fixed],
      ]}
      describe={(f) =>
        `토크 (${f.shoulderTorque.toFixed(2)}, ${f.elbowTorque.toFixed(2)}) N·m · 팔꿈치 각가속도 ${f.elbowAcceleration.toFixed(2)} rad/s²`
      }
    />
  )
}
