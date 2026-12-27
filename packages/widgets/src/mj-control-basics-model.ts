import type { MainModule } from "@mujoco/mujoco"
import {
  controlPeriod,
  forceCommand,
} from "@workspace/kinematics/control-basics"
import type { Sim } from "./mj-shared"

const substeps = 5
export const cartXml = `<mujoco model="cart holding against a constant load">
  <option integrator="RK4" timestep="${controlPeriod / substeps}" gravity="0 0 0"/>
  <worldbody>
    <body name="cart">
      <joint name="slide" type="slide" axis="1 0 0"/>
      <geom type="box" size="0.06 0.03 0.03" mass="1"/>
    </body>
  </worldbody>
  <actuator><motor name="drive" joint="slide"/></actuator>
  <sensor>
    <jointpos joint="slide"/>
    <jointvel joint="slide"/>
    <actuatorfrc actuator="drive"/>
  </sensor>
</mujoco>`

export const cartControllers = ["PD", "PID"] as const
export type CartController = (typeof cartControllers)[number]

export function runCart(
  mj: MainModule,
  { model, data }: Sim,
  controller: CartController
) {
  mj.mj_resetData(model, data)
  data.qfrc_applied[0] = -1
  let integral = 0
  return Array.from({ length: 41 }, (_, k) => {
    if (k > 0) {
      for (let j = 0; j < substeps; j++) mj.mj_step(model, data)
    }
    // Refresh the sensors after the last step and again after applying the
    // new command so the force sensor reads the upcoming interval's input.
    mj.mj_forward(model, data)
    const x = data.sensordata[0]!
    const speed = data.sensordata[1]!
    const { error, p, i, d, request, nextIntegral } = forceCommand(
      controller,
      x,
      speed,
      integral
    )
    data.ctrl[0] = request
    mj.mj_forward(model, data)
    integral = nextIntegral
    return {
      time: data.time,
      x,
      speed,
      error,
      p,
      i,
      d,
      force: data.sensordata[2]!,
    }
  })
}
