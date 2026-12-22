import { MujocoLab } from "@workspace/widgets/mujoco-lab"
import {
  MujocoExperiment,
  type ExperimentLesson,
} from "@workspace/widgets/mujoco-experiment"
import type { ComponentProps } from "react"
import type { MDXComponents } from "mdx/types"
import Link from "next/link"

import { CSpaceDistanceMaps } from "@workspace/widgets/cspace-distance"
import { CSpaceAStar } from "@workspace/widgets/cspace-search"
import { CSpaceTorus } from "@workspace/widgets/cspace-torus"
import { CoulombFriction } from "@workspace/widgets/coulomb-friction"
import { FrictionConeSide } from "@workspace/widgets/friction-cone-side"
import { FrictionPyramid } from "@workspace/widgets/friction-pyramid"
import { WrenchCone } from "@workspace/widgets/wrench-cone"
import { LessonTitle } from "@workspace/widgets/lesson-title"
import { GeoLiteLookup } from "@workspace/widgets/geolite-lookup"
import { SpatialLab, type SpatialLesson } from "@workspace/widgets/spatial-lab"
import { MjpcLab } from "@workspace/widgets/mjpc-lab"
import { MjpcSpline } from "@workspace/widgets/mjpc-spline"
import { OsqpLab } from "@workspace/widgets/osqp-lab"
import { OsqpBenchmarks } from "@workspace/widgets/osqp-benchmarks"
import { OsqpReuse } from "@workspace/widgets/osqp-reuse"
import { MppiCorner } from "@workspace/widgets/mppi-corner"
import { CheetahContact } from "@workspace/widgets/cheetah-contact"
import { OpenNavFiles } from "@workspace/widgets/opennav-files"
import { CoverageRows, OpenNavLab } from "@workspace/widgets/opennav-lab"
import { RvizGazebo } from "@workspace/widgets/rviz-gazebo"
import { RobotDigitalTwin } from "@workspace/widgets/robot-digital-twin"
import { LessonCode } from "@workspace/widgets/lesson-code"
import { ReferenceData } from "@workspace/widgets/reference-data"
import { LqrBellman } from "@workspace/widgets/lqr-bellman"
import { LqrBackward } from "@workspace/widgets/lqr-backward"
import { LqrSpring, LqrSpringPair } from "@workspace/widgets/lqr-spring"
import { LqrIntegral } from "@workspace/widgets/lqr-integral"
import { LqrFeedback } from "@workspace/widgets/lqr-feedback"
import { JointGainLab } from "@workspace/widgets/joint-gain-lab"
import { CartLqr } from "@workspace/widgets/cart-lqr"
import { JointLqg } from "@workspace/widgets/joint-lqg"
import { LqrSplit } from "@workspace/widgets/lqr-split"
import { LqrHorizon } from "@workspace/widgets/lqr-horizon"
import { AreaLab } from "@workspace/widgets/area-lab"
import { GradientLab } from "@workspace/widgets/gradient-lab"
import { ManipulabilityLab } from "@workspace/widgets/manipulability-lab"
import { NormLab, ProbabilityLab } from "@workspace/widgets/norm-probability"
import { RiccatiFlow } from "@workspace/widgets/riccati-flow"
import { RiccatiPoles } from "@workspace/widgets/riccati-poles"
import { RiccatiClock } from "@workspace/widgets/riccati-clock"
import { PolarLab, PolarWall } from "@workspace/widgets/polar"
import { CylindricalLab } from "@workspace/widgets/cylindrical"
import { SphericalLab } from "@workspace/widgets/spherical"
import { MahalanobisLab } from "@workspace/widgets/mahalanobis"
import { JointRoutes, TriangleLab } from "@workspace/widgets/non-euclidean"
import { SlamLab } from "@workspace/widgets/slam"
import { KalmanFilter } from "@workspace/widgets/kalman-filter"
import { ParticleFilter } from "@workspace/widgets/particle-filter"
import { PotentialField } from "@workspace/widgets/potential-field"
import { MpcLimits } from "@workspace/widgets/mpc-limits"
import { LqrMpc } from "@workspace/widgets/lqr-mpc"
import { TwoFingerGrasp } from "@workspace/widgets/two-finger-grasp"
import { GraspWrenchHull } from "@workspace/widgets/grasp-wrench-hull"
import {
  DetectAndReach,
  YoloArmScenes,
} from "@workspace/widgets/detect-and-reach"
import { EpipolarGeometry } from "@workspace/widgets/epipolar-geometry"
import { PinholeScreen } from "@workspace/widgets/pinhole-screen"
import { PinholeCamera } from "@workspace/widgets/pinhole-camera"
import { Planar3RArm } from "@workspace/widgets/planar-3r-arm"
import { RotationExp } from "@workspace/widgets/rotation-exp"
import { TextbookFigure } from "@workspace/widgets/textbook-figure"
import { ScrewMotion } from "@workspace/widgets/screw-motion"

function heading(Tag: "h2" | "h3" | "h4" | "h5" | "h6") {
  return function LessonHeading({
    children,
    id,
    ...props
  }: ComponentProps<"h2">) {
    return (
      <Tag id={id} {...props}>
        {children}
        {id && (
          <a
            className="hash-link"
            href={`#${id}`}
            aria-label={`이 문단의 링크 · ${id}`}
          >
            #
          </a>
        )}
      </Tag>
    )
  }
}

