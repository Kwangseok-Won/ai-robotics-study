import type { MainModule } from "@mujoco/mujoco"
import { ORB_CAMERA } from "@workspace/kinematics/orb-slam"
import type { Sim } from "./mj-shared"

const { cx, cy, fx, uLeft } = ORB_CAMERA
const optics = `resolution="${2 * cx} ${2 * cy}" sensorsize="0.0064 0.0048" focalpixel="${fx} ${fx}"`

/** Parallel pinhole cameras. Both sensors observe the same named site. */
export const stereoXml = `<mujoco model="stereo pair">
  <worldbody>
    <camera name="left" ${optics}/>
    <body name="slider" mocap="true">
      <camera name="right" ${optics}/>
    </body>
    <body name="target" mocap="true">
      <site name="corner" size="0.005"/>
    </body>
  </worldbody>
  <sensor>
    <camprojection site="corner" camera="left"/>
    <camprojection site="corner" camera="right"/>
  </sensor>
</mujoco>`

/** Move the site along one ray of the left camera. Both distances are in metres. */
export function measureStereo(
  mj: MainModule,
  { model, data }: Sim,
  baseline: number,
  depth: number
) {
  const x = ((uLeft - cx) * depth) / fx
  // In MuJoCo a camera looks along its local negative z axis.
  data.mocap_pos.set([baseline, 0, 0, x, 0, -depth])
  mj.mj_forward(model, data)
  const pixels = data.sensordata as Float64Array
  const left = pixels[0]!
  const right = pixels[2]!
  const disparity = left - right
  return {
    left,
    right,
    disparity,
    estimatedDepth:
      baseline > 0 && disparity > 0 ? (fx * baseline) / disparity : null,
  }
}
