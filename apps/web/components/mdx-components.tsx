import type { MDXComponents } from "mdx/types"
import Link from "next/link"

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

/** Components available to every lesson without import lines (same set as apps/docs). */
export const mdxComponents: MDXComponents = {
  TextbookFigure,
  Planar3RArm: (props: React.ComponentProps<typeof Planar3RArm>) => (
    <div className="not-prose">
      <Planar3RArm {...props} />
    </div>
  ),
  RotationExp: () => (
    <div className="not-prose">
      <RotationExp />
    </div>
  ),
  ScrewMotion: () => (
    <div className="not-prose">
      <ScrewMotion />
    </div>
  ),
  PinholeCamera: () => (
    <div className="not-prose">
      <PinholeCamera />
    </div>
  ),
  EpipolarGeometry: () => (
    <div className="not-prose">
      <EpipolarGeometry />
    </div>
  ),
  DetectAndReach: () => (
    <div className="not-prose">
      <DetectAndReach />
    </div>
  ),
  YoloArmScenes: () => (
    <div className="not-prose">
      <YoloArmScenes />
    </div>
  ),
  CSpaceTorus: () => (
    <div className="not-prose">
      <CSpaceTorus />
    </div>
  ),
  CSpaceDistanceMaps: () => (
    <div className="not-prose">
      <CSpaceDistanceMaps />
    </div>
  ),
  CSpaceAStar: () => (
    <div className="not-prose">
      <CSpaceAStar />
    </div>
  ),
  DynamicWindowApproach: () => (
    <div className="not-prose">
      <DynamicWindowApproach />
    </div>
  ),
  a: ({ href = "", children, ...props }) =>
    href.startsWith("/") ? (
      <Link href={href} {...props}>
        {children}
      </Link>
    ) : (
      <a href={href} target="_blank" rel="noreferrer" {...props}>
        {children}
      </a>
    ),
}
