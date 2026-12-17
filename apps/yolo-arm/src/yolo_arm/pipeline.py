"""Render the scene, check the camera model, detect objects, find them on the table and reach them.

Run from apps/yolo-arm:
  uv run --group detect yolo-arm                 # the whole example, YOLO included
  uv run yolo-arm --reuse-detections             # reuse the saved detections, no PyTorch needed
  uv run --group detect yolo-arm --publish       # also copy the web assets to packages/widgets
"""

from __future__ import annotations

import argparse
import json
import platform
import shutil
from pathlib import Path

import numpy as np
from PIL import Image

from . import render, scene
from .detect import detect, ensure_weights, weights_info
from .geometry import intersect_plane_z, pixel_ray, project

APP = Path(__file__).resolve().parents[2]
REPO = APP.parents[1]
WIDGET_ASSETS = REPO / "packages" / "widgets" / "src" / "yolo-arm"

#: A second camera that shows the table, the arm and the fixed camera from the front right.
OVERVIEW_EYE = (1.30, -0.90, 0.90)
OVERVIEW_TARGET = (0.30, 0.0, 0.20)
OVERVIEW_CAMERA = (
    f'<camera name="overview" pos="{" ".join(map(str, OVERVIEW_EYE))}" '
    f'xyaxes="{" ".join(f"{v:.6f}" for v in scene.look_at(OVERVIEW_EYE, OVERVIEW_TARGET))}" fovy="42"/>'
)

#: Height of the point to reach for each COCO class in the scene: the robot knows its objects.
HEIGHT_BY_CLASS = {o.coco: o.grasp_height for o in scene.OBJECTS}


def iou(a: list[float], b: list[float]) -> float:
    """Intersection over union of two boxes (x1, y1, x2, y2)."""
    w = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    h = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = w * h
    union = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
    return inter / union if union > 0 else 0.0


def box_center(box: list[float]) -> np.ndarray:
    return np.array([(box[0] + box[2]) / 2, (box[1] + box[3]) / 2])


def localize(box: list[float], height: float) -> dict:
    """Back-project the box centre and intersect the ray with the plane z_s = height."""
    uv = box_center(box)
    ray = pixel_ray(scene.K, scene.TSC, uv)
    hit = intersect_plane_z(ray, height)
    out = {
        "pixel": [float(x) for x in uv],
        "rayCamera": [float(x) for x in ray.direction_c],
        "raySpace": [float(x) for x in ray.direction],
    }
    if hit is not None:
        point, t = hit
        out.update({"t": t, "point": [float(x) for x in point]})
    return out


def solve(point: np.ndarray) -> dict:
    """Both IK solutions with the tool yaw pointing away from the base."""
    phi = float(np.arctan2(point[1], point[0]))
    sols = scene.ARM.ik(point, phi)
    out = []
    for s in sols:
        t = scene.ARM.fk(s.theta)
        out.append(
            {
                "elbow": "righty" if s.elbow > 0 else "lefty",
                "theta": [float(x) for x in s.theta],
                "fkError": float(np.linalg.norm(t[:3, 3] - point)),
            }
        )
    return {"phi": phi, "solutions": out}


