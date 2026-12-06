"""Camera and arm geometry for the YOLO arm example.

Frames follow Modern Robotics notation and the robot vision lesson. {s} is the
table frame at the arm base with z_s up. {c} is the camera frame: x_c to the right
of the image, y_c down the image and z_c along the optical axis. T_sc is the camera
frame seen from {s}. Pixel coordinates (u, v) start at the top-left corner of the
image, u to the right and v down; the pixel in column i covers u from i to i + 1.

The arm is the 3R planar open chain of Modern Robotics Figure 4.1 laid flat on the
table (all three joint axes along z_s), with a prismatic joint at the end that moves
the tool down along -z_s. Joint 4 adds the RRRP layout of a SCARA robot.
"""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np

# The lesson camera: f = 500 pixels, principal point (320, 240), image 640 x 480.
IMAGE_W = 640
IMAGE_H = 480


def intrinsic_matrix(f: float, cx: float, cy: float) -> np.ndarray:
    """K = [[f, 0, cx], [0, f, cy], [0, 0, 1]] with square pixels and no skew."""
    return np.array([[f, 0.0, cx], [0.0, f, cy], [0.0, 0.0, 1.0]])


def rot_x(angle: float) -> np.ndarray:
    c, s = np.cos(angle), np.sin(angle)
    return np.array([[1.0, 0.0, 0.0], [0.0, c, -s], [0.0, s, c]])


def rot_z(angle: float) -> np.ndarray:
    c, s = np.cos(angle), np.sin(angle)
    return np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]])


def rp_to_trans(r: np.ndarray, p: np.ndarray) -> np.ndarray:
    t = np.eye(4)
    t[:3, :3] = r
    t[:3, 3] = p
    return t


def trans_inv(t: np.ndarray) -> np.ndarray:
    """Eq. (3.64): T^{-1} = [[R^T, -R^T p], [0, 1]]."""
    r, p = t[:3, :3], t[:3, 3]
    return rp_to_trans(r.T, -r.T @ p)


def floor_camera_pose(p: np.ndarray, pan_deg: float, tilt_deg: float) -> np.ndarray:
    """T_sc of a camera in a frame with z_s up, as in the robot vision lesson.

    With pan = tilt = 0 the camera looks along x_s, the image x axis points along
    -y_s and the image y axis along -z_s. Positive tilt looks down:
    R_sc = Rot(z, pan) R_0 Rot(x, -tilt).
    """
    r0 = np.array([[0.0, 0.0, 1.0], [-1.0, 0.0, 0.0], [0.0, -1.0, 0.0]])
    r = rot_z(np.radians(pan_deg)) @ r0 @ rot_x(np.radians(-tilt_deg))
    return rp_to_trans(r, np.asarray(p, dtype=float))


def mujoco_xyaxes(tsc: np.ndarray) -> np.ndarray:
    """MJCF camera xyaxes for the camera frame {c}.

    A MuJoCo camera looks along its -z axis with its y axis up in the image, so its
    frame is {c} turned 180 degrees about x_c: x = x_c and y = -y_c.
    """
    r = tsc[:3, :3]
    return np.concatenate([r[:, 0], -r[:, 1]])


def project(k: np.ndarray, tsc: np.ndarray, xs: np.ndarray) -> tuple[np.ndarray, float]:
    """Pixel (u, v) of a point given in {s}, and its depth z_c (Eq. 3.65, then K)."""
    xc = trans_inv(tsc) @ np.append(np.asarray(xs, dtype=float), 1.0)
    h = k @ (xc[:3] / xc[2])
    return h[:2], float(xc[2])


@dataclass(frozen=True)
class Ray:
    """Points origin + t * direction (t >= 0) in {s}."""

    origin: np.ndarray
    direction: np.ndarray
    #: K^{-1} (u, v, 1): the ray in {c}, scaled so that its z_c is 1.
    direction_c: np.ndarray


def pixel_ray(k: np.ndarray, tsc: np.ndarray, uv: np.ndarray) -> Ray:
    """Back-project pixel (u, v): x_c = z_c K^{-1} (u, v, 1) for every depth z_c > 0."""
    dc = np.linalg.solve(k, np.array([uv[0], uv[1], 1.0]))
    return Ray(origin=tsc[:3, 3].copy(), direction=tsc[:3, :3] @ dc, direction_c=dc)


def intersect_plane_z(ray: Ray, height: float) -> tuple[np.ndarray, float] | None:
    """Point where the ray meets the plane z_s = height, and its parameter t (= z_c).

    Returns None when the ray is parallel to the plane or meets it behind the camera.
    """
    dz = ray.direction[2]
    if abs(dz) < 1e-12:
        return None
    t = (height - ray.origin[2]) / dz
    if t <= 0:
        return None
    return ray.origin + t * ray.direction, float(t)


