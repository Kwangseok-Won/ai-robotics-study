/**
 * The widgets' static HTML must match what the browser renders, or React reports a
 * hydration mismatch. The browser's JavaScript engine may return other last bits
 * than Node's from the Math functions that ECMAScript lets engines approximate, so
 * these tests render every widget as the server does, once with Node's Math and
 * again with the magnitudes of those functions' results a few units in the last
 * place (ULPs) off. The SVG must stay the same, and so must every tag and attribute
 * of the HTML. For arithmetic-only widgets we also compare text outside the SVG:
 * other widgets show round-off values such as 2.2e-16 at full precision, and those
 * follow the last bits (HANDOFF.md, next step 37).
 *
 * Vite compiles these files without the styled-jsx transform that both apps run.
 * A <style jsx> block therefore renders as a plain <style> element here, and React
 * warns "Received `true` for a non-boolean attribute `jsx`". The SVG numbers do not
 * depend on the transform. A value put into a block can change the class name that
 * styled-jsx adds to the elements, which these renders do not show, so the last
 * test requires that no block in src puts a value in.
 */
import { readdirSync, readFileSync } from "node:fs"
import type { ComponentType, ReactElement } from "react"
import ts from "typescript"
import { describe, expect, it, vi } from "vitest"

import { SVG_DECIMALS } from "../src/svg-number"

