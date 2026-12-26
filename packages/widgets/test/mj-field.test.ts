import loadMujoco from "@mujoco/mujoco"
import { expect, it } from "vitest"
import reference from "../../kinematics/fixtures/gaussian-fields.json"
import { fieldXml, scanField } from "../src/mj-field-model"
import { fieldOrbit } from "../src/spatial-fields"
const mj = await loadMujoco()
it.each([0, 1] as const)(
  "matches MuJoCo sensors and the 3D path with offset %d to Modern Robotics",
  (offset) => {
    const model = mj.MjModel.from_xml_string(fieldXml(offset))
    const data = new mj.MjData(model)
    try {
      const frames = scanField(mj, { model, data })
      const spatial = fieldOrbit(offset)
      const check = reference.orbit.filter(([d]) => d === offset)
      expect(frames).toHaveLength(check.length)
      for (const [i, r] of frames.entries()) {
        const [, angle, x, y] = check[i]!
        const pose = spatial.at(angle!)
        expect(pose.focus[0]).toBeCloseTo(x!, 12)
        expect(pose.focus[1]).toBeCloseTo(y!, 12)
        ;[r.degrees, r.x, r.y, r.vx, r.vy, r.light, r.rate].forEach((v, j) =>
          expect(v).toBeCloseTo(check[i]![j + 1]!, 11)
        )
      }
    } finally {
      data.delete()
      model.delete()
    }
  }
)
