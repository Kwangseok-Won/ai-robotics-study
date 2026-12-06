"""Offscreen MuJoCo rendering: colour images, segmentation masks and the projection check."""

from __future__ import annotations

import os
import sys

if sys.platform.startswith("linux") and not os.environ.get("DISPLAY"):
    # Headless Linux (cloud sessions, WSL without a display): render through EGL.
    os.environ.setdefault("MUJOCO_GL", "egl")

import mujoco
import numpy as np

from . import scene
from .geometry import IMAGE_H, IMAGE_W, project


def load(config: scene.SceneConfig | None = None) -> tuple[mujoco.MjModel, mujoco.MjData]:
    model = mujoco.MjModel.from_xml_string(scene.build_mjcf(config))
    data = mujoco.MjData(model)
    return model, data


def set_joints(model: mujoco.MjModel, data: mujoco.MjData, q: np.ndarray) -> None:
    for i, name in enumerate(("j1", "j2", "j3", "j4")):
        data.qpos[model.joint(name).qposadr[0]] = q[i]
    mujoco.mj_forward(model, data)


def _option(show_markers: bool, show_housing: bool = False) -> mujoco.MjvOption:
    opt = mujoco.MjvOption()
    opt.geomgroup[scene.MARKER_GROUP] = 1 if show_markers else 0
    opt.geomgroup[scene.HOUSING_GROUP] = 1 if show_housing else 0
    return opt


def rgb(
    model: mujoco.MjModel,
    data: mujoco.MjData,
    camera: str = "cam",
    size: tuple[int, int] = (IMAGE_W, IMAGE_H),
    show_housing: bool = False,
) -> np.ndarray:
    """Colour image, row 0 at the top."""
    with mujoco.Renderer(model, size[1], size[0]) as r:
        r.update_scene(data, camera=camera, scene_option=_option(False, show_housing))
        return r.render().copy()


def segmentation(model: mujoco.MjModel, data: mujoco.MjData, show_markers: bool = False) -> np.ndarray:
    """Geom id of every pixel of the fixed camera's image, -1 where no geom is drawn."""
    with mujoco.Renderer(model, IMAGE_H, IMAGE_W) as r:
        r.enable_segmentation_rendering()
        r.update_scene(data, camera="cam", scene_option=_option(show_markers))
        seg = r.render().copy()
    ids = np.where(seg[..., 1] == int(mujoco.mjtObj.mjOBJ_GEOM), seg[..., 0], -1)
    if np.any(ids >= model.ngeom):
        raise RuntimeError("segmentation image holds ids that are not geoms")
    return ids


def mask_box(mask: np.ndarray) -> list[float] | None:
    """Tight box (x1, y1, x2, y2) around a mask, in the pixel coordinates of the lesson.

    The pixel in column i covers u from i to i + 1, so the box runs from the left edge
    of the leftmost pixel to the right edge of the rightmost one.
    """
    rows = np.flatnonzero(mask.any(axis=1))
    cols = np.flatnonzero(mask.any(axis=0))
    if rows.size == 0:
        return None
    return [float(cols[0]), float(rows[0]), float(cols[-1] + 1), float(rows[-1] + 1)]


def mask_centroid(mask: np.ndarray) -> np.ndarray:
    """Mean (u, v) of the pixel centres (i + 0.5, j + 0.5) in a mask."""
    rows, cols = np.nonzero(mask)
    return np.array([cols.mean() + 0.5, rows.mean() + 0.5])


def object_masks(model: mujoco.MjModel, ids: np.ndarray) -> dict[str, np.ndarray]:
    """Pixels of each scene object (all geoms of its body)."""
    body_of_pixel = np.where(ids >= 0, model.geom_bodyid[np.clip(ids, 0, None)], -1)
    out = {}
    for o in scene.OBJECTS:
        body = model.body(o.name).id
        out[o.name] = body_of_pixel == body
    return out


def projection_check(model: mujoco.MjModel, data: mujoco.MjData) -> list[dict]:
    """Compare the rendered marker centres with K and T_sc (Eq. 3.65 and the pinhole model)."""
    ids = segmentation(model, data, show_markers=True)
    rows = []
    for i, m in enumerate(scene.MARKERS):
        geom = model.geom(f"marker{i}").id
        mask = ids == geom
        predicted, depth = project(scene.K, scene.TSC, np.array(m))
        measured = mask_centroid(mask)
        rows.append(
            {
                "point": [float(x) for x in m],
                "pixels": int(mask.sum()),
                "predicted": [float(x) for x in predicted],
                "measured": [float(x) for x in measured],
                "error": float(np.linalg.norm(measured - predicted)),
                "depth": depth,
            }
        )
    return rows