// These models use none of the Math methods patched below. Importing the
// whole kinematics package used to count an unrelated Math.tan in friction.ts.
const ARITHMETIC_SVG = {
  UrdfLab: async () => (await import("../src/urdf-lab")).UrdfLab,
  UrdfTree: async () => (await import("../src/urdf-figures")).UrdfTree,
  Ur5Home: async () => (await import("../src/urdf-figures")).Ur5Home,
  PoeAxes: async () => (await import("../src/poe-axes")).PoeAxes,
  PoeRail: async () => (await import("../src/poe-axes")).PoeRail,
  ForcePairs: async () => (await import("../src/force-pairs")).ForcePairs,
  SpringBalance: async () => (await import("../src/force-pairs")).SpringBalance,
  TruckLab: async () => (await import("../src/dynamics-lab")).TruckLab,
  ElbowLab: async () => (await import("../src/dynamics-lab")).ElbowLab,
  RotatingFramesLab: async () =>
    (await import("../src/rotating-frames-lab")).RotatingFramesLab,
  AdjointLab: async () => (await import("../src/adjoint-lab")).AdjointLab,
  DhLab: async () => (await import("../src/dh-lab")).DhLab,
  HandEyeLab: async () => (await import("../src/hand-eye-lab")).HandEyeLab,
  ProjectiveLab: async () =>
    (await import("../src/projective-lab")).ProjectiveLab,
  TfLab: async () => (await import("../src/tf-lab")).TfLab,
  FrameChain: async () => (await import("../src/frame-chain")).FrameChain,
  SolutionFamilyLab: async () =>
    (await import("../src/ode-conditions")).SolutionFamilyLab,
  MatrixOrderLab: async () => {
    const { MatrixOrderLab } = await import("../src/matrix-order")
    return () => (
      <>
        <MatrixOrderLab />
        <MatrixOrderLab mode="product" />
      </>
    )
  },
  LinearAlgebraLab: async () =>
    (await import("../src/linear-algebra")).LinearAlgebraLab,
  RankLab: async () => (await import("../src/linear-algebra")).RankLab,
  CalculusBasicsLab: async () => {
    const { CalculusBasicsLab } = await import("../src/calculus-basics")
    return function Examples() {
      return (
        <>
          <CalculusBasicsLab />
          <CalculusBasicsLab mode="area" />
          <CalculusBasicsLab mode="loss" />
        </>
      )
    }
  },
  ProbabilityBasicsLab: async () => {
    const { ProbabilityBasicsLab } = await import("../src/probability-basics")
    return function Examples() {
      return (
        <>
          <ProbabilityBasicsLab />
          <ProbabilityBasicsLab mode="alarm" />
        </>
      )
    }
  },
  ControlBasicsLab: async () => {
    const { ControlBasicsLab } = await import("../src/control-basics")
    return function Examples() {
      return (
        <>
          <ControlBasicsLab />
          <ControlBasicsLab mode="force" />
          <ControlBasicsLab mode="saturation" />
        </>
      )
    }
  },
  PhysicsBasicsLab: async () =>
    (await import("../src/physics-basics")).PhysicsBasicsLab,
  MlBasicsLab: async () => {
    const { MlBasicsLab } = await import("../src/ml-basics")
    return function LearningFigures() {
      return (
        <>
          <MlBasicsLab />
          <MlBasicsLab source="regression" />
          <MlBasicsLab source="relu" />
          <MlBasicsLab source="xor" />
          <MlBasicsLab source="backprop" />
        </>
      )
    }
  },
  TdDelivery: async () => (await import("../src/policy-gradient")).TdDelivery,
  PpoClip: async () => (await import("../src/policy-gradient")).PpoClip,
  OrbMap: async () => (await import("../src/orb-slam")).OrbMap,
  OrbTrack: async () => (await import("../src/orb-slam")).OrbTrack,
  OrbMatch: async () => (await import("../src/orb-slam")).OrbMatch,
  OrbStart: async () => (await import("../src/orb-slam")).OrbStart,
  OrbDepth: async () => (await import("../src/orb-slam")).OrbDepth,
  // The robots start to learn after the first render, so the server draws an empty chart.
  RewardLearning: async () =>
    (await import("../src/reward-learning")).RewardLearning,
  TwoRobots: async () => (await import("../src/two-robots")).TwoRobots,
  BridgeWalk: async () => (await import("../src/bridge-walk")).BridgeWalk,
  CircuitBuilder: async () =>
    (await import("../src/circuit-builder")).CircuitBuilder,
  InspectionRoute: async () =>
    (await import("../src/inspection-route")).InspectionRoute,
  RoomTour: async () => (await import("../src/room-tour")).RoomTour,
  TreeSweep: async () => (await import("../src/tree-sweep")).TreeSweep,
  AutowareMap: async () => (await import("../src/autoware-map")).AutowareMap,
  MoveItChomp: async () => (await import("../src/moveit-chomp")).MoveItChomp,
  PathSpread: async () => (await import("../src/path-spread")).PathSpread,
  LqrStateWeights: async () =>
    (await import("../src/lqr-state-weights")).LqrStateWeights,
  GluedPatches: async () => (await import("../src/glued-patches")).GluedPatches,
  IouGrades: async () => (await import("../src/iou-grades")).IouGrades,
  WasmBuildFiles: async () =>
    (await import("../src/wasm-build-files")).WasmBuildFiles,
  MpcHorizonCost: async () =>
    (await import("../src/mpc-horizon-cost")).MpcHorizonCost,
  AStarSteps: async () => (await import("../src/a-star-steps")).AStarSteps,
  MjpcLab: async () => (await import("../src/mjpc-lab")).MjpcLab,
  MjpcSpline: async () => (await import("../src/mjpc-spline")).MjpcSpline,
  CheetahContact: async () =>
    (await import("../src/cheetah-contact")).CheetahContact,
  OsqpReuse: async () => (await import("../src/osqp-reuse")).OsqpReuse,
  CoverageRows: async () => (await import("../src/opennav-lab")).CoverageRows,
  OpenNavLab: async () => (await import("../src/opennav-lab")).OpenNavLab,
  AreaLab: async () => (await import("../src/area-lab")).AreaLab,
  NormLab: async () => (await import("../src/norm-probability")).NormLab,
  RiccatiPoles: async () => (await import("../src/riccati-poles")).RiccatiPoles,
  LqrSpringPair: async () => (await import("../src/lqr-spring")).LqrSpringPair,
  LqrBackward: async () => (await import("../src/lqr-backward")).LqrBackward,
  LqrIntegral: async () => (await import("../src/lqr-integral")).LqrIntegral,
  LqrBellman: async () => (await import("../src/lqr-bellman")).LqrBellman,
  LqrFeedback: async () => (await import("../src/lqr-feedback")).LqrFeedback,
  JointLqg: async () => (await import("../src/joint-lqg")).JointLqg,
  LqrSplit: async () => (await import("../src/lqr-split")).LqrSplit,
  LqrHorizon: async () => (await import("../src/lqr-horizon")).LqrHorizon,
  MpcLimits: async () => (await import("../src/mpc-limits")).MpcLimits,
  LqrMpc: async () => (await import("../src/lqr-mpc")).LqrMpc,
  CrashCount: async () => (await import("../src/crash-count")).CrashCount,
  HarmonicMap: async () => (await import("../src/harmonic-map")).HarmonicMap,
  SameBump: async () => (await import("../src/same-bump")).SameBump,
  HeatPad: async () => (await import("../src/heat-pad")).HeatPad,
  StepLimit: async () => (await import("../src/step-limit")).StepLimit,
}