@dataclass(frozen=True)
class IkSolution:
    #: Joint angles theta1, theta2, theta3 in radians and the joint 4 extension in metres.
    theta: np.ndarray
    #: +1 when theta2 >= 0 (elbow bent to the left, counterclockwise), -1 otherwise.
    elbow: int


def planar_2r_ik(l1: float, l2: float, x: float, y: float) -> list[tuple[float, float]]:
    """Both solutions of the 2R planar arm (Modern Robotics Chapter 6 introduction).

    The law of cosines gives the elbow angle; atan2 gives the shoulder angle. Returns
    [] when (x, y) is outside the annulus |l1 - l2| <= r <= l1 + l2. The first
    solution has theta2 >= 0.
    """
    r2 = x * x + y * y
    c2 = (r2 - l1 * l1 - l2 * l2) / (2.0 * l1 * l2)
    if c2 > 1.0 + 1e-12 or c2 < -1.0 - 1e-12:
        return []
    c2 = min(1.0, max(-1.0, c2))
    out = []
    for sign in (1.0, -1.0):
        theta2 = sign * np.arccos(c2)
        theta1 = np.arctan2(y, x) - np.arctan2(l2 * np.sin(theta2), l1 + l2 * np.cos(theta2))
        out.append((float(wrap_to_pi(theta1)), float(theta2)))
    return out


def wrap_to_pi(angle: float) -> float:
    """Wrap to (-pi, pi]."""
    a = (angle + np.pi) % (2.0 * np.pi) - np.pi
    return float(np.pi if a == -np.pi else a)


@dataclass(frozen=True)
class Arm:
    #: Link lengths L1, L2, L3 in metres (lesson 1's 1.0, 0.8, 0.4 scaled by 0.3).
    lengths: tuple[float, float, float]
    #: Height of the tool center point above the table when joint 4 is 0.
    tool_height: float

    def home(self) -> np.ndarray:
        """M: the end-effector frame {b} at the zero position."""
        l1, l2, l3 = self.lengths
        return rp_to_trans(np.eye(3), np.array([l1 + l2 + l3, 0.0, self.tool_height]))

    def screw_axes(self) -> np.ndarray:
        """Space-frame screw axes as columns (Eqs. 4.9 to 4.11, plus joint 4 along -z_s)."""
        l1, l2, _ = self.lengths
        return np.array(
            [
                [0, 0, 1, 0, 0, 0],
                [0, 0, 1, 0, -l1, 0],
                [0, 0, 1, 0, -(l1 + l2), 0],
                [0, 0, 0, 0, 0, -1],
            ],
            dtype=float,
        ).T

    def fk(self, theta: np.ndarray) -> np.ndarray:
        """Product of exponentials T = e^[S1]th1 ... e^[S4]th4 M (Eq. 4.14)."""
        t = np.eye(4)
        for s, th in zip(self.screw_axes().T, theta):
            t = t @ matrix_exp6(s, th)
        return t @ self.home()

    def ik(self, target: np.ndarray, phi: float) -> list[IkSolution]:
        """Joint values that put the tool center point at target with yaw phi.

        Joint 3's axis sits L3 behind the tool along the yaw direction, so the 2R
        solution for that point plus theta3 = phi - theta1 - theta2 fixes the yaw.
        Joint 4 lowers the tool from tool_height to target z.
        """
        l1, l2, l3 = self.lengths
        wx = target[0] - l3 * np.cos(phi)
        wy = target[1] - l3 * np.sin(phi)
        d4 = self.tool_height - target[2]
        out = []
        for theta1, theta2 in planar_2r_ik(l1, l2, wx, wy):
            theta3 = wrap_to_pi(phi - theta1 - theta2)
            out.append(
                IkSolution(theta=np.array([theta1, theta2, theta3, d4]), elbow=1 if theta2 >= 0 else -1)
            )
        return out


def vec_to_so3(w: np.ndarray) -> np.ndarray:
    return np.array([[0.0, -w[2], w[1]], [w[2], 0.0, -w[0]], [-w[1], w[0], 0.0]])


def matrix_exp6(s: np.ndarray, theta: float) -> np.ndarray:
    """e^{[S] theta} for a screw axis S = (omega, v) (Eqs. 3.88 and Prop. 3.25)."""
    w, v = s[:3], s[3:]
    t = np.eye(4)
    if np.linalg.norm(w) < 1e-12:
        t[:3, 3] = v * theta
        return t
    wm = vec_to_so3(w)
    r = np.eye(3) + np.sin(theta) * wm + (1 - np.cos(theta)) * wm @ wm
    g = np.eye(3) * theta + (1 - np.cos(theta)) * wm + (theta - np.sin(theta)) * wm @ wm
    t[:3, :3] = r
    t[:3, 3] = g @ v
    return t
