"use client"

import {
  Component,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react"
import type { MainModule } from "@mujoco/mujoco"
import { loadMujoco } from "./mujoco-loader.mjs"
import styles from "./mujoco-experiment.module.css"

const hinge = () => import("./mj-hinge")
const planning = () => import("./mj-planning")
const observations = () => import("./mj-observations")
const sensors = () => import("./mj-sensors")

// Only load the selected experiment and its dependencies on demand.
export const experiments = {
  "linear-algebra": () => import("./mj-linear-basics"),
  "linear-basics": () => import("./mj-linear-basics"),
  "ode-systems": () => import("./mj-ode-systems"),
  "first-order-ode": () => import("./mj-differential-equations"),
  "boundary-values": () => import("./mj-cable"),
  "differential-equations": () => import("./mj-differential-equations"),
  "calculus-basics": () => import("./mj-calculus-basics"),
  "probability-basics": () => import("./mj-probability-basics"),
  "control-basics": () => import("./mj-control-basics"),
  "math-basics": () => import("./mj-math-basics"),
  "physics-basics": () => import("./mj-physics-basics"),
  "machine-basics": () => import("./mj-machine-basics"),
  "ml-basics": () => import("./mj-ml-basics"),
  autoware: () => import("./mj-car"),
  "modern-robotics-course": () => import("./mj-px100"),
  "engineering-dynamics": async () => ({
    default: (await import("./mj-dynamics")).TruckSweep,
  }),
  "newton-euler": async () => ({
    default: (await import("./mj-dynamics")).ElbowSweep,
  }),
  "rotating-frames": () => import("./mj-rotating-frames"),
  adjoint: () => import("./mj-adjoint"),
  "denavit-hartenberg": () => import("./mj-dh"),
  "hand-eye-calibration": () => import("./mj-hand-eye"),
  "projective-transforms": () => import("./mj-projective"),
  "tf-frames": () => import("./mj-tf"),
  "homogeneous-transforms": () => import("./mj-homogeneous"),
  trigonometry: () => import("./mj-triangles"),
  "arm-triangles": () => import("./mj-triangles"),
  triangulation: () => import("./mj-triangulation"),
  "small-rotations": () => import("./mj-gyro"),
  "harmonic-potential": () => import("./mj-harmonic"),
  "sensor-angles": () => import("./mj-tilt"),
  "great-circle": () => import("./mj-two-turns"),
  vibration: () => import("./mj-vibration"),
  "heat-and-waves": () => import("./mj-cable"),
  "lagrangian-mechanics": () => import("./mj-lagrangian"),
  "hamiltonian-mechanics": () => import("./mj-hamiltonian"),
  "eulerian-path": () => import("./mj-routes"),
  "flow-descriptions": () => import("./mj-flow"),
  chomp: () => import("./mj-chomp"),
  "matrix-exponential": hinge,
  "robot-vision": sensors,
  "yolo-robot-arm": () => import("./mj-rrrp"),
  "configuration-space-topology": planning,
  "grid-search-heuristics": planning,
  "friction-cone": () => import("./mj-friction"),
  manipulation: () => import("./mj-manipulation"),
  "lqr-mpc": hinge,
  "mujoco-mpc": () => import("./mjpc-sampling"),
  "mppi-rollout": () => import("./mj-rollout"),
  "ros2-names": () => import("./mj-names"),
  "fisheye-lens": () => import("./mj-fisheye"),
  "reward-design": () => import("./mj-reward"),
  osqp: () => import("./mj-osqp"),
  "virtual-potential-fields": planning,
  "particle-filter": observations,
  "kalman-filter": observations,
  slam: observations,
  "gaussian-vision": () => import("./mj-field"),
  "vector-fields": () => import("./mj-field"),
  "jacobian-lab": () => import("./mj-inverse"),
  "directional-derivative": () => import("./mj-directional"),
  "policy-gradient": () => import("./mj-policy-gradient"),
  "orb-slam": () => import("./mj-orb-slam"),
  "non-euclidean": hinge,
  mahalanobis: observations,
  "polar-coordinates": sensors,
  "cylindrical-coordinates": () => import("./mj-cylindrical"),
  "robot-digital-twin": () => import("./mj-twin"),
  "rviz-gazebo": () => import("./mj-rviz"),
  opennav: () => import("./mj-opennav"),
  "spherical-coordinates": () => import("./mj-spherical"),
  riccati: () => import("./mj-riccati"),
  "determinant-gradient": () => import("./mj-math"),
  "norm-softmax": () => import("./mj-math"),
}

export type ExperimentLesson = keyof typeof experiments
type Instance = {
  mj: MainModule
  Lab: ComponentType<{ mj: MainModule; lesson: string }>
}

class LabBoundary extends Component<{
  children: ReactNode
  onError: () => void
}> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function MujocoExperiment({
  lesson,
  baseUrl = "/",
}: {
  lesson: ExperimentLesson
  baseUrl?: string
}) {
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const [instance, setInstance] = useState<Instance | null>(null)
  const assets = baseUrl + "mujoco/"

  useEffect(() => {
    if (!attempt) return
    let closed = false
    Promise.all([loadMujoco(assets + "mujoco.js"), experiments[lesson]()])
      .then(([mj, { default: Lab }]) => {
        if (!closed) setInstance({ mj, Lab })
      })
      .catch(() => {
        if (!closed) setFailed(true)
      })
    return () => {
      closed = true
    }
  }, [assets, attempt, lesson])
  const busy = Boolean(attempt && !instance && !failed)
  return (
    <section
      className={`${styles.root} mj-experiment not-prose`}
      aria-label="MuJoCo WebAssembly 실습"
      data-lesson={lesson}
      aria-busy={busy}
    >
      {instance ? (
        <LabBoundary
          onError={() => {
            setInstance(null)
            setFailed(true)
          }}
        >
          <instance.Lab key={lesson} lesson={lesson} mj={instance.mj} />
        </LabBoundary>
      ) : (
        <div className="mj-row">
          <button
            type="button"
            className="mj-key"
            disabled={busy}
            onClick={() => {
              setFailed(false)
              setAttempt((n) => n + 1)
            }}
          >
            {failed
              ? "다시 불러오기"
              : busy
                ? "불러오는 중…"
                : "MuJoCo 불러오기"}
          </button>
          <span role="status">
            {failed
              ? "실습을 열 수 없습니다. 인터넷 연결과 브라우저의 WebAssembly 지원을 확인하세요."
              : busy
                ? "엔진과 실습을 준비하고 있습니다."
                : "처음 받을 때 약 6.3 MB입니다. 이 기기에서 계산합니다."}
          </span>
        </div>
      )}
      <div className={styles.footer}>
        {instance && <span>MuJoCo {instance.mj.mj_versionString()} · </span>}
        <a
          href={assets + "mujoco-notices.txt"}
          target="_blank"
          rel="noreferrer"
        >
          라이선스 및 고지
        </a>
      </div>
    </section>
  )
}