/** The widgets that draw SVG, by the names the lessons use. */
const WIDGETS: Record<string, () => Promise<ComponentType>> = {
  DifferentialEquationsLab: async () =>
    (await import("../src/differential-equations")).DifferentialEquationsLab,
  DifferentialEulerLab: async () =>
    (await import("../src/differential-equations")).DifferentialEulerLab,
  SlopeExamples: async () => (await import("../src/ode-figures")).SlopeExamples,
  TangentExample: async () =>
    (await import("../src/ode-figures")).TangentExample,
  UniquenessExample: async () =>
    (await import("../src/ode-figures")).UniquenessExample,
  PlaneIntersectionLab: async () =>
    (await import("../src/plane-intersection")).PlaneIntersectionLab,
  RowColumnLab: async () => (await import("../src/row-column")).RowColumnLab,
  LaserSpacesLab: async () => {
    const { LaserSpacesLab } = await import("../src/laser-spaces")
    return () => (
      <>
        <LaserSpacesLab />
        <LaserSpacesLab mode="factor" />
        <LaserSpacesLab mode="command" />
        <LaserSpacesLab mode="projection" />
      </>
    )
  },
  BodyPoe: async () => (await import("../src/body-poe")).BodyPoe,
  TwistJacobians: async () =>
    (await import("../src/twist-jacobians")).TwistJacobians,
  AxisDependency: async () =>
    (await import("../src/axis-dependency")).AxisDependency,
  ArmStatics: async () => (await import("../src/arm-statics")).ArmStatics,
  Manipulability: async () =>
    (await import("../src/manipulability")).Manipulability,
  HomogeneousLab: async () =>
    (await import("../src/homogeneous-lab")).HomogeneousLab,
  PivotSquare: async () => (await import("../src/pivot-square")).PivotSquare,
  Px100Lab: async () => (await import("../src/px100-lab")).Px100Lab,
  Px100Vision: async () => (await import("../src/px100-vision")).Px100Vision,
  TrigIdentityLab: async () => {
    const { TrigIdentityLab } = await import("../src/trig-identities")
    return () => (
      <>
        <TrigIdentityLab />
        <TrigIdentityLab mode="bearing" />
        <TrigIdentityLab mode="rotate" />
        <TrigIdentityLab mode="area" />
        <TrigIdentityLab mode="signs" />
        <TrigIdentityLab mode="half" />
        <TrigIdentityLab mode="solve" />
      </>
    )
  },
  TrigGeometryLab: async () => {
    const { TrigGeometryLab } = await import("../src/trig-geometry")
    return () => (
      <>
        <TrigGeometryLab />
        <TrigGeometryLab mode="secant" />
        <TrigGeometryLab mode="sphere" />
      </>
    )
  },
  TrigMotionLab: async () => {
    const { TrigMotionLab } = await import("../src/trig-motion")
    return () => (
      <>
        <TrigMotionLab />
        <TrigMotionLab mode="limit" />
        <TrigMotionLab mode="power" />
      </>
    )
  },
  MathRouteLab: async () => {
    const { MathRouteLab } = await import("../src/math-route")
    return () => (
      <>
        <MathRouteLab />
        <MathRouteLab mode="logs" />
      </>
    )
  },
  TrigCircleLab: async () => (await import("../src/trig-circle")).TrigCircleLab,
  TangentLawLab: async () => (await import("../src/tangent-law")).TangentLawLab,
  ParallaxLab: async () => (await import("../src/parallax")).ParallaxLab,
  TriangleLawLab: async () =>
    (await import("../src/triangle-law")).TriangleLawLab,
  StabilityLab: async () =>
    (await import("../src/ode-conditions")).StabilityLab,
  BoundaryLab: async () => (await import("../src/ode-conditions")).BoundaryLab,
  HeatBoundaryLab: async () =>
    (await import("../src/ode-conditions")).HeatBoundaryLab,
  FirstOrderOdeLab: async () =>
    (await import("../src/first-order-ode")).FirstOrderOdeLab,
  OdeSystemsLab: async () => (await import("../src/ode-systems")).OdeSystemsLab,
  ProjectionLab: async () =>
    (await import("../src/projection-lab")).ProjectionLab,
  LinearBasicsLab: async () =>
    (await import("../src/linear-basics")).LinearBasicsLab,
  MathBasicsLab: async () => (await import("../src/math-basics")).MathBasicsLab,
  MachineBasicsLab: async () =>
    (await import("../src/machine-basics")).MachineBasicsLab,
  ...ARITHMETIC_SVG,
  RobotSourceFigure: async () => {
    const { RobotSourceFigure, robotFigureIds } =
      await import("../src/robot-source-figure")
    return () => (
      <>
        {robotFigureIds.map((id) => (
          <RobotSourceFigure id={id} key={id} />
        ))}
      </>
    )
  },
  NavSourceFigure: async () => {
    const { NavSourceFigure, navFigureIds } =
      await import("../src/nav-source-figure")
    return () => (
      <>
        {navFigureIds.map((id) => (
          <NavSourceFigure id={id} key={id} />
        ))}
      </>
    )
  },
  MathSourceFigure: async () => {
    const { MathSourceFigure, mathDrawings } =
      await import("../src/math-source-figure")
    return () => (
      <>
        {(Object.keys(mathDrawings) as (keyof typeof mathDrawings)[]).map(
          (id) => (
            <MathSourceFigure id={id} key={id} />
          )
        )}
      </>
    )
  },
  ControlSourceFigure: async () => {
    const { ControlSourceFigure } = await import("../src/control-source-figure")
    const { controlDrawings } = await import("../src/control-source-drawings")
    return () => (
      <>
        {(Object.keys(controlDrawings) as (keyof typeof controlDrawings)[]).map(
          (id) => (
            <ControlSourceFigure id={id} key={id} />
          )
        )}
      </>
    )
  },

  LqrSpring: async () => (await import("../src/lqr-spring")).LqrSpring,
  MppiCorner: async () => (await import("../src/mppi-corner")).MppiCorner,
  OsqpLab: async () => (await import("../src/osqp-lab")).OsqpLab,
  OsqpBenchmarks: async () =>
    (await import("../src/osqp-benchmarks")).OsqpBenchmarks,
  GradientLab: async () => (await import("../src/gradient-lab")).GradientLab,
  ManipulabilityLab: async () =>
    (await import("../src/manipulability-lab")).ManipulabilityLab,
  ProbabilityLab: async () =>
    (await import("../src/norm-probability")).ProbabilityLab,
  RiccatiFlow: async () => (await import("../src/riccati-flow")).RiccatiFlow,
  RiccatiClock: async () => (await import("../src/riccati-clock")).RiccatiClock,
  Planar3RArm: async () => (await import("../src/planar-3r-arm")).Planar3RArm,
  RotationExp: async () => (await import("../src/rotation-exp")).RotationExp,
  ScrewMotion: async () => (await import("../src/screw-motion")).ScrewMotion,
  PinholeScreen: async () =>
    (await import("../src/pinhole-screen")).PinholeScreen,
  PinholeCamera: async () =>
    (await import("../src/pinhole-camera")).PinholeCamera,
  EpipolarGeometry: async () =>
    (await import("../src/epipolar-geometry")).EpipolarGeometry,
  DetectAndReach: async () =>
    (await import("../src/detect-and-reach")).DetectAndReach,
  CSpaceTorus: async () => (await import("../src/cspace-torus")).CSpaceTorus,
  CSpaceDistanceMaps: async () =>
    (await import("../src/cspace-distance")).CSpaceDistanceMaps,
  CSpaceAStar: async () => (await import("../src/cspace-search")).CSpaceAStar,
  CoulombFriction: async () =>
    (await import("../src/coulomb-friction")).CoulombFriction,
  FrictionConeSide: async () =>
    (await import("../src/friction-cone-side")).FrictionConeSide,
  FrictionPyramid: async () =>
    (await import("../src/friction-pyramid")).FrictionPyramid,
  WrenchCone: async () => (await import("../src/wrench-cone")).WrenchCone,
  CartLqr: async () => (await import("../src/cart-lqr")).CartLqr,
  JointGainLab: async () =>
    (await import("../src/joint-gain-lab")).JointGainLab,
  MujocoLab: async () => (await import("../src/mujoco-lab")).MujocoLab,
  PolarLab: async () => (await import("../src/polar")).PolarLab,
  SpatialLab: async () => {
    const { SpatialLab } = await import("../src/spatial-lab")
    return function ArmLesson() {
      return <SpatialLab lesson="forward-kinematics-3r" />
    }
  },
  RvizGazebo: async () => (await import("../src/rviz-gazebo")).RvizGazebo,
  RobotDigitalTwin: async () =>
    (await import("../src/robot-digital-twin")).RobotDigitalTwin,
  SphericalLab: async () => (await import("../src/spherical")).SphericalLab,
  CylindricalLab: async () =>
    (await import("../src/cylindrical")).CylindricalLab,
  PolarWall: async () => (await import("../src/polar")).PolarWall,
  MahalanobisLab: async () =>
    (await import("../src/mahalanobis")).MahalanobisLab,
  JointRoutes: async () => (await import("../src/non-euclidean")).JointRoutes,
  TriangleLab: async () => (await import("../src/non-euclidean")).TriangleLab,
  JacobianPatch: async () =>
    (await import("../src/jacobian-lab")).JacobianPatch,
  DampedVelocity: async () =>
    (await import("../src/jacobian-lab")).DampedVelocity,
  GaussianBlurLab: async () =>
    (await import("../src/gaussian-blur")).GaussianBlurLab,
  SpotLab: async () => (await import("../src/spot-lab")).SpotLab,
  FlowLab: async () => (await import("../src/flow-lab")).FlowLab,
  BasisLab: async () => (await import("../src/basis-lab")).BasisLab,
  GimbalLab: async () => (await import("../src/gimbal-lab")).GimbalLab,
  VectorReference: async () => {
    const { VectorReference } = await import("../src/vector-reference")
    return function VectorReferences() {
      return (
        <>
          <VectorReference example="displacement" />
          <VectorReference example="components" />
        </>
      )
    }
  },
  UnitVector: async () =>
    (await import("../src/directional-derivative")).UnitVector,
  DirectionSections: async () =>
    (await import("../src/directional-derivative")).DirectionSections,
  DirectionDial: async () =>
    (await import("../src/directional-derivative")).DirectionDial,
  DirectionLimit: async () =>
    (await import("../src/directional-derivative")).DirectionLimit,
  PolicySlope: async () => (await import("../src/policy-gradient")).PolicySlope,
  PpoEpochs: async () => (await import("../src/policy-gradient")).PpoEpochs,
  OrbFrames: async () => (await import("../src/orb-slam")).OrbFrames,
  OrbLoop: async () => (await import("../src/orb-loop")).OrbLoop,
  SlamLab: async () => (await import("../src/slam")).SlamLab,
  KalmanFilter: async () => (await import("../src/kalman-filter")).KalmanFilter,
  ParticleFilter: async () =>
    (await import("../src/particle-filter")).ParticleFilter,
  PotentialField: async () =>
    (await import("../src/potential-field")).PotentialField,
  TwoFingerGrasp: async () =>
    (await import("../src/two-finger-grasp")).TwoFingerGrasp,
  GraspWrenchHull: async () =>
    (await import("../src/grasp-wrench-hull")).GraspWrenchHull,
  SteeringArc: async () => (await import("../src/steering-arc")).SteeringArc,
  PursuitLab: async () => (await import("../src/pursuit-lab")).PursuitLab,
  AutowareDrive: async () =>
    (await import("../src/autoware-drive")).AutowareDrive,
  ReachTriangle: async () =>
    (await import("../src/reach-triangle")).ReachTriangle,
  ElbowSide: async () => (await import("../src/elbow-side")).ElbowSide,
  EdgeOfReach: async () => (await import("../src/edge-of-reach")).EdgeOfReach,
  SameHeight: async () => (await import("../src/same-height")).SameHeight,
  TwoBearings: async () => (await import("../src/two-bearings")).TwoBearings,
  TwoRanges: async () => (await import("../src/two-ranges")).TwoRanges,
  RangeAndAngle: async () =>
    (await import("../src/range-and-angle")).RangeAndAngle,
  LostDigits: async () => (await import("../src/lost-digits")).LostDigits,
  RotationSteps: async () =>
    (await import("../src/rotation-steps")).RotationSteps,
  SmallAngle: async () => (await import("../src/small-angle")).SmallAngle,
  AngleSum: async () => (await import("../src/angle-sum")).AngleSum,
  WheelOdometry: async () =>
    (await import("../src/wheel-odometry")).WheelOdometry,
  FadingSlope: async () => (await import("../src/fading-slope")).FadingSlope,
  DistanceMap: async () => (await import("../src/distance-map")).DistanceMap,
  TiltSensor: async () => (await import("../src/tilt-sensor")).TiltSensor,
  HeadingFromFixes: async () =>
    (await import("../src/heading-from-fixes")).HeadingFromFixes,
  AngleAverage: async () => (await import("../src/angle-average")).AngleAverage,
  FlightGlobe: async () => (await import("../src/flight-globe")).FlightGlobe,
  DistanceFormulas: async () =>
    (await import("../src/distance-formulas")).DistanceFormulas,
  RotationTriangle: async () =>
    (await import("../src/rotation-triangle")).RotationTriangle,
  OvershootLab: async () => (await import("../src/overshoot-lab")).OvershootLab,
  InputShaper: async () => (await import("../src/input-shaper")).InputShaper,
  ModeShapes: async () => (await import("../src/mode-shapes")).ModeShapes,
  WaveCable: async () => (await import("../src/wave-cable")).WaveCable,
  EnergyTorque: async () => (await import("../src/energy-torque")).EnergyTorque,
  ActionLab: async () => (await import("../src/action-lab")).ActionLab,
  ArmTorque: async () => (await import("../src/arm-torque")).ArmTorque,
  ElbowEnergy: async () => (await import("../src/elbow-energy")).ElbowEnergy,
  FreeShoulder: async () => (await import("../src/free-shoulder")).FreeShoulder,
  PhasePortrait: async () =>
    (await import("../src/phase-portrait")).PhasePortrait,
  LegendreLab: async () => (await import("../src/legendre-lab")).LegendreLab,
  IntegratorLab: async () =>
    (await import("../src/integrator-lab")).IntegratorLab,
  PhaseArea: async () => (await import("../src/phase-area")).PhaseArea,
  StopOrTurn: async () => (await import("../src/stop-or-turn")).StopOrTurn,
  GrayCode: async () => (await import("../src/gray-code")).GrayCode,
  ChannelFlow: async () => (await import("../src/channel-flow")).ChannelFlow,
  FieldDrive: async () => (await import("../src/field-drive")).FieldDrive,
  FlowLines: async () => (await import("../src/flow-lines")).FlowLines,
  OpticalFlow: async () => (await import("../src/optical-flow")).OpticalFlow,
  ObstacleCost: async () => (await import("../src/obstacle-cost")).ObstacleCost,
  PathPush: async () => (await import("../src/path-push")).PathPush,
  ChompStarts: async () => (await import("../src/chomp-starts")).ChompStarts,
  PoleGym: async () => (await import("../src/pole-gym")).PoleGym,
  PlanMix: async () => (await import("../src/plan-mix")).PlanMix,
  LatePlans: async () => (await import("../src/late-plans")).LatePlans,
  ConstraintTypes: async () =>
    (await import("../src/constraint-types")).ConstraintTypes,
  ControlRates: async () => (await import("../src/control-rates")).ControlRates,
  FleetTraffic: async () => (await import("../src/fleet-traffic")).FleetTraffic,
  StickFingers: async () => (await import("../src/stick-fingers")).StickFingers,
  CarriedBlock: async () => (await import("../src/carried-block")).CarriedBlock,
  ArchTray: async () => (await import("../src/arch-tray")).ArchTray,
  LensCircle: async () => (await import("../src/lens-circle")).LensCircle,
  RoomViews: async () => (await import("../src/room-views")).RoomViews,
  MarsHorizon: async () => (await import("../src/mars-horizon")).MarsHorizon,
  BoatRace: async () => (await import("../src/boat-race")).BoatRace,
  CircleReward: async () => (await import("../src/circle-reward")).CircleReward,
  HyperbolicDisks: async () =>
    (await import("../src/hyperbolic-disks")).HyperbolicDisks,
  VanishingPoint: async () =>
    (await import("../src/vanishing-point")).VanishingPoint,
  CartLoop: async () => (await import("../src/cart-loop")).CartLoop,
  LaneSteering: async () => (await import("../src/lane-steering")).LaneSteering,
  StereoTriangles: async () =>
    (await import("../src/stereo-triangles")).StereoTriangles,
  NewtonIkSteps: async () =>
    (await import("../src/newton-ik-steps")).NewtonIkSteps,
  RangeDistribution: async () =>
    (await import("../src/range-distribution")).RangeDistribution,
  DoorCorridor: async () => (await import("../src/door-corridor")).DoorCorridor,
  PoleCrossing: async () => (await import("../src/pole-crossing")).PoleCrossing,
  LqrSpringInput: async () =>
    (await import("../src/lqr-spring-input")).LqrSpringInput,
  LqrCostParabola: async () =>
    (await import("../src/lqr-cost-parabola")).LqrCostParabola,
  SlamGraph: async () => (await import("../src/slam-graph")).SlamGraph,
  BearingCompass: async () =>
    (await import("../src/bearing-compass")).BearingCompass,
  PotentialStarts: async () =>
    (await import("../src/potential-traps")).PotentialStarts,
  PotentialTraps: async () =>
    (await import("../src/potential-traps")).PotentialTraps,
}

