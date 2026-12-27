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
import {
  OrbMap,
  OrbTrack,
  OrbMatch,
  OrbStart,
  OrbDepth,
  OrbFrames,
} from "@workspace/widgets/orb-slam"
import { JacobianPatch, DampedVelocity } from "@workspace/widgets/jacobian-lab"
import { LinearBasicsLab } from "@workspace/widgets/linear-basics"
import {
  DifferentialEquationsLab,
  DifferentialEulerLab,
} from "@workspace/widgets/differential-equations"
import {
  SlopeExamples,
  TangentExample,
  UniquenessExample,
} from "@workspace/widgets/ode-figures"
import {
  SolutionFamilyLab,
  StabilityLab,
  BoundaryLab,
  HeatBoundaryLab,
} from "@workspace/widgets/ode-conditions"
import { FirstOrderOdeLab } from "@workspace/widgets/first-order-ode"
import { OdeSystemsLab } from "@workspace/widgets/ode-systems"
import { ForcePairs, SpringBalance } from "@workspace/widgets/force-pairs"
import { TruckLab, ElbowLab } from "@workspace/widgets/dynamics-lab"
import { RotatingFramesLab } from "@workspace/widgets/rotating-frames-lab"
import { AdjointLab } from "@workspace/widgets/adjoint-lab"
import { DhLab } from "@workspace/widgets/dh-lab"
import { HandEyeLab } from "@workspace/widgets/hand-eye-lab"
import { ProjectiveLab } from "@workspace/widgets/projective-lab"
import { TfLab } from "@workspace/widgets/tf-lab"
import { BodyPoe } from "@workspace/widgets/body-poe"
import { PoeAxes, PoeRail } from "@workspace/widgets/poe-axes"
import { UrdfLab } from "@workspace/widgets/urdf-lab"
import { UrdfTree, Ur5Home } from "@workspace/widgets/urdf-figures"
import { TwistJacobians } from "@workspace/widgets/twist-jacobians"
import { AxisDependency } from "@workspace/widgets/axis-dependency"
import { ArmStatics } from "@workspace/widgets/arm-statics"
import { Manipulability } from "@workspace/widgets/manipulability"
import { HomogeneousLab } from "@workspace/widgets/homogeneous-lab"
import { PivotSquare } from "@workspace/widgets/pivot-square"
import { FrameChain } from "@workspace/widgets/frame-chain"
import { Px100Lab } from "@workspace/widgets/px100-lab"
import { Px100Vision } from "@workspace/widgets/px100-vision"
import { TrigIdentityLab } from "@workspace/widgets/trig-identities"
import { TrigGeometryLab } from "@workspace/widgets/trig-geometry"
import { TrigMotionLab } from "@workspace/widgets/trig-motion"
import { MathRouteLab } from "@workspace/widgets/math-route"
import { TrigCircleLab } from "@workspace/widgets/trig-circle"
import { TangentLawLab } from "@workspace/widgets/tangent-law"
import { ParallaxLab } from "@workspace/widgets/parallax"
import { TriangleLawLab } from "@workspace/widgets/triangle-law"
import { PlaneIntersectionLab } from "@workspace/widgets/plane-intersection"
import { RowColumnLab } from "@workspace/widgets/row-column"
import { MatrixOrderLab } from "@workspace/widgets/matrix-order"
import { LaserSpacesLab } from "@workspace/widgets/laser-spaces"
import { LinearAlgebraLab, RankLab } from "@workspace/widgets/linear-algebra"
import { ProjectionLab } from "@workspace/widgets/projection-lab"
import { CalculusBasicsLab } from "@workspace/widgets/calculus-basics"
import { ProbabilityBasicsLab } from "@workspace/widgets/probability-basics"
import { ControlBasicsLab } from "@workspace/widgets/control-basics"
import { MathBasicsLab } from "@workspace/widgets/math-basics"
import { PhysicsBasicsLab } from "@workspace/widgets/physics-basics"
import { MachineBasicsLab } from "@workspace/widgets/machine-basics"
import { MlBasicsLab } from "@workspace/widgets/ml-basics"
import { GaussianBlurLab } from "@workspace/widgets/gaussian-blur"
import { SpotLab } from "@workspace/widgets/spot-lab"
import { FlowLab } from "@workspace/widgets/flow-lab"
import { BasisLab } from "@workspace/widgets/basis-lab"
import { GimbalLab } from "@workspace/widgets/gimbal-lab"
import {
  UnitVector,
  DirectionSections,
  DirectionDial,
  DirectionLimit,
} from "@workspace/widgets/directional-derivative"
import {
  TdDelivery,
  PolicySlope,
  PpoClip,
  PpoEpochs,
} from "@workspace/widgets/policy-gradient"
import { OrbLoop } from "@workspace/widgets/orb-loop"
import { SlamLab } from "@workspace/widgets/slam"
import { KalmanFilter } from "@workspace/widgets/kalman-filter"
import { ParticleFilter } from "@workspace/widgets/particle-filter"
import { PotentialField } from "@workspace/widgets/potential-field"
import { MpcLimits } from "@workspace/widgets/mpc-limits"
import { LqrMpc } from "@workspace/widgets/lqr-mpc"
import { TwoFingerGrasp } from "@workspace/widgets/two-finger-grasp"
import { GraspWrenchHull } from "@workspace/widgets/grasp-wrench-hull"
import { AutowareMap } from "@workspace/widgets/autoware-map"
import { SteeringArc } from "@workspace/widgets/steering-arc"
import { PursuitLab } from "@workspace/widgets/pursuit-lab"
import { AutowareDrive } from "@workspace/widgets/autoware-drive"
import { MoveItChomp } from "@workspace/widgets/moveit-chomp"
import { ReachTriangle } from "@workspace/widgets/reach-triangle"
import { ElbowSide } from "@workspace/widgets/elbow-side"
import { EdgeOfReach } from "@workspace/widgets/edge-of-reach"
import { SameHeight } from "@workspace/widgets/same-height"
import { TwoBearings } from "@workspace/widgets/two-bearings"
import { TwoRanges } from "@workspace/widgets/two-ranges"
import { RangeAndAngle } from "@workspace/widgets/range-and-angle"
import { LostDigits } from "@workspace/widgets/lost-digits"
import { RotationSteps } from "@workspace/widgets/rotation-steps"
import { SmallAngle } from "@workspace/widgets/small-angle"
import { AngleSum } from "@workspace/widgets/angle-sum"
import { WheelOdometry } from "@workspace/widgets/wheel-odometry"
import { HarmonicMap } from "@workspace/widgets/harmonic-map"
import { FadingSlope } from "@workspace/widgets/fading-slope"
import { DistanceMap } from "@workspace/widgets/distance-map"
import { TiltSensor } from "@workspace/widgets/tilt-sensor"
import { HeadingFromFixes } from "@workspace/widgets/heading-from-fixes"
import { AngleAverage } from "@workspace/widgets/angle-average"
import { FlightGlobe } from "@workspace/widgets/flight-globe"
import { DistanceFormulas } from "@workspace/widgets/distance-formulas"
import { RotationTriangle } from "@workspace/widgets/rotation-triangle"
import { OvershootLab } from "@workspace/widgets/overshoot-lab"
import { InputShaper } from "@workspace/widgets/input-shaper"
import { ModeShapes } from "@workspace/widgets/mode-shapes"
import { SameBump } from "@workspace/widgets/same-bump"
import { HeatPad } from "@workspace/widgets/heat-pad"
import { WaveCable } from "@workspace/widgets/wave-cable"
import { StepLimit } from "@workspace/widgets/step-limit"
import { ArchTray } from "@workspace/widgets/arch-tray"
import { CarriedBlock } from "@workspace/widgets/carried-block"
import { StickFingers } from "@workspace/widgets/stick-fingers"
import { StickRun } from "@workspace/widgets/stick-run"
import { EnergyTorque } from "@workspace/widgets/energy-torque"
import { ActionLab } from "@workspace/widgets/action-lab"
import { ArmTorque } from "@workspace/widgets/arm-torque"
import { ElbowEnergy } from "@workspace/widgets/elbow-energy"
import { FreeShoulder } from "@workspace/widgets/free-shoulder"
import { PhasePortrait } from "@workspace/widgets/phase-portrait"
import { LegendreLab } from "@workspace/widgets/legendre-lab"
import { IntegratorLab } from "@workspace/widgets/integrator-lab"
import { PhaseArea } from "@workspace/widgets/phase-area"
import { StopOrTurn } from "@workspace/widgets/stop-or-turn"
import { BridgeWalk } from "@workspace/widgets/bridge-walk"
import { CircuitBuilder } from "@workspace/widgets/circuit-builder"
import { InspectionRoute } from "@workspace/widgets/inspection-route"
import { RoomTour } from "@workspace/widgets/room-tour"
import { TreeSweep } from "@workspace/widgets/tree-sweep"
import { GrayCode } from "@workspace/widgets/gray-code"
import { ChannelFlow } from "@workspace/widgets/channel-flow"
import { FieldDrive } from "@workspace/widgets/field-drive"
import { FlowLines } from "@workspace/widgets/flow-lines"
import { OpticalFlow } from "@workspace/widgets/optical-flow"
import { ObstacleCost } from "@workspace/widgets/obstacle-cost"
import { PathPush } from "@workspace/widgets/path-push"
import { PathSpread } from "@workspace/widgets/path-spread"
import { ChompStarts } from "@workspace/widgets/chomp-starts"
import { PoleGym } from "@workspace/widgets/pole-gym"
import { PlanMix } from "@workspace/widgets/plan-mix"
import { LatePlans } from "@workspace/widgets/late-plans"
import { CrashCount } from "@workspace/widgets/crash-count"
import { ControlRates } from "@workspace/widgets/control-rates"
import { ConstraintTypes } from "@workspace/widgets/constraint-types"
import { TwoRobots } from "@workspace/widgets/two-robots"
import { NameSteps } from "@workspace/widgets/name-steps"
import { FleetTraffic } from "@workspace/widgets/fleet-traffic"
import { PackageNames } from "@workspace/widgets/package-names"
import { LensCircle } from "@workspace/widgets/lens-circle"
import { RoomViews } from "@workspace/widgets/room-views"
import { MarsHorizon } from "@workspace/widgets/mars-horizon"
import { BoatRace } from "@workspace/widgets/boat-race"
import { CircleReward } from "@workspace/widgets/circle-reward"
import { RewardLearning } from "@workspace/widgets/reward-learning"
import { LqrStateWeights } from "@workspace/widgets/lqr-state-weights"
import { HyperbolicDisks } from "@workspace/widgets/hyperbolic-disks"
import { VanishingPoint } from "@workspace/widgets/vanishing-point"
import { IouGrades } from "@workspace/widgets/iou-grades"
import { GluedPatches } from "@workspace/widgets/glued-patches"
import { CartLoop } from "@workspace/widgets/cart-loop"
import { LaneSteering } from "@workspace/widgets/lane-steering"
import { WasmBuildFiles } from "@workspace/widgets/wasm-build-files"
import { StereoTriangles } from "@workspace/widgets/stereo-triangles"
import { NewtonIkSteps } from "@workspace/widgets/newton-ik-steps"
import { RangeDistribution } from "@workspace/widgets/range-distribution"
import { DoorCorridor } from "@workspace/widgets/door-corridor"
import { AStarSteps } from "@workspace/widgets/a-star-steps"
import { PoleCrossing } from "@workspace/widgets/pole-crossing"
import { LqrSpringInput } from "@workspace/widgets/lqr-spring-input"
import { LqrCostParabola } from "@workspace/widgets/lqr-cost-parabola"
import { MpcHorizonCost } from "@workspace/widgets/mpc-horizon-cost"
import { SlamGraph } from "@workspace/widgets/slam-graph"
import { BearingCompass } from "@workspace/widgets/bearing-compass"
import {
  PotentialStarts,
  PotentialTraps,
} from "@workspace/widgets/potential-traps"
import {
  DetectAndReach,
  YoloArmScenes,
} from "@workspace/widgets/detect-and-reach"
import { EpipolarGeometry } from "@workspace/widgets/epipolar-geometry"
import { PinholeScreen } from "@workspace/widgets/pinhole-screen"
import { PinholeCamera } from "@workspace/widgets/pinhole-camera"
import { Planar3RArm } from "@workspace/widgets/planar-3r-arm"
import { RotationExp } from "@workspace/widgets/rotation-exp"
import { MathSourceFigure } from "@workspace/widgets/math-source-figure"
import { ControlSourceFigure } from "@workspace/widgets/control-source-figure"
import { NavSourceFigure } from "@workspace/widgets/nav-source-figure"
import { RobotSourceFigure } from "@workspace/widgets/robot-source-figure"
import { TextbookFigure } from "@workspace/widgets/textbook-figure"
import { VectorReference } from "@workspace/widgets/vector-reference"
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
  OrbMap: () => (
    <div className="not-prose">
      <OrbMap />
    </div>
  ),
  OrbTrack: () => (
    <div className="not-prose">
      <OrbTrack />
    </div>
  ),
  OrbMatch: () => (
    <div className="not-prose">
      <OrbMatch />
    </div>
  ),
  OrbStart: () => (
    <div className="not-prose">
      <OrbStart />
    </div>
  ),
  OrbDepth: () => (
    <div className="not-prose">
      <OrbDepth />
    </div>
  ),
  OrbFrames: () => (
    <div className="not-prose">
      <OrbFrames />
    </div>
  ),
  JacobianPatch: () => (
    <div className="not-prose">
      <JacobianPatch />
    </div>
  ),
  DampedVelocity: () => (
    <div className="not-prose">
      <DampedVelocity />
    </div>
  ),
  LinearBasicsLab: () => (
    <div className="not-prose">
      <LinearBasicsLab />
    </div>
  ),
  DifferentialEquationsLab: () => (
    <div className="not-prose">
      <DifferentialEquationsLab />
    </div>
  ),
  DifferentialEulerLab: () => (
    <div className="not-prose">
      <DifferentialEulerLab />
    </div>
  ),
  SlopeExamples: () => (
    <div className="not-prose">
      <SlopeExamples />
    </div>
  ),
  TangentExample: () => (
    <div className="not-prose">
      <TangentExample />
    </div>
  ),
  UniquenessExample: () => (
    <div className="not-prose">
      <UniquenessExample />
    </div>
  ),
  SolutionFamilyLab: () => (
    <div className="not-prose">
      <SolutionFamilyLab />
    </div>
  ),
  StabilityLab: () => (
    <div className="not-prose">
      <StabilityLab />
    </div>
  ),
  BoundaryLab: () => (
    <div className="not-prose">
      <BoundaryLab />
    </div>
  ),
  HeatBoundaryLab: () => (
    <div className="not-prose">
      <HeatBoundaryLab />
    </div>
  ),
  FirstOrderOdeLab: () => (
    <div className="not-prose">
      <FirstOrderOdeLab />
    </div>
  ),
  OdeSystemsLab: () => (
    <div className="not-prose">
      <OdeSystemsLab />
    </div>
  ),
  ForcePairs: () => (
    <div className="not-prose">
      <ForcePairs />
    </div>
  ),
  SpringBalance: () => (
    <div className="not-prose">
      <SpringBalance />
    </div>
  ),
  TruckLab: () => (
    <div className="not-prose">
      <TruckLab />
    </div>
  ),
  ElbowLab: () => (
    <div className="not-prose">
      <ElbowLab />
    </div>
  ),
  RotatingFramesLab: (props: ComponentProps<typeof RotatingFramesLab>) => (
    <div className="not-prose">
      <RotatingFramesLab {...props} />
    </div>
  ),
  AdjointLab: () => (
    <div className="not-prose">
      <AdjointLab />
    </div>
  ),
  DhLab: () => (
    <div className="not-prose">
      <DhLab />
    </div>
  ),
  HandEyeLab: () => (
    <div className="not-prose">
      <HandEyeLab />
    </div>
  ),
  ProjectiveLab: () => (
    <div className="not-prose">
      <ProjectiveLab />
    </div>
  ),
  TfLab: (props: { tree?: boolean }) => (
    <div className="not-prose">
      <TfLab {...props} />
    </div>
  ),
  BodyPoe: () => (
    <div className="not-prose">
      <BodyPoe />
    </div>
  ),
  PoeAxes: () => (
    <div className="not-prose">
      <PoeAxes />
    </div>
  ),
  PoeRail: () => (
    <div className="not-prose">
      <PoeRail />
    </div>
  ),
  UrdfLab: () => (
    <div className="not-prose">
      <UrdfLab />
    </div>
  ),
  UrdfTree: () => (
    <div className="not-prose">
      <UrdfTree />
    </div>
  ),
  Ur5Home: () => (
    <div className="not-prose">
      <Ur5Home />
    </div>
  ),
  TwistJacobians: () => (
    <div className="not-prose">
      <TwistJacobians />
    </div>
  ),
  AxisDependency: () => (
    <div className="not-prose">
      <AxisDependency />
    </div>
  ),
  ArmStatics: () => (
    <div className="not-prose">
      <ArmStatics />
    </div>
  ),
  Manipulability: () => (
    <div className="not-prose">
      <Manipulability />
    </div>
  ),
  HomogeneousLab: () => (
    <div className="not-prose">
      <HomogeneousLab />
    </div>
  ),
  PivotSquare: () => (
    <div className="not-prose">
      <PivotSquare />
    </div>
  ),
  FrameChain: () => (
    <div className="not-prose">
      <FrameChain />
    </div>
  ),
  Px100Lab: () => (
    <div className="not-prose">
      <Px100Lab />
    </div>
  ),
  Px100Vision: () => (
    <div className="not-prose">
      <Px100Vision />
    </div>
  ),
  TrigIdentityLab: ({ mode }: ComponentProps<typeof TrigIdentityLab>) => (
    <div className="not-prose">
      <TrigIdentityLab mode={mode} />
    </div>
  ),
  TrigGeometryLab: ({ mode }: ComponentProps<typeof TrigGeometryLab>) => (
    <div className="not-prose">
      <TrigGeometryLab mode={mode} />
    </div>
  ),
  TrigMotionLab: ({ mode }: ComponentProps<typeof TrigMotionLab>) => (
    <div className="not-prose">
      <TrigMotionLab mode={mode} />
    </div>
  ),
  MathRouteLab: ({ mode }: ComponentProps<typeof MathRouteLab>) => (
    <div className="not-prose">
      <MathRouteLab mode={mode} />
    </div>
  ),
  TrigCircleLab: () => (
    <div className="not-prose">
      <TrigCircleLab />
    </div>
  ),
  TangentLawLab: () => (
    <div className="not-prose">
      <TangentLawLab />
    </div>
  ),
  ParallaxLab: () => (
    <div className="not-prose">
      <ParallaxLab />
    </div>
  ),
  TriangleLawLab: ({ mode }: ComponentProps<typeof TriangleLawLab>) => (
    <div className="not-prose">
      <TriangleLawLab mode={mode} />
    </div>
  ),
  PlaneIntersectionLab: () => (
    <div className="not-prose">
      <PlaneIntersectionLab />
    </div>
  ),
  RowColumnLab: () => (
    <div className="not-prose">
      <RowColumnLab />
    </div>
  ),
  MatrixOrderLab: (props: ComponentProps<typeof MatrixOrderLab>) => (
    <div className="not-prose">
      <MatrixOrderLab {...props} />
    </div>
  ),
  LaserSpacesLab: (props: ComponentProps<typeof LaserSpacesLab>) => (
    <div className="not-prose">
      <LaserSpacesLab {...props} />
    </div>
  ),
  LinearAlgebraLab: () => (
    <div className="not-prose">
      <LinearAlgebraLab />
    </div>
  ),
  RankLab: () => (
    <div className="not-prose">
      <RankLab />
    </div>
  ),
  ProjectionLab: () => (
    <div className="not-prose">
      <ProjectionLab />
    </div>
  ),
  CalculusBasicsLab: (props: ComponentProps<typeof CalculusBasicsLab>) => (
    <div className="not-prose">
      <CalculusBasicsLab {...props} />
    </div>
  ),
  ProbabilityBasicsLab: (
    props: ComponentProps<typeof ProbabilityBasicsLab>
  ) => (
    <div className="not-prose">
      <ProbabilityBasicsLab {...props} />
    </div>
  ),
  ControlBasicsLab: (props: ComponentProps<typeof ControlBasicsLab>) => (
    <div className="not-prose">
      <ControlBasicsLab {...props} />
    </div>
  ),
  MathBasicsLab: () => (
    <div className="not-prose">
      <MathBasicsLab />
    </div>
  ),
  PhysicsBasicsLab: () => (
    <div className="not-prose">
      <PhysicsBasicsLab />
    </div>
  ),
  MachineBasicsLab: () => (
    <div className="not-prose">
      <MachineBasicsLab />
    </div>
  ),
  MlBasicsLab: (props: ComponentProps<typeof MlBasicsLab>) => (
    <div className="not-prose">
      <MlBasicsLab {...props} />
    </div>
  ),
  GaussianBlurLab: () => (
    <div className="not-prose">
      <GaussianBlurLab />
    </div>
  ),
  SpotLab: () => (
    <div className="not-prose">
      <SpotLab />
    </div>
  ),
  FlowLab: () => (
    <div className="not-prose">
      <FlowLab />
    </div>
  ),
  BasisLab: () => (
    <div className="not-prose">
      <BasisLab />
    </div>
  ),
  GimbalLab: () => (
    <div className="not-prose">
      <GimbalLab />
    </div>
  ),
  UnitVector: () => (
    <div className="not-prose">
      <UnitVector />
    </div>
  ),
  DirectionSections: () => (
    <div className="not-prose">
      <DirectionSections />
    </div>
  ),
  DirectionDial: () => (
    <div className="not-prose">
      <DirectionDial />
    </div>
  ),
  DirectionLimit: () => (
    <div className="not-prose">
      <DirectionLimit />
    </div>
  ),
  TdDelivery: () => (
    <div className="not-prose">
      <TdDelivery />
    </div>
  ),
  PolicySlope: () => (
    <div className="not-prose">
      <PolicySlope />
    </div>
  ),
  PpoClip: () => (
    <div className="not-prose">
      <PpoClip />
    </div>
  ),
  PpoEpochs: () => (
    <div className="not-prose">
      <PpoEpochs />
    </div>
  ),
  OrbLoop: () => (
    <div className="not-prose">
      <OrbLoop />
    </div>
  ),
  SlamLab,
  KalmanFilter,
  ParticleFilter,
  MathSourceFigure,
  ControlSourceFigure,
  NavSourceFigure,
  RobotSourceFigure,
  TextbookFigure,
  VectorReference,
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
  AutowareMap: () => (
    <div className="not-prose">
      <AutowareMap />
    </div>
  ),
  SteeringArc: () => (
    <div className="not-prose">
      <SteeringArc />
    </div>
  ),
  PursuitLab: () => (
    <div className="not-prose">
      <PursuitLab />
    </div>
  ),
  AutowareDrive: () => (
    <div className="not-prose">
      <AutowareDrive />
    </div>
  ),
  MoveItChomp: () => (
    <div className="not-prose">
      <MoveItChomp />
    </div>
  ),
  ReachTriangle: () => (
    <div className="not-prose">
      <ReachTriangle />
    </div>
  ),
  ElbowSide: () => (
    <div className="not-prose">
      <ElbowSide />
    </div>
  ),
  EdgeOfReach: () => (
    <div className="not-prose">
      <EdgeOfReach />
    </div>
  ),
  SameHeight: () => (
    <div className="not-prose">
      <SameHeight />
    </div>
  ),
  TwoBearings: () => (
    <div className="not-prose">
      <TwoBearings />
    </div>
  ),
  TwoRanges: () => (
    <div className="not-prose">
      <TwoRanges />
    </div>
  ),
  RangeAndAngle: () => (
    <div className="not-prose">
      <RangeAndAngle />
    </div>
  ),
  LostDigits: () => (
    <div className="not-prose">
      <LostDigits />
    </div>
  ),
  RotationSteps: () => (
    <div className="not-prose">
      <RotationSteps />
    </div>
  ),
  SmallAngle: () => (
    <div className="not-prose">
      <SmallAngle />
    </div>
  ),
  AngleSum: () => (
    <div className="not-prose">
      <AngleSum />
    </div>
  ),
  WheelOdometry: () => (
    <div className="not-prose">
      <WheelOdometry />
    </div>
  ),
  HarmonicMap: () => (
    <div className="not-prose">
      <HarmonicMap />
    </div>
  ),
  FadingSlope: () => (
    <div className="not-prose">
      <FadingSlope />
    </div>
  ),
  DistanceMap: () => (
    <div className="not-prose">
      <DistanceMap />
    </div>
  ),
  TiltSensor: () => (
    <div className="not-prose">
      <TiltSensor />
    </div>
  ),
  HeadingFromFixes: () => (
    <div className="not-prose">
      <HeadingFromFixes />
    </div>
  ),
  AngleAverage: () => (
    <div className="not-prose">
      <AngleAverage />
    </div>
  ),
  FlightGlobe: () => (
    <div className="not-prose">
      <FlightGlobe />
    </div>
  ),
  DistanceFormulas: () => (
    <div className="not-prose">
      <DistanceFormulas />
    </div>
  ),
  RotationTriangle: () => (
    <div className="not-prose">
      <RotationTriangle />
    </div>
  ),
  OvershootLab: () => (
    <div className="not-prose">
      <OvershootLab />
    </div>
  ),
  InputShaper: () => (
    <div className="not-prose">
      <InputShaper />
    </div>
  ),
  ModeShapes: () => (
    <div className="not-prose">
      <ModeShapes />
    </div>
  ),
  SameBump: () => (
    <div className="not-prose">
      <SameBump />
    </div>
  ),
  HeatPad: () => (
    <div className="not-prose">
      <HeatPad />
    </div>
  ),
  WaveCable: () => (
    <div className="not-prose">
      <WaveCable />
    </div>
  ),
  StepLimit: () => (
    <div className="not-prose">
      <StepLimit />
    </div>
  ),
  StickFingers: () => (
    <div className="not-prose">
      <StickFingers />
    </div>
  ),
  StickRun: () => (
    <div className="not-prose">
      <StickRun baseUrl={`${process.env.BASE_PATH ?? ""}/`} />
    </div>
  ),
  CarriedBlock: () => (
    <div className="not-prose">
      <CarriedBlock />
    </div>
  ),
  ArchTray: () => (
    <div className="not-prose">
      <ArchTray baseUrl={`${process.env.BASE_PATH ?? ""}/`} />
    </div>
  ),
  EnergyTorque: () => (
    <div className="not-prose">
      <EnergyTorque />
    </div>
  ),
  ActionLab: () => (
    <div className="not-prose">
      <ActionLab />
    </div>
  ),
  ArmTorque: () => (
    <div className="not-prose">
      <ArmTorque />
    </div>
  ),
  ElbowEnergy: () => (
    <div className="not-prose">
      <ElbowEnergy />
    </div>
  ),
  FreeShoulder: () => (
    <div className="not-prose">
      <FreeShoulder />
    </div>
  ),
  PhasePortrait: () => (
    <div className="not-prose">
      <PhasePortrait />
    </div>
  ),
  LegendreLab: () => (
    <div className="not-prose">
      <LegendreLab />
    </div>
  ),
  IntegratorLab: () => (
    <div className="not-prose">
      <IntegratorLab />
    </div>
  ),
  PhaseArea: () => (
    <div className="not-prose">
      <PhaseArea />
    </div>
  ),
  StopOrTurn: () => (
    <div className="not-prose">
      <StopOrTurn />
    </div>
  ),
  BridgeWalk: () => (
    <div className="not-prose">
      <BridgeWalk />
    </div>
  ),
  CircuitBuilder: () => (
    <div className="not-prose">
      <CircuitBuilder />
    </div>
  ),
  InspectionRoute: () => (
    <div className="not-prose">
      <InspectionRoute />
    </div>
  ),
  RoomTour: () => (
    <div className="not-prose">
      <RoomTour />
    </div>
  ),
  TreeSweep: () => (
    <div className="not-prose">
      <TreeSweep />
    </div>
  ),
  GrayCode: () => (
    <div className="not-prose">
      <GrayCode />
    </div>
  ),
  ChannelFlow: () => (
    <div className="not-prose">
      <ChannelFlow />
    </div>
  ),
  FieldDrive: () => (
    <div className="not-prose">
      <FieldDrive />
    </div>
  ),
  FlowLines: () => (
    <div className="not-prose">
      <FlowLines />
    </div>
  ),
  OpticalFlow: () => (
    <div className="not-prose">
      <OpticalFlow />
    </div>
  ),
  ObstacleCost: () => (
    <div className="not-prose">
      <ObstacleCost />
    </div>
  ),
  PathPush: () => (
    <div className="not-prose">
      <PathPush />
    </div>
  ),
  PathSpread: () => (
    <div className="not-prose">
      <PathSpread />
    </div>
  ),
  ChompStarts: () => (
    <div className="not-prose">
      <ChompStarts />
    </div>
  ),
  PoleGym: () => (
    <div className="not-prose">
      <PoleGym />
    </div>
  ),
  PlanMix: () => (
    <div className="not-prose">
      <PlanMix />
    </div>
  ),
  LatePlans: () => (
    <div className="not-prose">
      <LatePlans />
    </div>
  ),
  CrashCount: () => (
    <div className="not-prose">
      <CrashCount />
    </div>
  ),
  ControlRates: () => (
    <div className="not-prose">
      <ControlRates />
    </div>
  ),
  ConstraintTypes: () => (
    <div className="not-prose">
      <ConstraintTypes />
    </div>
  ),
  TwoRobots: () => (
    <div className="not-prose">
      <TwoRobots />
    </div>
  ),
  NameSteps: () => (
    <div className="not-prose">
      <NameSteps />
    </div>
  ),
  FleetTraffic: () => (
    <div className="not-prose">
      <FleetTraffic />
    </div>
  ),
  PackageNames: () => (
    <div className="not-prose">
      <PackageNames />
    </div>
  ),
  LensCircle: () => (
    <div className="not-prose">
      <LensCircle />
    </div>
  ),
  RoomViews: () => (
    <div className="not-prose">
      <RoomViews />
    </div>
  ),
  MarsHorizon: () => (
    <div className="not-prose">
      <MarsHorizon />
    </div>
  ),
  BoatRace: () => (
    <div className="not-prose">
      <BoatRace />
    </div>
  ),
  CircleReward: () => (
    <div className="not-prose">
      <CircleReward />
    </div>
  ),
  RewardLearning: () => (
    <div className="not-prose">
      <RewardLearning />
    </div>
  ),
  LqrStateWeights: () => (
    <div className="not-prose">
      <LqrStateWeights />
    </div>
  ),
  HyperbolicDisks: () => (
    <div className="not-prose">
      <HyperbolicDisks />
    </div>
  ),
  VanishingPoint: () => (
    <div className="not-prose">
      <VanishingPoint />
    </div>
  ),
  IouGrades: () => (
    <div className="not-prose">
      <IouGrades />
    </div>
  ),
  GluedPatches: () => (
    <div className="not-prose">
      <GluedPatches />
    </div>
  ),
  CartLoop: () => (
    <div className="not-prose">
      <CartLoop />
    </div>
  ),
  LaneSteering: () => (
    <div className="not-prose">
      <LaneSteering />
    </div>
  ),
  WasmBuildFiles: () => (
    <div className="not-prose">
      <WasmBuildFiles />
    </div>
  ),
  StereoTriangles: () => (
    <div className="not-prose">
      <StereoTriangles />
    </div>
  ),
  NewtonIkSteps: () => (
    <div className="not-prose">
      <NewtonIkSteps />
    </div>
  ),
  RangeDistribution: () => (
    <div className="not-prose">
      <RangeDistribution />
    </div>
  ),
  DoorCorridor: () => (
    <div className="not-prose">
      <DoorCorridor />
    </div>
  ),
  AStarSteps: () => (
    <div className="not-prose">
      <AStarSteps />
    </div>
  ),
  PoleCrossing: () => (
    <div className="not-prose">
      <PoleCrossing />
    </div>
  ),
  LqrSpringInput: () => (
    <div className="not-prose">
      <LqrSpringInput />
    </div>
  ),
  LqrCostParabola: () => (
    <div className="not-prose">
      <LqrCostParabola />
    </div>
  ),
  MpcHorizonCost: () => (
    <div className="not-prose">
      <MpcHorizonCost />
    </div>
  ),
  SlamGraph: () => (
    <div className="not-prose">
      <SlamGraph />
    </div>
  ),
  BearingCompass: () => (
    <div className="not-prose">
      <BearingCompass />
    </div>
  ),
  PotentialStarts: () => (
    <div className="not-prose">
      <PotentialStarts />
    </div>
  ),
  PotentialTraps: () => (
    <div className="not-prose">
      <PotentialTraps />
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
