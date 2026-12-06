"""The MuJoCo scene: a table, the RRRP arm, six objects and a fixed camera.

Every length is in metres. {s} is the table frame at the arm base: its origin is on
the table top under joint 1, x_s points away from the camera and z_s up.
"""

from __future__ import annotations

from dataclasses import dataclass, field

import numpy as np

from .geometry import IMAGE_H, IMAGE_W, Arm, floor_camera_pose, intrinsic_matrix, mujoco_xyaxes

#: Lesson 1's link lengths 1.0, 0.8 and 0.4 scaled by 0.3.
ARM = Arm(lengths=(0.30, 0.24, 0.12), tool_height=0.17)

#: The robot vision lesson's camera: f = 500 pixels, principal point (320, 240).
FOCAL = 500.0
K = intrinsic_matrix(FOCAL, IMAGE_W / 2, IMAGE_H / 2)
#: Vertical field of view that gives f = 500 for a 480-pixel-high image.
FOVY_DEG = float(np.degrees(2.0 * np.arctan(IMAGE_H / 2 / FOCAL)))

#: Camera 0.6 m above the arm base, looking along x_s and tilted 50 degrees down.
#: The base and the parked arm stay below the bottom edge of the image.
CAMERA_POSITION = np.array([0.0, 0.0, 0.60])
CAMERA_PAN_DEG = 0.0
CAMERA_TILT_DEG = 50.0
TSC = floor_camera_pose(CAMERA_POSITION, CAMERA_PAN_DEG, CAMERA_TILT_DEG)

#: Joint values that fold the arm behind its base, out of the camera image.
PARKED = np.array([np.radians(180.0), np.radians(150.0), 0.0, 0.0])


@dataclass(frozen=True)
class SceneObject:
    #: Body name in the MJCF model.
    name: str
    #: The COCO class a detector should report for it.
    coco: str
    #: Position of the body frame in {s}.
    position: tuple[float, float, float]
    #: Yaw of the body about z_s, in degrees.
    yaw_deg: float
    #: Height above the table of the point the tool should reach (the center of the main part).
    grasp_height: float
    #: MJCF geoms in body coordinates.
    geoms: str

    @property
    def grasp_point(self) -> np.ndarray:
        return np.array([self.position[0], self.position[1], self.grasp_height])


def banana_geoms(
    curvature_radius: float = 0.13,
    span_deg: float = 100.0,
    r_mid: float = 0.02,
    r_end: float = 0.012,
    segments: int = 14,
) -> str:
    """A banana lying on its side: capsules along an arc in the body's xy-plane.

    The middle of the arc is at the body origin and both ends bend toward +y. Each
    capsule rests on the table, so its axis is at the height of its radius.
    """
    angles = np.radians(np.linspace(-span_deg / 2, span_deg / 2, segments + 1))
    pts = [(curvature_radius * np.sin(a), curvature_radius * (1 - np.cos(a))) for a in angles]
    geoms = []
    for i in range(segments):
        s = abs((i + 0.5) / segments - 0.5) * 2  # 0 in the middle, 1 at the ends
        r = r_mid + (r_end - r_mid) * s**1.5
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        geoms.append(
            f'<geom type="capsule" fromto="{x0:.4f} {y0:.4f} {r:.4f} {x1:.4f} {y1:.4f} {r:.4f}" '
            f'size="{r:.4f}" material="banana"/>'
        )
    # A brown stalk at one end.
    (x0, y0), a = pts[-1], angles[-1]
    x1, y1 = x0 + 0.012 * np.cos(a), y0 + 0.012 * np.sin(a)
    geoms.append(
        f'<geom type="capsule" fromto="{x0:.4f} {y0:.4f} {r_end:.4f} {x1:.4f} {y1:.4f} {r_end:.4f}" '
        'size="0.006" rgba="0.35 0.25 0.1 1"/>'
    )
    return "".join(geoms)