/** The other widgets the lessons use, rendered as the lessons render them. */
const DRAWS_NO_SVG: Record<string, () => Promise<ReactElement>> = {
  NameSteps: async () => {
    const { NameSteps } = await import("../src/name-steps")
    return <NameSteps />
  },
  PackageNames: async () => {
    const { PackageNames } = await import("../src/package-names")
    return <PackageNames />
  },
  OpenNavFiles: async () => {
    const { OpenNavFiles } = await import("../src/opennav-files")
    return <OpenNavFiles />
  },
  GeoLiteLookup: async () => {
    const { GeoLiteLookup } = await import("../src/geolite-lookup")
    return <GeoLiteLookup />
  },
  StickRun: async () => {
    const { StickRun } = await import("../src/stick-run")
    return <StickRun />
  },
  MujocoExperiment: async () => {
    const { MujocoExperiment } = await import("../src/mujoco-experiment")
    return <MujocoExperiment lesson="yolo-robot-arm" />
  },
  ReferenceData: async () => {
    const { ReferenceData } = await import("../src/reference-data")
    return (
      <ReferenceData
        series={JSON.stringify({
          kind: "arm",
          rows: [
            [0, -15, 75, -90],
            [45, 30, 75, -90],
          ],
        })}
      />
    )
  },
  LessonTitle: async () => {
    const { LessonTitle } = await import("../src/lesson-title")
    return <LessonTitle id="lesson-title">로봇 팔</LessonTitle>
  },
  LessonCode: async () => {
    const { LessonCode } = await import("../src/lesson-code")
    return <LessonCode language="octave" path="demo.m" source="disp(1)" />
  },
  TextbookFigure: async () => {
    const { TextbookFigure } = await import("../src/textbook-figure")
    const { figures } = await import("../src/textbook-figures")
    return <TextbookFigure collection={Object.keys(figures).join(" ")} />
  },
  YoloArmScenes: async () => {
    const { YoloArmScenes } = await import("../src/detect-and-reach")
    return <YoloArmScenes />
  },
}