def save_webp(img: np.ndarray, path: Path, quality: int = 90) -> None:
    Image.fromarray(img).save(path, "WEBP", quality=quality, method=6)


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", type=Path, default=APP / "out", help="output folder (default: out)")
    parser.add_argument("--weights", type=Path, default=APP / "weights" / "yolo26s.pt")
    parser.add_argument("--conf", type=float, default=0.05, help="lowest confidence to keep (default: 0.05)")
    parser.add_argument("--reuse-detections", action="store_true", help="read the detections from the last run")
    parser.add_argument("--publish", action="store_true", help=f"copy the web assets to {WIDGET_ASSETS}")
    args = parser.parse_args(argv)
    if not args.reuse_detections:
        try:
            weights_info(args.weights)
        except ValueError as exc:
            parser.error(f"--weights: {exc}")
    out: Path = args.out
    out.mkdir(parents=True, exist_ok=True)

    model, data = render.load(scene.SceneConfig(extra=[OVERVIEW_CAMERA]))
    render.set_joints(model, data, scene.PARKED)

    # 1. The camera model: rendered marker centres against K and T_sc.
    check = render.projection_check(model, data)
    worst = max(r["error"] for r in check)
    print(f"Projection check: {len(check)} markers, largest error {worst:.3f} pixel")
    if worst > 0.25:
        raise RuntimeError("the rendered image does not match K and T_sc")

    # 2. The camera image with the arm parked, saved as the learner sees it.
    image = render.rgb(model, data)
    Image.fromarray(image).save(out / "scene.png")
    save_webp(image, out / "scene.webp")
    shown = Image.open(out / "scene.webp").convert("RGB")

    # 3. Ground truth: each object's pixels from a segmentation image.
    masks = render.object_masks(model, render.segmentation(model, data))
    objects = []
    for o in scene.OBJECTS:
        uv, depth = project(scene.K, scene.TSC, o.grasp_point)
        objects.append(
            {
                "name": o.name,
                "coco": o.coco,
                "graspPoint": [float(x) for x in o.grasp_point],
                "graspPixel": [float(x) for x in uv],
                "box": render.mask_box(masks[o.name]),
                "pixels": int(masks[o.name].sum()),
                "reach": float(np.hypot(o.grasp_point[0], o.grasp_point[1])),
            }
        )

    visible = [o for o in objects if o["box"] is not None]
    if not visible:
        raise RuntimeError("Segmentation found no object pixels. Check the camera view and object masks.")

    # 4. Detection.
    saved = out / "yolo-arm.json"
    if args.reuse_detections:
        # The last run, or the published result in a fresh clone.
        source = saved if saved.exists() else WIDGET_ASSETS / "scene.json"
        detector = json.loads(source.read_text(encoding="utf-8"))["detector"]
    else:
        detector = detect(shown, ensure_weights(args.weights), args.conf)
    print(f"{detector['model']}: {len(detector['boxes'])} boxes with confidence >= {detector['conf']}")

    # 5. Match each box to an object, find its point on the table and solve IK.
    detections = []
    for b in detector["boxes"]:
        scores = [(iou(b["box"], o["box"]), o) for o in visible]
        best_iou, best = max(scores, key=lambda s: s[0])
        match = best["name"] if best_iou >= 0.5 and best["coco"] == b["name"] else None
        height = HEIGHT_BY_CLASS.get(b["name"])
        det = {**b, "match": match, "iou": best_iou if match else None, "height": height}
        if height is not None:
            det.update(localize(b["box"], height))
            if "point" in det:
                point = np.array(det["point"])
                if match:
                    truth = np.array(best["graspPoint"])
                    det["error"] = float(np.linalg.norm(point - truth))
                det.update(solve(point))
        detections.append(det)
        place = f"({', '.join(f'{x:.4f}' for x in det['point'])})" if "point" in det else "-"
        print(f"  {b['name']:<12} {b['conf']:.3f}  match={match}  point={place}")

    # 6. The arm reaching each object it found and can reach (righty solution).
    reaches = []
    for det in detections:
        sols = det.get("solutions") or []
        if not det["match"] or not sols:
            continue
        q = np.array(sols[0]["theta"])
        render.set_joints(model, data, q)
        tcp = data.site("tcp").xpos.copy()
        # MuJoCo's forward kinematics must agree with the product of exponentials.
        if np.linalg.norm(tcp - np.array(det["point"])) > 1e-9:
            raise RuntimeError(f"MuJoCo puts the tool at {tcp}, not at {det['point']}")
        save_webp(
            render.rgb(model, data, camera="overview", size=(960, 720), show_housing=True),
            out / f"overview-{det['match']}.webp",
            quality=85,
        )
        reaches.append(det["match"])
    render.set_joints(model, data, scene.PARKED)
    save_webp(
        render.rgb(model, data, camera="overview", size=(960, 720), show_housing=True),
        out / "overview.webp",
        quality=85,
    )

    import mujoco
    import PIL

    result = {
        "image": {"width": int(image.shape[1]), "height": int(image.shape[0]), "file": "scene.webp"},
        "camera": {
            "f": float(scene.K[0, 0]),
            "cx": float(scene.K[0, 2]),
            "cy": float(scene.K[1, 2]),
            "position": [float(x) for x in scene.CAMERA_POSITION],
            "panDeg": scene.CAMERA_PAN_DEG,
            "tiltDeg": scene.CAMERA_TILT_DEG,
            "fovyDeg": scene.FOVY_DEG,
            "Tsc": scene.TSC.tolist(),
        },
        "arm": {
            "lengths": list(scene.ARM.lengths),
            "toolHeight": scene.ARM.tool_height,
            "parked": [float(x) for x in scene.PARKED],
        },
        "objects": objects,
        "projectionCheck": check,
        "detector": detector,
        "detections": detections,
        "reaches": reaches,
        "versions": {
            "python": platform.python_version(),
            "mujoco": mujoco.__version__,
            "numpy": np.__version__,
            "pillow": PIL.__version__,
        },
    }
    saved.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {saved}")

    if args.publish:
        WIDGET_ASSETS.mkdir(parents=True, exist_ok=True)
        files = ["scene.webp", "overview.webp", *(f"overview-{name}.webp" for name in reaches)]
        for name in files:
            shutil.copy(out / name, WIDGET_ASSETS / name)
        shutil.copy(saved, WIDGET_ASSETS / "scene.json")
        print(f"Copied scene.json and {len(files)} images to {WIDGET_ASSETS}")