OBJECTS: tuple[SceneObject, ...] = (
    SceneObject(
        "apple",
        "apple",
        (0.32, 0.17, 0.04),
        0.0,
        0.04,
        '<geom type="sphere" size="0.04" material="apple"/>'
        '<geom type="cylinder" size="0.004 0.012" pos="0 0 0.045" rgba="0.3 0.2 0.1 1"/>',
    ),
    SceneObject(
        "orange",
        "orange",
        (0.46, 0.03, 0.042),
        0.0,
        0.042,
        '<geom type="sphere" size="0.042" material="orange"/>',
    ),
    SceneObject(
        "banana",
        "banana",
        (0.28, -0.16, 0.0),
        30.0,
        0.02,
        banana_geoms(),
    ),
    SceneObject(
        "cup",
        "cup",
        (0.50, -0.19, 0.045),
        0.0,
        0.045,
        '<geom type="cylinder" size="0.04 0.045" material="cup"/>'
        '<geom type="capsule" size="0.007 0.02" pos="0.05 0 0" material="cup"/>',
    ),
    SceneObject(
        "ball",
        "sports ball",
        (0.24, 0.05, 0.033),
        0.0,
        0.033,
        '<geom type="sphere" size="0.033" material="ball"/>',
    ),
    SceneObject(
        "bottle",
        "bottle",
        (0.74, 0.27, 0.07),
        0.0,
        0.07,
        '<geom type="cylinder" size="0.03 0.07" material="bottle"/>'
        '<geom type="cylinder" size="0.012 0.03" pos="0 0 0.1" material="bottle"/>',
    ),
)

#: Small spheres at known points for the projection check (geom group 4, hidden in images).
MARKERS: tuple[tuple[float, float, float], ...] = (
    (0.22, 0.25, 0.01),
    (0.22, -0.25, 0.01),
    (0.40, 0.00, 0.01),
    (0.65, 0.30, 0.01),
    (0.65, -0.30, 0.01),
    (0.80, 0.00, 0.01),
)
MARKER_RADIUS = 0.01
MARKER_GROUP = 4
#: The camera housing and its ceiling mount (geom group 3): drawn only in the overview images.
HOUSING_GROUP = 3


def look_at(eye, target) -> np.ndarray:
    """MJCF xyaxes of a camera at eye that looks at target with z_s up in its image."""
    eye, target = np.asarray(eye, dtype=float), np.asarray(target, dtype=float)
    back = (eye - target) / np.linalg.norm(eye - target)
    x = np.cross([0.0, 0.0, 1.0], back)
    x /= np.linalg.norm(x)
    return np.concatenate([x, np.cross(back, x)])


def _vec(v) -> str:
    return " ".join(f"{float(x):.9g}" for x in v)


@dataclass
class SceneConfig:
    objects: tuple[SceneObject, ...] = OBJECTS
    markers: tuple[tuple[float, float, float], ...] = MARKERS
    #: Extra MJCF placed in the worldbody, for example an overview camera.
    extra: list[str] = field(default_factory=list)