/** What a lesson renders for the widget with this name. */
async function element(name: string): Promise<ReactElement> {
  if (name in DRAWS_NO_SVG) return DRAWS_NO_SVG[name]!()
  const Widget = await WIDGETS[name]!()
  return <Widget />
}

/** The Math functions whose results ECMAScript lets each engine approximate. */
const APPROXIMATED = [
  "acos",
  "acosh",
  "asin",
  "asinh",
  "atan",
  "atan2",
  "atanh",
  "cbrt",
  "cos",
  "cosh",
  "exp",
  "expm1",
  "hypot",
  "log",
  "log10",
  "log1p",
  "log2",
  "pow",
  "sin",
  "sinh",
  "tan",
  "tanh",
] as const

type MathFunction = (...args: number[]) => number
const mathTable = Math as unknown as Record<string, MathFunction>

const f64 = new Float64Array(1)
const bits = new BigUint64Array(f64.buffer)

/** x with its magnitude moved by `ulps` units in the last place. */
function nudge(x: number, ulps: number): number {
  if (ulps === 0 || x === 0 || !Number.isFinite(x)) return x
  f64[0] = x
  bits[0] = bits[0]! + BigInt(ulps)
  return f64[0]!
}

/** Small deterministic generator (mulberry32), so a failure can be reproduced. */
function generator(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Engine {
  name: string
  /** A fresh source of the ULPs to add to the magnitude of each result. */
  offsets: () => () => number
}

// vitest shortens a $name value longer than 40 characters in a test title
// (taskTitleValueFormatTruncate), so every name stays within 40 to keep the seed.
const ENGINES: Engine[] = [
  { name: "every result 1 ULP farther from zero", offsets: () => () => 1 },
  { name: "every result 1 ULP closer to zero", offsets: () => () => -1 },
  ...[1, 2, 3, 4, 5, 6].map((seed) => ({
    name: `magnitudes moved -2 to 2 ULPs, seed ${seed}`,
    offsets: () => {
      const random = generator(seed)
      return () => Math.floor(random() * 5) - 2
    },
  })),
]

/**
 * Server-renders one widget from freshly evaluated modules, so that constants the
 * modules compute when they load also see the current Math. Returns the HTML and
 * how many Math results were changed while loading and rendering.
 */
async function render(
  name: string,
  engine: Engine | null
): Promise<{ html: string; changed: number }> {
  vi.resetModules()
  const { renderToString } = await import("react-dom/server")
  const originals = new Map<string, MathFunction>()
  let changed = 0
  if (engine) {
    const ulps = engine.offsets()
    for (const fn of APPROXIMATED) {
      const original = mathTable[fn]!
      originals.set(fn, original)
      mathTable[fn] = (...args: number[]) => {
        const result = original(...args)
        // ECMAScript fixes the result of pow(x, 0) and of most calls whose arguments
        // are all zero, infinite or NaN, such as cos(0) and exp(-Infinity). Those
        // calls keep their results; so do the few of them that it lets engines
        // approximate, such as atan(Infinity) and acos(0). Every other call can move,
        // including hypot(x, 0, z), unless its result is zero or infinite (nudge).
        if (
          args.every((a) => a === 0 || !Number.isFinite(a)) ||
          (fn === "pow" && args[1] === 0)
        )
          return result
        // A short calculation can draw only zero offsets.
        // Ensure a perturbation before allowing random zero offsets.
        const offset = ulps()
        const nudged = nudge(result, offset === 0 && changed === 0 ? 1 : offset)
        if (nudged !== result) changed++
        return nudged
      }
    }
  }
  try {
    return { html: renderToString(await element(name)), changed }
  } finally {
    for (const [fn, original] of originals) mathTable[fn] = original
  }
}

const svgParts = (html: string) => html.match(/<svg[\s\S]*?<\/svg>/g) ?? []

/** Every tag of the HTML with its attributes, without the text between tags. */
const tags = (html: string) => html.match(/<[^>]*>/g) ?? []

/** A number in an attribute value, with its sign and exponent but without a unit. */
const NUMBER = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi

/** Attributes that hold coordinates, lengths or path data. */
const GEOMETRY = new Set([
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "cx",
  "cy",
  "r",
  "rx",
  "dy",
  "width",
  "height",
  "font-size",
  "stroke-width",
  "textLength",
  "points",
  "d",
  "viewBox",
  "transform",
])

function geometryValues(svg: string): { attribute: string; value: string }[] {
  const found: { attribute: string; value: string }[] = []
  for (const tag of svg.match(/<[a-zA-Z][^>]*>/g) ?? []) {
    for (const [, attribute, value] of tag.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      if (GEOMETRY.has(attribute!))
        found.push({ attribute: attribute!, value: value! })
    }
  }
  return found
}

describe.each(Object.keys(WIDGETS))("%s", (name) => {
  it(`writes numbers with at most ${SVG_DECIMALS} decimals into SVG geometry attributes`, async () => {
    const { html } = await render(name, null)
    const svgs = svgParts(html)
    expect(svgs.length).toBeGreaterThan(0)
    const plain = new RegExp(`^-?\\d+(\\.\\d{1,${SVG_DECIMALS}})?$`)
    const values = svgs.flatMap(geometryValues)
    expect(values.length).toBeGreaterThan(0)
    const long = values.filter(({ value }) =>
      (value.match(NUMBER) ?? []).some((number) => !plain.test(number))
    )
    expect(long).toEqual([])
  })

  it.each(ENGINES)(
    "writes the same SVG and attributes when the Math results differ ($name)",
    async (engine) => {
      const native = await render(name, null)
      const other = await render(name, engine)
      if (name in ARITHMETIC_SVG) {
        // There may be no results to perturb. Require even the text to match.
        expect(other.html).toBe(native.html)
        return
      }
      expect(other.changed).toBeGreaterThan(0)
      expect(svgParts(other.html)).toEqual(svgParts(native.html))
      expect(tags(other.html)).toEqual(tags(native.html))
    }
  )
})

describe.each(Object.keys(DRAWS_NO_SVG))("%s", (name) => {
  it.each(ENGINES)(
    "writes the same attributes when the Math results differ ($name)",
    async (engine) => {
      const native = await render(name, null)
      const other = await render(name, engine)
      // TextbookFigure computes nothing, so other.changed may be 0 here.
      expect(tags(other.html)).toEqual(tags(native.html))
    }
  )
})

describe("WIDGETS", () => {
  // Every widget a lesson can use is a global MDX component of both apps. One that
  // draws SVG joins WIDGETS and the others join DRAWS_NO_SVG, so that the tests
  // above check it.
  const REGISTRIES: Record<string, string> = {
    "apps/web": "../../../apps/web/components/mdx-components.tsx",
    "apps/docs": "../../../apps/docs/src/theme/MDXComponents.tsx",
  }

  /** The exported names a registry imports from "@workspace/widgets/...". */
  const registered = (file: string) => {
    const path = new URL(file, import.meta.url)
    const source = ts.createSourceFile(
      path.pathname,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest
    )
    const names: string[] = []
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement)) continue
      const from = (statement.moduleSpecifier as ts.StringLiteral).text
      const clause = statement.importClause
      if (!from.startsWith("@workspace/widgets/") || !clause) continue
      if (clause.isTypeOnly) continue
      // Widgets are named exports, imported by name, with or without "as".
      expect(clause.name, `default import from ${from}`).toBeUndefined()
      const bindings = clause.namedBindings
      expect(bindings && ts.isNamedImports(bindings), from).toBe(true)
      for (const specifier of (bindings as ts.NamedImports).elements)
        if (!specifier.isTypeOnly)
          names.push((specifier.propertyName ?? specifier.name).text)
    }
    return names
  }

  it.each(Object.keys(REGISTRIES))(
    "lists every widget that %s registers",
    (app) => {
      expect(
        [...Object.keys(WIDGETS), ...Object.keys(DRAWS_NO_SVG)].sort()
      ).toEqual(registered(REGISTRIES[app]!).sort())
    }
  )

  it.each(Object.keys(DRAWS_NO_SVG))("%s draws no SVG", async (name) => {
    const { html } = await render(name, null)
    expect(html).not.toContain("<svg")
  })

  it("finds no value put into a styled-jsx block", () => {
    // A value in a <style jsx> block becomes part of the class name styled-jsx
    // writes on the component's elements, and these renders run without that
    // transform. So every block holds fixed CSS: a template literal without ${...}
    // or a css`...` constant of the same file (README section 1.4).
    const src = new URL("../src/", import.meta.url)
    const files = readdirSync(src, { recursive: true, encoding: "utf8" })
    let blocks = 0
    for (const file of files.filter((f) => f.endsWith(".tsx"))) {
      const source = ts.createSourceFile(
        file,
        readFileSync(new URL(file, src), "utf8"),
        ts.ScriptTarget.Latest
      )
      const constants = new Set<string>()
      for (const statement of source.statements) {
        if (!ts.isVariableStatement(statement)) continue
        const list = statement.declarationList
        if (!(list.flags & ts.NodeFlags.Const)) continue
        for (const { name, initializer: value } of list.declarations)
          if (
            ts.isIdentifier(name) &&
            value !== undefined &&
            ts.isTaggedTemplateExpression(value) &&
            ["css", "css.global"].includes(value.tag.getText(source)) &&
            ts.isNoSubstitutionTemplateLiteral(value.template)
          )
            constants.add(name.text)
      }
      const visit = (node: ts.Node): void => {
        // A <style> element with a jsx attribute, in any order and layout.
        // Comments and strings that mention <style jsx> are not elements.
        if (
          ts.isJsxElement(node) &&
          node.openingElement.tagName.getText(source) === "style" &&
          node.openingElement.attributes.properties.some(
            (a) => ts.isJsxAttribute(a) && a.name.getText(source) === "jsx"
          )
        ) {
          blocks++
          const children = node.children.filter(
            (c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces)
          )
          const child = children.length === 1 ? children[0] : undefined
          const css =
            child && ts.isJsxExpression(child) ? child.expression : undefined
          const { line } = source.getLineAndCharacterOfPosition(
            node.getStart(source)
          )
          expect(
            css !== undefined &&
              (ts.isNoSubstitutionTemplateLiteral(css) ||
                (ts.isIdentifier(css) && constants.has(css.text))),
            `${file}:${line + 1} holds something other than fixed CSS`
          ).toBe(true)
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
    }
    expect(blocks).toBeGreaterThan(0)
  })
})
