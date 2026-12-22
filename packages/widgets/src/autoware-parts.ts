/**
 * The seven components of Autoware and the topics on the way from the sensors to the
 * steering command, from the interface pages of the documentation:
 * https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/
 *
 * Left out: the driver topics of the single sensors, lights and gears, the route that
 * traffic light recognition reads back from planning, and the inputs of the control
 * checkers.
 */

export type PartId =
  | "sensing"
  | "map"
  | "localization"
  | "perception"
  | "planning"
  | "control"
  | "vehicle"

export const topics = {
  "/sensing/lidar/concatenated/pointcloud": {
    from: "sensing",
    what: "모든 LiDAR를 합친 Point Cloud",
  },
  "/sensing/camera/camera*/image_rect_color": {
    from: "sensing",
    what: "렌즈 왜곡을 보정한 영상",
  },
  "/sensing/imu/imu_data": {
    from: "sensing",
    what: "IMU로 잰 각속도와 가속도",
  },
  "/sensing/vehicle_velocity_converter/twist_with_covariance": {
    from: "sensing",
    what: "차의 속도와 공분산",
  },
  "/map/get_differential_pointcloud_map": {
    from: "map",
    what: "차 주변의 Point Cloud 지도 (서비스)",
  },
  "/map/vector_map": {
    from: "map",
    what: "차로와 신호등이 담긴 지도",
  },
  "/localization/kinematic_state": {
    from: "localization",
    what: "지도에서 본 차의 위치, 방향, 속도",
  },
  "/localization/acceleration": {
    from: "localization",
    what: "차의 가속도",
  },
  "/perception/object_recognition/objects": {
    from: "perception",
    what: "주변 물체의 종류, 크기, 예상 경로",
  },
  "/perception/obstacle_segmentation/pointcloud": {
    from: "perception",
    what: "바닥을 뺀 Point Cloud",
  },
  "/perception/occupancy_grid_map/map": {
    from: "perception",
    what: "칸마다 장애물이 있을 확률",
  },
  "/perception/traffic_light_recognition/traffic_signals": {
    from: "perception",
    what: "신호등의 색과 화살표",
  },
  "/planning/trajectory": {
    from: "planning",
    what: "따라갈 점들의 위치와 속도",
  },
  "/control/command/control_cmd": {
    from: "control",
    what: "앞바퀴 각도, 속도, 가속도 명령",
  },
  "/vehicle/status/velocity_status": {
    from: "vehicle",
    what: "차가 잰 속도",
  },
  "/vehicle/status/steering_status": {
    from: "vehicle",
    what: "지금 앞바퀴의 각도",
  },
} as const satisfies Record<string, { from: PartId; what: string }>

export type Topic = keyof typeof topics

export const parts: Record<
  PartId,
  {
    name: string
    english: string
    job: string
    page: string
    reads: readonly Topic[]
  }
> = {
  sensing: {
    name: "센서 처리",
    english: "Sensing",
    job: "카메라, LiDAR, GNSS, IMU에서 온 데이터를 정리해 정해진 형식으로 보냅니다.",
    page: "sensing",
    reads: ["/vehicle/status/velocity_status"],
  },
  map: {
    name: "지도",
    english: "Map",
    job: "미리 만든 지도 파일을 읽어 다른 부분에 나눠 줍니다.",
    page: "map",
    reads: [],
  },
  localization: {
    name: "위치 추정",
    english: "Localization",
    job: "LiDAR로 본 주변을 지도와 맞추고 속도와 각속도를 더해 차의 위치와 방향을 구합니다.",
    page: "localization",
    reads: [
      "/sensing/lidar/concatenated/pointcloud",
      "/sensing/imu/imu_data",
      "/sensing/vehicle_velocity_converter/twist_with_covariance",
      "/map/get_differential_pointcloud_map",
    ],
  },
  perception: {
    name: "인지",
    english: "Perception",
    job: "주변의 차, 사람, 장애물, 신호등을 찾습니다.",
    page: "perception",
    reads: [
      "/sensing/lidar/concatenated/pointcloud",
      "/sensing/camera/camera*/image_rect_color",
      "/map/get_differential_pointcloud_map",
      "/map/vector_map",
      "/localization/kinematic_state",
    ],
  },
  planning: {
    name: "계획",
    english: "Planning",
    job: "교통 규칙을 지키며 목적지까지 갈 경로와 속도를 정합니다.",
    page: "planning",
    reads: [
      "/map/vector_map",
      "/localization/kinematic_state",
      "/localization/acceleration",
      "/perception/object_recognition/objects",
      "/perception/obstacle_segmentation/pointcloud",
      "/perception/occupancy_grid_map/map",
      "/perception/traffic_light_recognition/traffic_signals",
    ],
  },
  control: {
    name: "제어",
    english: "Control",
    job: "계획한 경로를 따라가도록 앞바퀴 각도와 가속도를 정합니다.",
    page: "control",
    reads: [
      "/planning/trajectory",
      "/localization/kinematic_state",
      "/localization/acceleration",
      "/vehicle/status/steering_status",
    ],
  },
  vehicle: {
    name: "차량 인터페이스",
    english: "Vehicle interface",
    job: "명령을 실제 차의 신호로 바꿔 보내고 차의 상태를 다시 알려 줍니다.",
    page: "vehicle-interface",
    reads: ["/control/command/control_cmd"],
  },
}

export const order = Object.keys(parts) as PartId[]
export const sends = (id: PartId) =>
  (Object.keys(topics) as Topic[]).filter((topic) => topics[topic].from === id)

/** Every pair of components that a topic joins, as "from to". */
export const links = [
  ...new Set(
    order.flatMap((to) =>
      parts[to].reads.map((topic) => `${topics[topic].from} ${to}`)
    )
  ),
]

/**
 * Components that miss an input once one component is silent, directly or through another
 * one. The vehicle keeps reporting its speed and steering angle without any command, so a
 * missing command stops there.
 */
export function cutOff(silent: PartId) {
  const cut = new Set<PartId>()
  const queue: PartId[] = [silent]
  for (const from of queue) {
    if (from === "vehicle" && from !== silent) continue
    for (const to of order) {
      if (to === silent || cut.has(to)) continue
      if (!links.includes(`${from} ${to}`)) continue
      cut.add(to)
      queue.push(to)
    }
  }
  return order.filter((id) => cut.has(id))
}
