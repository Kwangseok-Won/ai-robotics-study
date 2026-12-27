import loadMujoco, { type MainModule } from "@mujoco/mujoco"
import { urdfPose } from "@workspace/kinematics/urdf"
import { beforeAll, expect, it } from "vitest"
import { urdfSweep, urdfXml } from "../src/mj-urdf-model"

let mj: MainModule
beforeAll(async () => {
  mj = await loadMujoco()
})

it("reads the branched URDF and follows both named fixed frames through 19 poses", () => {
  const model = mj.MjModel.from_xml_string(urdfXml)
  const data = new mj.MjData(model)
  try {
    expect(model.nq).toBe(2)
    const samples = urdfSweep(mj, { model, data })
    expect(samples).toHaveLength(19)
    for (const [i, sample] of samples.entries()) {
      expect(sample.angle).toBe(5 * i)
      const reference = urdfPose(0, 5 * i)
      for (const point of ["tip", "camera", "elbow"] as const) {
        expect(sample[point]).toEqual(
          reference[point].map((v) => expect.closeTo(v, 11))
        )
      }
      expect(sample.camera).toEqual([0.5, 0.2])
    }
    const display = (i: number) => samples[i]!.tip.map((n) => n.toFixed(4))
    expect(display(0)).toEqual(["1.8000", "0.0000"])
    expect(display(9)).toEqual(["1.5657", "0.5657"])
    expect(display(18)).toEqual(["1.0000", "0.8000"])
    expect(data.time).toBe(0)
  } finally {
    data.delete()
    model.delete()
  }
})

it("rotates the camera with upper when J1 turns, independently of J2", () => {
  const model = mj.MjModel.from_xml_string(urdfXml)
  const data = new mj.MjData(model)
  try {
    const joint = mj.mj_name2id(model, mj.mjtObj.mjOBJ_JOINT.value, "J1")
    const camera = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, "camera")
    data.qpos[model.jnt_qposadr[joint]!] = Math.PI / 2
    mj.mj_forward(model, data)
    expect(data.xpos[3 * camera]).toBeCloseTo(-0.2, 11)
    expect(data.xpos[3 * camera + 1]).toBeCloseTo(0.5, 11)
    expect(urdfSweep(mj, { model, data })[0]!.camera).toEqual([0.5, 0.2])
  } finally {
    data.delete()
    model.delete()
  }
})
