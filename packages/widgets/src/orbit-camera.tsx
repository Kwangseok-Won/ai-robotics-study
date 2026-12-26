"use client"

import { useLayoutEffect, useRef, type RefObject } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Vector3 } from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { cameraKey, type CameraAction } from "./camera-key"

type Point = readonly [number, number, number]
type Angles = { yaw: number; pitch: number }
export type OrbitCommand = (action: CameraAction | Angles) => void

// Translate the camera together with its pivot to keep the viewing direction.
export function centerOn(orbit: OrbitControls, point: Point) {
  orbit.object.position.sub(orbit.target)
  orbit.target.set(...point)
  orbit.object.position.add(orbit.target)
  orbit.update()
}

export function adjustView(
  orbit: OrbitControls,
  action: CameraAction,
  step: number,
  focus?: Point
) {
  switch (action) {
    case "left":
      orbit.pan(step, 0)
      break
    case "right":
      orbit.pan(-step, 0)
      break
    case "up":
      orbit.pan(0, step)
      break
    case "down":
      orbit.pan(0, -step)
      break
    case "in":
      orbit.dollyIn(0.8)
      break
    case "out":
      orbit.dollyOut(0.8)
      break
    case "focus":
      if (focus) centerOn(orbit, focus)
      break
    case "reset":
      orbit.reset()
      break
  }
}

// In the models the former Rx(pitch) Ry(yaw) rotation of the geometry
// corresponds to Ry(-yaw) Rx(-pitch) of the camera.
export function lookFrom(orbit: OrbitControls, { yaw, pitch }: Angles) {
  orbit.object.position
    .setFromSphericalCoords(orbit.getDistance(), Math.PI / 2 - pitch, -yaw)
    .add(orbit.target)
  orbit.update()
}

export function OrbitCamera({
  command,
  label,
  position,
  target = [0, 0, 0],
  focus,
  start,
  fit = false,
  minPolarAngle = 0,
  maxPolarAngle = Math.PI,
  followX,
}: {
  command: RefObject<((action: CameraAction) => void) | null>
  label: string
  position: Point
  target?: Point
  focus?: Point
  start?: Angles
  fit?: boolean
  minPolarAngle?: number
  maxPolarAngle?: number
  followX?: () => number
}) {
  const {
    camera,
    gl,
    invalidate,
    size: { width, height },
  } = useThree()
  const [x, y, z] = position
  const [tx, ty, tz] = target
  const latest = useRef({ focus, start })
  const manual = useRef(false)
  const orbit = useRef<OrbitControls | null>(null)
  const followed = useRef(0)
  // The running tray's displacement must not overwrite manual panning or rotation.
  useFrame(() => {
    const control = orbit.current
    if (!followX || !control) return
    const value = followX()
    const shift = value - followed.current
    if (!shift) return
    followed.current = value
    camera.position.x += shift
    control.target.x += shift
    control.cursor.x += shift
    control.update()
  })
  useLayoutEffect(() => {
    const canvas = gl.domElement
    const control = new OrbitControls(camera, canvas)
    orbit.current = control
    const orthographic = "isOrthographicCamera" in camera
    const span = Math.min(width, height)
    const distance = new Vector3(x - tx, y - ty, z - tz).length()
    control.minPolarAngle = minPolarAngle
    control.maxPolarAngle = maxPolarAngle
    control.cursorStyle = "grab"
    control.minDistance = distance * 0.16
    control.maxDistance = distance * 3
    control.maxTargetRadius = orthographic ? 4 : distance
    const changed = () => invalidate()
    control.addEventListener("change", changed)
    function home() {
      manual.current = false
      control.target.set(tx + followed.current, ty, tz)
      control.cursor.copy(control.target)
      camera.position.set(x - tx, y - ty, z - tz)
      if (fit) camera.position.multiplyScalar(Math.max(1, height / width))
      camera.position.add(control.target)
      if (orthographic) {
        camera.zoom = span / 6.15
        control.minZoom = camera.zoom / 3
        control.maxZoom = camera.zoom * 8
        camera.updateProjectionMatrix()
      }
      if (latest.current.start) lookFrom(control, latest.current.start)
      control.update()
      control.saveState()
      invalidate()
    }
    const markManual = () => {
      manual.current = true
    }
    control.addEventListener("start", markManual)
    const run: OrbitCommand = (action) => {
      if (action === "reset") {
        home()
        return
      }
      markManual()
      if (typeof action === "string")
        adjustView(control, action, span * 0.1, latest.current.focus)
      else lookFrom(control, action)
    }
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey) return
      const action = cameraKey(e)
      if (action) run(action)
      else {
        const step = orthographic ? 0.18 : 0.15
        const horizontal = orthographic ? -step : step
        switch (e.key) {
          case "ArrowLeft":
            control.rotateLeft(horizontal)
            break
          case "ArrowRight":
            control.rotateLeft(-horizontal)
            break
          case "ArrowUp":
            control.rotateUp(step)
            break
          case "ArrowDown":
            control.rotateUp(-step)
            break
          default:
            return
        }
        markManual()
      }
      e.preventDefault()
    }
    command.current = run
    canvas.tabIndex = 0
    canvas.addEventListener("keydown", key)
    home()
    return () => {
      canvas.removeEventListener("keydown", key)
      control.removeEventListener("change", changed)
      control.removeEventListener("start", markManual)
      control.dispose()
      orbit.current = null
      command.current = null
    }
  }, [
    gl,
    camera,
    command,
    invalidate,
    width,
    height,
    x,
    y,
    z,
    tx,
    ty,
    tz,
    fit,
    minPolarAngle,
    maxPolarAngle,
  ])
  useLayoutEffect(() => {
    gl.domElement.setAttribute(
      "aria-label",
      label +
        ". 방향키로 회전하고 Shift와 방향키로 회전 중심을 옮깁니다. 더하기와 빼기로 확대와 축소를 하고 Home으로 시점을 복원합니다."
    )
  }, [gl, label])
  useLayoutEffect(() => {
    latest.current = { focus, start }
    if (!manual.current && orbit.current && start)
      lookFrom(orbit.current, start)
  }, [focus, start])
  return null
}
