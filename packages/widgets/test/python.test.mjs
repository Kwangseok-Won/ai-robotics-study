import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { beforeAll, expect, it, vi } from "vitest"
import { readNumpyWheel, wheelDirectory } from "../scripts/pyodide-wheel.mjs"
import { countDownloads } from "../src/python-downloads.mjs"
import { loadLessonPackages } from "../src/python-packages.mjs"

// Keep Node's native resolution for the WebAssembly and standard library.
const { loadPyodide } = createRequire(import.meta.url)("pyodide")
let runtime
beforeAll(async () => {
  await readNumpyWheel()
  runtime = await loadPyodide({
    jsglobals: Object.create(null),
    // Use the verified copy for both the Node package cache and its fallback.
    packageBaseUrl: wheelDirectory,
  })
  await loadLessonPackages(runtime, "import numpy as np")
  runtime.setStdin({ error: true })
}, 60000)

it.each([
  ["# import numpy\nprint('numpy')", []],
  ["import numpy.", []],
  ["import scipy", []],
  ["import numpy as np", ["numpy"]],
  ["from numpy.linalg import norm", ["numpy"]],
  ["import numpy, scipy", ["numpy"]],
])("selects only local packages for %s", async (source, expected) => {
  // Use Pyodide's parser but record requests without fetching any packages.
  const requests = []
  await loadLessonPackages(
    {
      pyodide_py: runtime.pyodide_py,
      loadedPackages: runtime.loadedPackages,
      loadPackage: (name) => requests.push(name),
    },
    source
  )
  expect(requests).toEqual(expected)
})

it("lets the browser hand over the NumPy wheel part by part", async () => {
  const requests = []
  await loadLessonPackages(
    {
      pyodide_py: runtime.pyodide_py,
      loadedPackages: runtime.loadedPackages,
      loadPackage: (name, options) => requests.push({ name, ...options }),
    },
    "import numpy as np"
  )
  expect(requests).toMatchObject([{ name: "numpy", checkIntegrity: false }])
})

// The smallest WebAssembly module, sent in two parts.
const wasmParts = [
  new Uint8Array([0x00, 0x61, 0x73, 0x6d]),
  new Uint8Array([0x01, 0x00, 0x00, 0x00]),
]

it("reports every downloaded part and leaves the response alone", async () => {
  const responses = {
    module: new Response(
      new ReadableStream({
        start(controller) {
          for (const part of wasmParts) controller.enqueue(part)
          controller.close()
        },
      }),
      { headers: { "content-type": "application/wasm" } }
    ),
    text: new Response("NumPy"),
    empty: new Response(null, { status: 204 }),
  }
  const scope = { fetch: async (name) => responses[name] }
  const reports = []
  const fail = vi.fn()
  countDownloads(scope, (bytes) => reports.push(bytes), fail)

  // Chrome keeps compiled WebAssembly only for a response of its own.
  const module = scope.fetch("module")
  expect(await module).toBe(responses.module)
  expect(await WebAssembly.compileStreaming(module)).toBeInstanceOf(
    WebAssembly.Module
  )
  await vi.waitFor(() => expect(reports).toEqual([4, 8]))
  // The count goes on from file to file.
  expect(await (await scope.fetch("text")).text()).toBe("NumPy")
  await vi.waitFor(() => expect(reports).toEqual([4, 8, 13]))
  expect((await scope.fetch("empty")).body).toBeNull()
  expect(fail).not.toHaveBeenCalled()
})

it.each([
  ["a lost connection", () => Promise.reject(new TypeError("offline"))],
  ["a missing file", async () => new Response("Not found", { status: 404 })],
  [
    "a download that breaks off",
    async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(wasmParts[0])
          },
          pull(controller) {
            controller.error(new TypeError("connection closed"))
          },
        })
      ),
  ],
])("reports %s", async (_, download) => {
  const scope = { fetch: download }
  const fail = vi.fn()
  countDownloads(scope, () => {}, fail)
  // Pyodide's own request may fail or succeed. The page hears about it anyway.
  await scope.fetch("pyodide.asm.wasm").catch(() => {})
  await vi.waitFor(() => expect(fail).toHaveBeenCalledOnce())
})

