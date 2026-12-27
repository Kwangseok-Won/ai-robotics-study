"use client"
import type { MainModule } from "@mujoco/mujoco"
import { FrameSensors } from "./mj-frame-sensors"

export default function ChassisVelocity({ mj }: { mj: MainModule }) {
  return <FrameSensors mj={mj} board={false} />
}
