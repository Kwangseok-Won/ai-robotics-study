"""Checks of the camera model, the back-projection and the inverse kinematics."""

import numpy as np
import pytest

from yolo_arm import render, scene
from yolo_arm.geometry import (
    intersect_plane_z,
    mujoco_xyaxes,
    pixel_ray,
    planar_2r_ik,
    project,
    rot_x,
)


def test_camera_axes_and_intrinsics():
    # The robot vision lesson's camera: f = 500 pixels and principal point (320, 240).
    assert scene.K.tolist() == [[500, 0, 320], [0, 500, 240], [0, 0, 1]]
    assert np.isclose(240 / np.tan(np.radians(scene.FOVY_DEG) / 2), 500)
    r = scene.TSC[:3, :3]
    assert np.allclose(r.T @ r, np.eye(3)) and np.isclose(np.linalg.det(r), 1)
    # The optical axis z_c points 50 degrees below the horizontal, along +x_s.
    assert np.allclose(r[:, 2], [np.cos(np.radians(50)), 0, -np.sin(np.radians(50))])
    # Image x is -y_s; MuJoCo's camera frame is {c} turned 180 degrees about x_c.
    assert np.allclose(r[:, 0], [0, -1, 0])
    xy = mujoco_xyaxes(scene.TSC)
    assert np.allclose(np.column_stack([xy[:3], xy[3:]]), (r @ rot_x(np.pi))[:, :2])


def test_mujoco_camera_frame_matches_tsc():
    model, data = render.load()
    render.set_joints(model, data, scene.PARKED)
    cam = data.cam("cam")
    assert np.allclose(cam.xpos, scene.TSC[:3, 3])
    assert np.allclose(cam.xmat.reshape(3, 3), scene.TSC[:3, :3] @ rot_x(np.pi))
    assert np.isclose(model.cam("cam").fovy[0], scene.FOVY_DEG)


@pytest.mark.parametrize("point", [(0.32, 0.17, 0.04), (0.5, -0.19, 0.045), (0.8, 0.3, 0.0)])
def test_back_projection_inverts_projection(point):
    uv, depth = project(scene.K, scene.TSC, np.array(point))
    hit = intersect_plane_z(pixel_ray(scene.K, scene.TSC, uv), point[2])
    assert hit is not None
    found, t = hit
    assert np.allclose(found, point, atol=1e-12)
    # The ray parameter is the depth z_c because K^{-1}(u, v, 1) has z_c = 1.
    assert np.isclose(t, depth)


def test_ray_parallel_or_behind_the_camera():
    # Pixel row 240 - f tan(50 deg) looks along the horizon; rows above it look up.
    horizon_v = 240 - 500 * np.tan(np.radians(50))
    assert intersect_plane_z(pixel_ray(scene.K, scene.TSC, (320, horizon_v - 5)), 0.0) is None


def test_2r_ik_matches_modern_robotics_figure_6_1():
    l1, l2 = 0.30, 0.24
    rng = np.random.default_rng(7)
    for _ in range(200):
        r = rng.uniform(abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3)
        a = rng.uniform(-np.pi, np.pi)
        x, y = r * np.cos(a), r * np.sin(a)
        (t1r, t2r), (t1l, t2l) = planar_2r_ik(l1, l2, x, y)
        beta = np.arccos((l1**2 + l2**2 - x**2 - y**2) / (2 * l1 * l2))
        alpha = np.arccos((x**2 + y**2 + l1**2 - l2**2) / (2 * l1 * np.hypot(x, y)))
        gamma = np.arctan2(y, x)
        wrap = lambda v: (v + np.pi) % (2 * np.pi) - np.pi
        assert np.isclose(wrap(t1r - (gamma - alpha)), 0) and np.isclose(t2r, np.pi - beta)
        assert np.isclose(wrap(t1l - (gamma + alpha)), 0) and np.isclose(t2l, beta - np.pi)
    assert planar_2r_ik(l1, l2, 0.6, 0.0) == []
    assert planar_2r_ik(l1, l2, 0.03, 0.0) == []


def test_ik_then_fk_reaches_the_target_in_mujoco():
    model, data = render.load()
    for target in ([0.32, 0.17, 0.04], [0.28, -0.16, 0.02], [0.2, 0.0, 0.1]):
        target = np.array(target)
        sols = scene.ARM.ik(target, np.arctan2(target[1], target[0]))
        assert [s.elbow for s in sols] == [1, -1]
        for s in sols:
            t = scene.ARM.fk(s.theta)
            assert np.allclose(t[:3, 3], target)
            # Tool yaw phi = theta1 + theta2 + theta3.
            assert np.isclose(np.arctan2(t[1, 0], t[0, 0]), np.arctan2(target[1], target[0]))
            render.set_joints(model, data, s.theta)
            assert np.allclose(data.site("tcp").xpos, target, atol=1e-12)
