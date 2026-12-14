import MDXComponents from "@theme-original/MDXComponents"
import { CSpaceDistanceMaps } from "@workspace/widgets/cspace-distance"
import { CSpaceAStar } from "@workspace/widgets/cspace-search"
import { CSpaceTorus } from "@workspace/widgets/cspace-torus"
import {
  DetectAndReach,
  YoloArmScenes,
} from "@workspace/widgets/detect-and-reach"
import { DynamicWindowApproach } from "@workspace/widgets/dynamic-window"
import { EpipolarGeometry } from "@workspace/widgets/epipolar-geometry"
import { PinholeCamera } from "@workspace/widgets/pinhole-camera"
import { Planar3RArm } from "@workspace/widgets/planar-3r-arm"
import { RotationExp } from "@workspace/widgets/rotation-exp"
import { TextbookFigure } from "@workspace/widgets/textbook-figure"
import { ScrewMotion } from "@workspace/widgets/screw-motion"

// Interactive widgets are global MDX components, so lessons need no import lines
// and the same MDX file also renders in apps/web.
export default {
  ...MDXComponents,
  TextbookFigure,
  Planar3RArm,
  RotationExp,
  ScrewMotion,
  PinholeCamera,
  EpipolarGeometry,
  DetectAndReach,
  YoloArmScenes,
  CSpaceTorus,
  CSpaceDistanceMaps,
  CSpaceAStar,
  DynamicWindowApproach,
}
