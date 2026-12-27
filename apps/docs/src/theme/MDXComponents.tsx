import useBaseUrl from "@docusaurus/useBaseUrl"
import { MujocoLab } from "@workspace/widgets/mujoco-lab"
import {
  MujocoExperiment,
  type ExperimentLesson,
} from "@workspace/widgets/mujoco-experiment"
import MDXComponents from "@theme-original/MDXComponents"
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

// Interactive widgets are global MDX components, so lessons need no import lines
// and the same MDX file also renders in apps/web.
export default {
  ...MDXComponents,
  // The default Docusaurus heading removes IDs from page titles.
  h1: LessonTitle,
  LessonCode: function LessonCodeBlock(
    props: React.ComponentProps<typeof LessonCode>
  ) {
    return <LessonCode {...props} baseUrl={useBaseUrl("/")} />
  },
  SpatialLab: function SpatialLessonView({
    lesson,
  }: {
    lesson: SpatialLesson
  }) {
    return <SpatialLab lesson={lesson} baseUrl={useBaseUrl("/")} />
  },
  CoverageRows,
  MjpcLab,
  MjpcSpline,
  OsqpBenchmarks,
  OsqpReuse,
  MppiCorner,
  CheetahContact,
  OsqpLab: function OptimizerLab() {
    return <OsqpLab baseUrl={useBaseUrl("/")} />
  },
  OpenNavLab: function NavigationLab() {
    return <OpenNavLab baseUrl={useBaseUrl("/")} />
  },
  OpenNavFiles: function NavigationFiles() {
    return <OpenNavFiles baseUrl={useBaseUrl("/")} />
  },
  RvizGazebo,
  RobotDigitalTwin: function DigitalTwinLesson() {
    return <RobotDigitalTwin baseUrl={useBaseUrl("/")} />
  },
  GeoLiteLookup: function GeoLookup() {
    return <GeoLiteLookup baseUrl={useBaseUrl("/")} />
  },
  ReferenceData,
  AreaLab,
  GradientLab,
  ManipulabilityLab,
  NormLab,
  ProbabilityLab,
  MujocoLab: function MujocoLesson() {
    return <MujocoLab baseUrl={useBaseUrl("/")} />
  },
  MujocoExperiment: function Experiment({
    lesson,
  }: {
    lesson: ExperimentLesson
  }) {
    return (
      <MujocoExperiment
        key={lesson}
        lesson={lesson}
        baseUrl={useBaseUrl("/")}
      />
    )
  },
  RiccatiFlow,
  RiccatiPoles,
  RiccatiClock,
  PolarLab,
  PolarWall,
  CylindricalLab,
  SphericalLab,
  MahalanobisLab,
  JointRoutes,
  TriangleLab,
  OrbMap,
  OrbTrack,
  OrbMatch,
  OrbStart,
  OrbDepth,
  OrbFrames,
  JacobianPatch,
  DampedVelocity,
  LinearBasicsLab,
  DifferentialEquationsLab,
  DifferentialEulerLab,
  SlopeExamples,
  TangentExample,
  UniquenessExample,
  SolutionFamilyLab,
  StabilityLab,
  BoundaryLab,
  HeatBoundaryLab,
  FirstOrderOdeLab,
  OdeSystemsLab,
  ForcePairs,
  SpringBalance,
  TruckLab,
  ElbowLab,
  RotatingFramesLab,
  AdjointLab,
  DhLab,
  HandEyeLab,
  ProjectiveLab,
  TfLab,
  BodyPoe,
  PoeAxes,
  PoeRail,
  UrdfLab,
  UrdfTree,
  Ur5Home,
  TwistJacobians,
  AxisDependency,
  ArmStatics,
  Manipulability,
  HomogeneousLab,
  PivotSquare,
  FrameChain,
  Px100Lab,
  Px100Vision,
  TrigIdentityLab,
  TrigGeometryLab,
  TrigMotionLab,
  MathRouteLab,
  TrigCircleLab,
  TangentLawLab,
  ParallaxLab,
  TriangleLawLab,
  PlaneIntersectionLab,
  RowColumnLab,
  MatrixOrderLab,
  LaserSpacesLab,
  LinearAlgebraLab,
  RankLab,
  ProjectionLab,
  CalculusBasicsLab,
  ProbabilityBasicsLab,
  ControlBasicsLab,
  MathBasicsLab,
  PhysicsBasicsLab,
  MachineBasicsLab,
  MlBasicsLab,
  GaussianBlurLab,
  SpotLab,
  FlowLab,
  BasisLab,
  GimbalLab,
  UnitVector,
  DirectionSections,
  DirectionDial,
  DirectionLimit,
  TdDelivery,
  PolicySlope,
  PpoClip,
  PpoEpochs,
  OrbLoop,
  SlamLab,
  KalmanFilter,
  ParticleFilter,
  MathSourceFigure,
  ControlSourceFigure,
  NavSourceFigure,
  RobotSourceFigure,
  TextbookFigure,
  VectorReference,
  Planar3RArm,
  RotationExp,
  ScrewMotion,
  PinholeScreen,
  PinholeCamera,
  EpipolarGeometry,
  DetectAndReach,
  YoloArmScenes,
  CSpaceTorus,
  CSpaceDistanceMaps,
  CSpaceAStar,
  CoulombFriction,
  FrictionConeSide,
  FrictionPyramid,
  WrenchCone,
  LqrBackward,
  LqrSpring,
  LqrSpringPair,
  LqrIntegral,
  LqrBellman: function CostComparison() {
    return <LqrBellman baseUrl={useBaseUrl("/")} />
  },
  LqrFeedback,
  JointGainLab,
  CartLqr,
  JointLqg,
  LqrSplit,
  LqrHorizon,
  PotentialField,
  MpcLimits,
  LqrMpc,
  TwoFingerGrasp,
  GraspWrenchHull,
  AutowareMap,
  SteeringArc,
  PursuitLab,
  AutowareDrive,
  MoveItChomp,
  ReachTriangle,
  ElbowSide,
  EdgeOfReach,
  SameHeight,
  TwoBearings,
  TwoRanges,
  RangeAndAngle,
  LostDigits,
  RotationSteps,
  SmallAngle,
  AngleSum,
  WheelOdometry,
  HarmonicMap,
  FadingSlope,
  DistanceMap,
  TiltSensor,
  HeadingFromFixes,
  AngleAverage,
  FlightGlobe,
  DistanceFormulas,
  RotationTriangle,
  OvershootLab,
  InputShaper,
  ModeShapes,
  SameBump,
  HeatPad,
  WaveCable,
  StepLimit,
  StickFingers,
  StickRun: function StickRunLesson() {
    return <StickRun baseUrl={useBaseUrl("/")} />
  },
  CarriedBlock,
  ArchTray: function ArchTrayLesson() {
    return <ArchTray baseUrl={useBaseUrl("/")} />
  },
  EnergyTorque,
  ActionLab,
  ArmTorque,
  ElbowEnergy,
  FreeShoulder,
  PhasePortrait,
  LegendreLab,
  IntegratorLab,
  PhaseArea,
  StopOrTurn,
  BridgeWalk,
  CircuitBuilder,
  InspectionRoute,
  RoomTour,
  TreeSweep,
  GrayCode,
  ChannelFlow,
  FieldDrive,
  FlowLines,
  OpticalFlow,
  ObstacleCost,
  PathPush,
  PathSpread,
  ChompStarts,
  PoleGym,
  PlanMix,
  LatePlans,
  CrashCount,
  ControlRates,
  ConstraintTypes,
  TwoRobots,
  NameSteps,
  FleetTraffic,
  PackageNames,
  LensCircle,
  RoomViews,
  MarsHorizon,
  BoatRace,
  CircleReward,
  RewardLearning,
  LqrStateWeights,
  HyperbolicDisks,
  VanishingPoint,
  IouGrades,
  GluedPatches,
  CartLoop,
  LaneSteering,
  WasmBuildFiles,
  StereoTriangles,
  NewtonIkSteps,
  RangeDistribution,
  DoorCorridor,
  AStarSteps,
  PoleCrossing,
  LqrSpringInput,
  LqrCostParabola,
  MpcHorizonCost,
  SlamGraph,
  BearingCompass,
  PotentialStarts,
  PotentialTraps,
}