def build_mjcf(config: SceneConfig | None = None) -> str:
    """The scene as an MJCF string."""
    config = config or SceneConfig()
    l1, l2, l3 = ARM.lengths
    objects = "\n".join(
        f'    <body name="{o.name}" pos="{_vec(o.position)}" euler="0 0 {o.yaw_deg:g}">{o.geoms}</body>'
        for o in config.objects
    )
    markers = "\n".join(
        f'    <geom name="marker{i}" type="sphere" size="{MARKER_RADIUS}" pos="{_vec(m)}" '
        f'group="{MARKER_GROUP}" rgba="1 0 1 1"/>'
        for i, m in enumerate(config.markers)
    )
    return f"""<mujoco model="yolo-arm">
  <compiler angle="degree"/>
  <!-- Fixed model size and centre (MuJoCo's own values for this scene): shadows and clipping
       depend on them, so adding a decorative geom must not change the camera image. -->
  <statistic extent="2.9501531665319294" center="0.20120590963658058 0 0.1250765832659646"/>
  <visual>
    <global offwidth="1280" offheight="960"/>
    <headlight ambient="0.35 0.35 0.35" diffuse="0.45 0.45 0.45" specular="0.1 0.1 0.1"/>
    <quality shadowsize="4096"/>
  </visual>
  <default>
    <geom contype="0" conaffinity="0"/>
  </default>
  <asset>
    <texture type="skybox" builtin="gradient" rgb1="0.86 0.89 0.93" rgb2="0.55 0.6 0.66" width="512" height="3072"/>
    <texture name="grid" type="2d" builtin="checker" rgb1="0.82 0.72 0.58" rgb2="0.78 0.68 0.54" width="512" height="512"/>
    <material name="table" texture="grid" texrepeat="6 5" reflectance="0.05"/>
    <material name="apple" rgba="0.75 0.06 0.05 1" specular="0.6" shininess="0.6"/>
    <material name="orange" rgba="1.0 0.5 0.0 1" specular="0.3" shininess="0.3"/>
    <material name="banana" rgba="0.95 0.85 0.15 1" specular="0.2"/>
    <material name="cup" rgba="0.95 0.95 0.95 1" specular="0.5" shininess="0.8"/>
    <material name="bottle" rgba="0.1 0.45 0.15 0.9" specular="0.8" shininess="0.9"/>
    <material name="ball" rgba="0.85 0.95 0.2 1" specular="0.2"/>
    <material name="arm" rgba="0.92 0.93 0.95 1" specular="0.4" shininess="0.5"/>
    <material name="joint" rgba="0.25 0.27 0.32 1" specular="0.3"/>
    <material name="tool" rgba="0.15 0.45 0.85 1" specular="0.4"/>
  </asset>
  <worldbody>
    <light pos="0.3 -0.4 1.5" dir="0.1 0.3 -1" diffuse="0.7 0.7 0.7" castshadow="true"/>
    <geom name="floor" type="plane" size="6 6 0.1" pos="0 0 -0.75" rgba="0.5 0.5 0.55 1"/>
    <geom name="table" type="box" size="0.45 0.40 0.02" pos="0.40 0 -0.02" material="table"/>
    <geom name="base" type="cylinder" size="0.06 0.075" pos="0 0 0.075" material="joint"/>
    <body name="link1" pos="0 0 0.15">
      <joint name="j1" type="hinge" axis="0 0 1"/>
      <geom type="cylinder" size="0.05 0.02" pos="0 0 0.02" material="joint"/>
      <geom type="capsule" fromto="0 0 0.025 {l1:g} 0 0.025" size="0.032" material="arm"/>
      <body name="link2" pos="{l1:g} 0 0.06">
        <joint name="j2" type="hinge" axis="0 0 1"/>
        <geom type="cylinder" size="0.04 0.02" pos="0 0 0.0" material="joint"/>
        <geom type="capsule" fromto="0 0 0.01 {l2:g} 0 0.01" size="0.027" material="arm"/>
        <body name="link3" pos="{l2:g} 0 0">
          <joint name="j3" type="hinge" axis="0 0 1"/>
          <geom type="cylinder" size="0.032 0.018" pos="0 0 0.01" material="joint"/>
          <geom type="capsule" fromto="0 0 0.01 {l3:g} 0 0.01" size="0.02" material="arm"/>
          <body name="quill" pos="{l3:g} 0 {ARM.tool_height - 0.21:.9g}">
            <joint name="j4" type="slide" axis="0 0 -1" range="0 0.2"/>
            <geom type="cylinder" fromto="0 0 0.066 0 0 0.25" size="0.009" material="joint"/>
            <geom type="box" size="0.012 0.068 0.006" pos="0 0 0.066" material="tool"/>
            <geom type="box" size="0.008 0.004 0.032" pos="0 0.062 0.032" material="tool"/>
            <geom type="box" size="0.008 0.004 0.032" pos="0 -0.062 0.032" material="tool"/>
            <site name="tcp" pos="0 0 0" size="0.006" group="4" rgba="1 0 0 1"/>
          </body>
        </body>
      </body>
    </body>
{objects}
{markers}
    <camera name="cam" pos="{_vec(TSC[:3, 3])}" xyaxes="{_vec(mujoco_xyaxes(TSC))}" fovy="{FOVY_DEG:.15g}"/>
    <body name="camera_housing" pos="{_vec(TSC[:3, 3])}" xyaxes="{_vec(mujoco_xyaxes(TSC))}">
      <geom type="box" size="0.035 0.025 0.03" pos="0 0 0.035" group="{HOUSING_GROUP}" material="joint"/>
      <geom type="cylinder" size="0.018 0.012" pos="0 0 -0.004" group="{HOUSING_GROUP}" rgba="0.1 0.1 0.12 1"/>
    </body>
    <geom name="ceiling_mount" type="cylinder" fromto="0 0 {TSC[2, 3] + 0.06:.9g} 0 0 1.6" size="0.012" group="{HOUSING_GROUP}" material="joint"/>
{chr(10).join(config.extra)}
  </worldbody>
</mujoco>
"""


def object_ids(model) -> dict[str, int]:
    """Body id of each object."""
    import mujoco

    return {o.name: mujoco.mj_name2id(model, mujoco.mjtObj.mjOBJ_BODY, o.name) for o in OBJECTS}