function run(source) {
  const lines = []
  runtime.setStdout({ batched: (line) => lines.push(line) })
  // Each example must work independently of all imports and variables above.
  const globals = runtime.runPython("dict()")
  try {
    runtime.runPython(source, { globals, filename: "lesson.py" })
    return lines.join("\n")
  } finally {
    globals.destroy()
  }
}

it("computes a vector norm with the local Pyodide NumPy wheel", () => {
  expect(
    run("import numpy as np\nprint(np.__version__, np.linalg.norm([3, 4]))")
  ).toBe("2.4.6 5.0")
})

it("keeps a zero rate but skips normalization at zero displacement", () => {
  const source = readFileSync(
    new URL(
      "../../../content/lessons/code/directional-derivative.py",
      import.meta.url
    ),
    "utf8"
  )
  const still = source.replace(
    "d = np.array([3.0, 4.0])",
    "d = np.array([0.0, 0.0])"
  )
  expect(run(still)).toContain(
    "initial rate = 0.0000 C/s\nZero displacement: no unit direction."
  )
})

// Check both the starting observation and the experiment suggested in the text.
it.each([
  [
    "lagrangian-mechanics",
    "joint_2_speed = 1.0",
    "Joint 1     0.00    0.00     0.00\nJoint 2     0.00   -1.00     1.00",
    "Joint 1    -3.00    0.00    -3.00\nJoint 2    -1.00   -2.00     1.00",
  ],
  [
    "hamiltonian-mechanics",
    "momentum_first = True",
    "after one step 9.89 J\nOver the top at 4.40 s",
    "Always between 9.29 and 10.37 J",
  ],
  [
    "eulerian-path",
    'extra_bridges = ["NS"]',
    "No walk uses every bridge once",
    "All 8 bridges: W-N-S-W-N-E-S-W-E",
  ],
  [
    "flow-descriptions",
    "width_end = 3.0",
    "0.667 x 0.111 = 0.074",
    "0.400 x -0.040 = -0.016",
  ],
  [
    "chomp",
    "string_weight = 0.25",
    " 6: cost 1.42,  6.4 cm free",
    "20: cost 8.83, 13.6 cm inside a pole",
  ],
  [
    "reward-design",
    "prize = 9",
    "closer only  2 3 4 3 4 3 4 3 4 3 ...",
    "closer only  2 3 4 5 arrived",
  ],
  [
    "fisheye-lens",
    "pitch = np.radians(0)",
    "  60 deg  (1052,  271)  ( 583,  150)",
    "  60 deg  ( 941,    0)  ( 569,    0)",
  ],
  [
    "ros2-names",
    'rules = {"/cmd_vel": "cmd_vel"}',
    "/cmd_vel -> /cmd_vel\n~/status -> /robot_b/driver/status",
    "/cmd_vel -> /robot_b/cmd_vel\n~/status -> /robot_b/driver/status",
  ],
  [
    "mppi-rollout",
    "plans = 120",
    "60 plans take 29 ms: 3 ticks late\nThe pole stood for 4 s",
    "120 plans take 58 ms: 6 ticks late\nThe pole fell after 1.05 s",
  ],
  [
    "manipulation",
    "finger_speed = 0.6",
    "The centre stops at 12.0 cm, between the fingers.",
    "After 0.78 s the centre passes the left finger: the stick falls.",
  ],
  [
    "arm-triangles",
    "line_distance = 0.54",
    " 10 cm along the line: elbow  83.3 deg, opening at   7.7 deg/s",
    " 10 cm along the line: elbow   6.3 deg, opening at  69.8 deg/s",
  ],
  // triangulation
  [
    "triangulation",
    "distance = 20.0",
    "middle 68 % of the answers: 4.44 m to 5.70 m, half of that 0.625 m",
    "pairs whose directions never meet: 218 of 10000",
  ],
  [
    "small-rotations",
    'rule = "half"',
    "36      71.622 %       3.5900 deg",
    "36       0.000 %       0.9097 deg",
  ],
  // harmonic-potential
  [
    "harmonic-potential",
    "start = (18, 20)",
    "Counted at the goal:  1630 of 10000 walkers",
    "Counted at the goal:  0 of 10000 walkers",
  ],
  // sensor-angles
  [
    "sensor-angles",
    "error = 0.0001",
    "tilt 90 deg: arcsin is off by 8.1096 deg, atan2 by 0.0000 deg",
    "tilt 90 deg: arcsin is off by 0.8103 deg, atan2 by 0.0000 deg",
  ],
  // great-circle
  [
    "great-circle",
    "real = np.float32",
    "true      100 m: arccos     100.0 m, haversine     100.0 m",
    "true      100 m: arccos       0.0 m, haversine     100.2 m\n" +
      "true     1000 m: arccos       0.0 m, haversine     999.7 m\n" +
      "true    10000 m: arccos    9837.3 m, haversine   10000.0 m\n" +
      "true   100000 m: arccos   99984.4 m, haversine  100000.2 m",
  ],
  // vibration
  [
    "vibration",
    "n_waves = 50",
    "highest command: 65.39 deg at 50.0 ms",
    "highest command: 65.37 deg at 10.0 ms",
  ],
  // heat-and-waves
  [
    "heat-and-waves",
    "air_temperature = 40.0",
    "the sensor reports 2.000 m",
    "the sensor reports 1.932 m",
  ],
  [
    "autoware",
    "wheels_react_late = False",
    "Look  8.0 m ahead: 0.27 m",
    "Look  8.0 m ahead: 0.68 m",
  ],
  [
    "configuration-space-topology",
    "joint_2_deg = 60",
    "A gap = -0.3112",
    "C gap = 0.1971",
  ],
  ["cylindrical-coordinates", "radius_m = 4", "1.0472 m/s", "2.0944 m/s"],
  [
    "determinant-gradient",
    "learning_rate = 0.25",
    "0.8000   0.800",
    "0.5000   4.250",
  ],
  ["gaussian-vision", "y = 1.0", "Mixed: 0.00000", "Mixed: 0.36788"],
  [
    "math-basics",
    "degrees = 0.0",
    "Point (m) = -2.00 4.00",
    "Point (m) = 5.00 5.00",
  ],
  [
    "physics-basics",
    "velocity = 4.0",
    "distance = 2.00 m",
    "distance = 8.00 m",
  ],
  ["machine-basics", "mass_kg = 3.0", "Pass: 0 1 0", "Pass: 0 0 0"],
  [
    "linear-basics",
    "degrees = 0.0",
    "Estimate = 2.000 1.200",
    "Estimate = 2.000 0.000",
  ],
  [
    "probability-basics",
    "prior = 0.5",
    "Posterior: 0.5000",
    "Posterior: 0.9000",
  ],
  [
    "trigonometry",
    "degrees = 150.0",
    "Tip = 1.732 1.000",
    "Tip = -1.732 1.000",
  ],
  [
    "modern-robotics-course",
    "target = np.array([220.0, 10.0])",
    "Newton = 53.130 deg",
    "Newton = 2.603 deg",
  ],
  [
    "modern-robotics-course",
    "target = np.array([0.0, 0.0])",
    "Radius = 150.000 mm",
    "No unique bearing",
  ],
  [
    "modern-robotics-course",
    "target = np.array([0.0, 120.0])",
    "Newton = 53.130 deg",
    "Choose a closer initial angle",
  ],
  ["tf-frames", "delay = 0.5", "Displayed x = 5.00 m", "Displayed x = 4.50 m"],
  [
    "hand-eye-calibration",
    "candidate = pose(I, [1, 0, 0])",
    "Gap = 0.0000\nGap = 1.4142",
    "Gap = 0.0000\nGap = 0.0000",
  ],
  [
    "denavit-hartenberg",
    "phi_deg = 0",
    "Marker = 2.0000 -1.0000 1.0000",
    "Marker = 3.0000 -1.0000 0.0000",
  ],
  [
    "engineering-dynamics",
    "height = 0.3",
    "Limit = 2.50 m/s^2",
    "Limit = 3.00 m/s^2",
  ],
  [
    "newton-euler",
    "degrees = 90",
    "Torques = 13.00 4.50 Nm",
    "Torques = 7.00 3.00 Nm",
  ],
  [
    "rotating-frames",
    "speed = -1.0",
    "Acceleration = -2.00 2.00 m/s^2",
    "Acceleration = -2.00 -2.00 m/s^2",
  ],
  [
    "twist-jacobians",
    "cases = [[0, 0]]",
    "-0.8  1.0",
    "0.0  0.0  0.0 |  0.0  0.0  0.0",
  ],
  ["arm-statics", "cases = [(90, -2, -3, 0)]", "1.4 -1.6", "-1.4  1.6"],
  ["manipulability", "angles = [5]", "1.3972  0.5726", "1.9679  0.0354"],
  ["urdf", "cases = [(0, -90)]", "1.0000  0.8000", "1.0000 -0.8000"],
  ["body-poe", "cases = [(0, 0, 90)]", "3.2000 -1.0000", "1.8000  0.4000"],
  ["adjoint", "rate = 1.0", "Power = 4.0 4.0 W", "Power = 2.0 2.0 W"],
  [
    "projective-transforms",
    "scale = 2.0",
    "Depth = 6.4 m\nPixel = 210.0 240.0",
    "Depth = 12.8 m\nPixel = 210.0 240.0",
  ],
  [
    "projective-transforms",
    "sine = 0.0",
    "Far width = 100.0 px",
    "Far width = 160.0 px",
  ],
  [
    "homogeneous-transforms",
    "p_sb = np.array([0, 0, 0])",
    "Point P in S = 3 3 0 1\nDisplacement in S = 0 2 0 0\nMove then turn = -1 5 0 1",
    "Point P in S = 0 2 0 1\nDisplacement in S = 0 2 0 0\nMove then turn = 0 2 0 1",
  ],
  [
    "homogeneous-transforms",
    "q_e = np.array([0, 0, 0, 1])",
    "Q via B = 4 3 0 1\nQ in S = 4 3 0 1\nQ back in E = 1 0 0 1",
    "Q via B = 3 3 0 1\nQ in S = 3 3 0 1\nQ back in E = 0 0 0 1",
  ],
  [
    "homogeneous-transforms",
    "v_b = np.array([0, 0, 1.5, 0])",
    "3D T_bc =\n0 1 0 0\n0 0 -1 -3\n-1 0 0 -1\n0 0 0 1\n3D v in S = 1.5 -2 0 1",
    "3D v in S = 1.5 0 0 0",
  ],
  [
    "homogeneous-transforms",
    "degrees = 90",
    "Origin of D T_sb = 2 2 0 1\nOrigin of T_sb D = 0 -4 0 1\nRotated p4 = 0.5858 1.0000 1",
    "Rotated p4 = 1.0000 0.0000 1",
  ],
  ["linear-algebra", "c = 1", "Point = 5 10 4", "Point = 3 7 3"],
  ["ode-systems", "v0 = -1.0", "0.5, 0.690887", "0.5, -0.150584"],
  ["first-order-ode", "initial = 25.0", "27.030029", "25.567668"],
  ["boundary-values", "c = 1.0", "y(pi/4) = -1.000", "y(pi/4) = 1.000"],
  ["differential-equations", "v0 = 4.0", "v(1) = 1.264241", "v(1) = 2.735759"],
  [
    "calculus-basics",
    "steps = 8",
    "Euler x(2) = 0.00 m",
    "Euler x(2) = 0.50 m",
  ],
  [
    "control-basics",
    "gain = 4.0",
    "Position = 0.7500 m",
    "Position = 1.0000 m",
  ],
  ["ml-basics", "steps = 2", "Line loss: 1.0000", "Line loss: 0.8958"],
  ["vector-fields", "scale = 4.0", "Covariance: 0.250", "Covariance: 0.125"],
  [
    "jacobian-lab",
    "degrees = 0.0",
    "Exact: 1.14301 -2.29038 rad/s",
    "Exact: horizontal motion unavailable",
  ],
  [
    "directional-derivative",
    "d = np.array([-2.0, 1.0])",
    "slope = 4.4000 C/m",
    "slope = 0.0000 C/m",
  ],
  [
    "forward-kinematics-3r",
    "joints_deg = [0, 90, 0]",
    "(1.4595, 1.3763)",
    "(1.0000, 1.2000)",
  ],
  ["friction-cone", "pull_n = 6", "Net force = 0.00 N", "Net force = 2.00 N"],
  [
    "grid-search-heuristics",
    "start_deg = 350",
    "Torus = 12 steps",
    "Torus = 7 steps",
  ],
  [
    "kalman-filter",
    "sensor_sd = 1.0",
    "Kalman gain = 0.8000",
    "Kalman gain = 0.5000",
  ],
  [
    "lqr-mpc",
    "terminal_weight = 2",
    "First move = -1.3333",
    "First move = -2.0000",
  ],
  [
    "mahalanobis",
    "rho = -0.8",
    "A  d^2 = 1.1111  keep",
    "B  d^2 = 1.1111  keep",
  ],
  [
    "matrix-exponential",
    "angle_deg = -30",
    "0.8660, 0.2500, -0.4330",
    "0.8660, -0.2500, 0.4330",
  ],
  ["mujoco-mpc", "r = 0", "Best plan = B", "Best plan = A"],
  ["mujoco-wasm", "speed_rad_s = 1", "torque = 33.51", "torque = 17.51"],
  ["non-euclidean", "progress = 1", "(-1.0000, 0.0000)", "(-0.9848, -0.1736)"],
  ["norm-softmax", "temperature = 0.5", "0.6590   0.8808", "0.8638   0.8808"],
  [
    "policy-gradient",
    "epsilon = 0.4",
    "0.8 1.60 0.40 2.16 -1.44 0.36",
    "0.8 1.60 0.40 2.52 -1.08 0.72",
  ],
  [
    "orb-slam",
    "u_right = [336, 348, 353]",
    "354  6 8.00 0.80  6.857   3.80 10.00",
    "353  7 6.86 0.69  6.000   3.69  8.86",
  ],
  [
    "opennav",
    "include_cart = True",
    "Blocked cells = 6\nShortest path = 9 m",
    "Blocked cells = 7\nShortest path = 11 m",
  ],
  [
    "osqp",
    "limit = 2.0",
    "Plan = (-1.5000, -1.2500)",
    "Plan = (-2.0000, -1.0000)",
  ],
  ["particle-filter", "use_wall = True", "(39.34%)", "(96.47%)"],
  [
    "polar-coordinates",
    "heading_deg = 0",
    "World = (1.0000, 1.0000)",
    "World = (2.0000, 0.7321)",
  ],
  [
    "riccati",
    "terminal_weight = sqrt(2)",
    "0.000        1.836",
    "0.707        0.972",
  ],
  [
    "robot-digital-twin",
    "t = 5",
    "East = 20.0000 m, North = 20.0000 m",
    "East = 14.1421 m, North = 5.8579 m",
  ],
  [
    "robot-vision",
    "depth = 4.0",
    "Forward only: (257.50, 315.00)",
    "Forward only: (288.75, 277.50)",
  ],
  [
    "rviz-gazebo",
    "tf_x_m = 0.0",
    "0  2.7500  4.0000  1.0000  0.4000",
    "0  2.7500  3.7500  1.0000  0.4000",
  ],
  ["slam", "reading_a = 5.0", "B = 8.25 m", "B = 7.75 m"],
  ["spherical-coordinates", "phi_deg = 90", "1.0472 m/s", "2.0944 m/s"],
  ["virtual-potential-fields", "gap = 1.2", "Next x = 3.100", "Next x = 3.178"],
  ["yolo-robot-arm", "height = 0.0", "Error = 8.5 mm", "Error = 45.2 mm"],
])(
  "runs %s in Pyodide before and after the edit",
  (slug, edit, initial, changed) => {
    const source = readFileSync(
      new URL("../../../content/lessons/code/" + slug + ".py", import.meta.url),
      "utf8"
    )
    const variable = edit.split(" ")[0]
    const revised = source.replace(
      new RegExp("^" + variable + " = .*$", "m"),
      edit
    )
    expect(revised).not.toBe(source)
    expect(run(source)).toContain(initial)
    expect(run(revised)).toContain(changed)
  }
)