/** Components available to every lesson without import lines (same set as apps/docs). */
export const mdxComponents: MDXComponents = {
  h1: LessonTitle,
  h2: heading("h2"),
  h3: heading("h3"),
  h4: heading("h4"),
  h5: heading("h5"),
  h6: heading("h6"),
  LessonCode: (props: ComponentProps<typeof LessonCode>) => (
    <LessonCode {...props} baseUrl={`${process.env.BASE_PATH ?? ""}/`} />
  ),
  SpatialLab: function SpatialLessonView({
    lesson,
  }: {
    lesson: SpatialLesson
  }) {
    return (
      <SpatialLab lesson={lesson} baseUrl={`${process.env.BASE_PATH ?? ""}/`} />
    )
  },
  CoverageRows,
  MjpcLab,
  MjpcSpline,
  OsqpBenchmarks,
  OsqpReuse,
  MppiCorner,
  CheetahContact,
  OsqpLab: () => <OsqpLab baseUrl={`${process.env.BASE_PATH ?? ""}/`} />,
  OpenNavLab: () => <OpenNavLab baseUrl={`${process.env.BASE_PATH ?? ""}/`} />,
  OpenNavFiles: () => (
    <OpenNavFiles baseUrl={`${process.env.BASE_PATH ?? ""}/`} />
  ),
  RvizGazebo,
  RobotDigitalTwin: () => (
    <RobotDigitalTwin baseUrl={`${process.env.BASE_PATH ?? ""}/`} />
  ),
  GeoLiteLookup: () => (
    <GeoLiteLookup baseUrl={`${process.env.BASE_PATH ?? ""}/`} />
  ),
  ReferenceData,
  AreaLab,
  GradientLab,
  ManipulabilityLab,
  NormLab,
  ProbabilityLab,
  MujocoLab: () => <MujocoLab baseUrl={`${process.env.BASE_PATH ?? ""}/`} />,
  MujocoExperiment: ({ lesson }: { lesson: ExperimentLesson }) => (
    <MujocoExperiment
      key={lesson}
      lesson={lesson}
      baseUrl={`${process.env.BASE_PATH ?? ""}/`}
    />
  ),
  RiccatiFlow: () => (
    <div className="not-prose">
      <RiccatiFlow />
    </div>
  ),
  RiccatiPoles: () => (
    <div className="not-prose">
      <RiccatiPoles />
    </div>
  ),
  RiccatiClock: () => (
    <div className="not-prose">
      <RiccatiClock />
    </div>
  ),
  PolarLab,
  PolarWall,
  CylindricalLab,
  SphericalLab,
  MahalanobisLab,
  JointRoutes,
  TriangleLab,
  SlamLab,
  KalmanFilter,
  ParticleFilter,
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
  PinholeScreen: () => (
    <div className="not-prose">
      <PinholeScreen />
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
  CoulombFriction: () => (
    <div className="not-prose">
      <CoulombFriction />
    </div>
  ),
  FrictionConeSide: () => (
    <div className="not-prose">
      <FrictionConeSide />
    </div>
  ),
  FrictionPyramid: () => (
    <div className="not-prose">
      <FrictionPyramid />
    </div>
  ),
  WrenchCone: () => (
    <div className="not-prose">
      <WrenchCone />
    </div>
  ),
  JointGainLab: () => (
    <div className="not-prose">
      <JointGainLab />
    </div>
  ),
  CartLqr: () => (
    <div className="not-prose">
      <CartLqr />
    </div>
  ),
  JointLqg: () => (
    <div className="not-prose">
      <JointLqg />
    </div>
  ),
  LqrBackward,
  LqrSpring,
  LqrSpringPair,
  LqrIntegral,
  LqrBellman: () => <LqrBellman baseUrl={`${process.env.BASE_PATH ?? ""}/`} />,
  LqrFeedback: () => (
    <div className="not-prose">
      <LqrFeedback />
    </div>
  ),
  LqrSplit: () => (
    <div className="not-prose">
      <LqrSplit />
    </div>
  ),
  LqrHorizon: () => (
    <div className="not-prose">
      <LqrHorizon />
    </div>
  ),
  PotentialField: () => (
    <div className="not-prose">
      <PotentialField />
    </div>
  ),
  MpcLimits: () => (
    <div className="not-prose">
      <MpcLimits />
    </div>
  ),
  LqrMpc: () => (
    <div className="not-prose">
      <LqrMpc />
    </div>
  ),
  TwoFingerGrasp: () => (
    <div className="not-prose">
      <TwoFingerGrasp />
    </div>
  ),
  GraspWrenchHull: () => (
    <div className="not-prose">
      <GraspWrenchHull />
    </div>
  ),
  a: ({ href = "", children, ...props }) =>
    href.startsWith("/") ? (
      <Link href={href} {...props}>
        {children}
      </Link>
    ) : href.startsWith("#") ? (
      <a href={href} {...props}>
        {children}
      </a>
    ) : (
      <a href={href} target="_blank" rel="noreferrer" {...props}>
        {children}
      </a>
    ),
}
