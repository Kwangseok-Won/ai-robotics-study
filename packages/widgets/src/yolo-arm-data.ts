/**
 * The published run of apps/yolo-arm (`uv run yolo-arm --publish` rewrites the folder
 * yolo-arm/): the MuJoCo render that YOLO saw, the boxes it returned, the true boxes
 * and grasp points from MuJoCo's segmentation, and the joint values Python computed.
 * packages/kinematics/test/yolo-arm.test.ts checks these numbers against the
 * TypeScript math and the Octave fixtures.
 */
import type {
  Box,
  Mat3,
  Mat4,
  RrrpArm,
  RrrpJoints,
  Vec2,
  Vec3,
} from "@workspace/kinematics"

import overviewApple from "./yolo-arm/overview-apple.webp"
import overviewBall from "./yolo-arm/overview-ball.webp"
import overviewBanana from "./yolo-arm/overview-banana.webp"
import overviewCup from "./yolo-arm/overview-cup.webp"
import overviewOrange from "./yolo-arm/overview-orange.webp"
import overviewParked from "./yolo-arm/overview.webp"
import sceneJson from "./yolo-arm/scene.json"
import sceneImage from "./yolo-arm/scene.webp"

export interface SceneObject {
  /** Object name in the scene; the COCO class name is coco. */
  name: string
  coco: string
  /** The point the tool should reach: the center of the object's main part. */
  graspPoint: Vec3
  graspPixel: Vec2
  /** Tightest box around the object's pixels in the segmentation render. */
  box: Box
  pixels: number
  /** Horizontal distance from joint 1. */
  reach: number
}

export interface SceneSolution {
  elbow: "righty" | "lefty"
  theta: RrrpJoints
  fkError: number
}

export interface SceneDetection {
  cls: number
  name: string
  conf: number
  box: Box
  /** The scene object with the same class whose true box overlaps this box most (IoU >= 0.5). */
  match: string | null
  iou: number | null
  /** The known height of the matched class, used for the back-projection. */
  height: number | null
  point?: Vec3
  error?: number
  phi?: number
  solutions?: SceneSolution[]
}

export interface Scene {
  image: { width: number; height: number; file: string }
  camera: {
    f: number
    cx: number
    cy: number
    position: Vec3
    panDeg: number
    tiltDeg: number
    fovyDeg: number
    Tsc: Mat4
  }
  arm: {
    lengths: [number, number, number]
    toolHeight: number
    parked: RrrpJoints
  }
  objects: SceneObject[]
  projectionCheck: {
    point: Vec3
    pixels: number
    predicted: Vec2
    measured: Vec2
    error: number
    depth: number
  }[]
  detector: {
    model: string
    weightsUrl: string
    weightsSha256: string
    ultralytics: string
    torch: string
    conf: number
    iou: number
    head: string
    imgsz: number
    classes: number
  }
  detections: SceneDetection[]
  /** Objects the arm reaches (one MuJoCo overview image each). */
  reaches: string[]
  versions: Record<string, string>
}

export const scene = sceneJson as unknown as Scene

/** Next.js imports an image as { src, width, height }, Docusaurus as the URL. */
export function imageUrl(image: unknown): string {
  if (typeof image === "string") return image
  if (
    typeof image === "object" &&
    image !== null &&
    "src" in image &&
    typeof image.src === "string"
  ) {
    return image.src
  }
  throw new Error("unexpected image import")
}

export const SCENE_IMAGE = imageUrl(sceneImage)

/** MuJoCo overview renders: the parked arm, and the arm at each object it reaches. */
export const OVERVIEWS: Readonly<Record<string, string>> = {
  parked: imageUrl(overviewParked),
  apple: imageUrl(overviewApple),
  ball: imageUrl(overviewBall),
  banana: imageUrl(overviewBanana),
  cup: imageUrl(overviewCup),
  orange: imageUrl(overviewOrange),
}

export const ARM: RrrpArm = {
  lengths: scene.arm.lengths,
  toolHeight: scene.arm.toolHeight,
}

export const K: Mat3 = [
  [scene.camera.f, 0, scene.camera.cx],
  [0, scene.camera.f, scene.camera.cy],
  [0, 0, 1],
]

export const TSC: Mat4 = scene.camera.Tsc
