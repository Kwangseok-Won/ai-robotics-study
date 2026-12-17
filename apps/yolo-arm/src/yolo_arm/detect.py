"""Object detection with an Ultralytics YOLO model pretrained on COCO.

Ultralytics (https://github.com/ultralytics/ultralytics) and its model weights are
licensed under AGPL-3.0. The weights are downloaded at run time and never committed.
"""

from __future__ import annotations

import hashlib
import os
import urllib.request
from pathlib import Path

#: Weights this example was run with: Ultralytics' release asset and its SHA-256.
WEIGHTS = {
    "yolo26s.pt": {
        "url": "https://github.com/ultralytics/assets/releases/download/v8.4.0/yolo26s.pt",
        "sha256": "646f8bc3fe0a656803d95c294f7852321748cb29d13466a1af8862e2db384a1b",
    },
}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def weights_info(path: Path) -> dict[str, str]:
    """Accept a custom directory only for a model with a known checksum."""
    info = WEIGHTS.get(path.name)
    if info is None:
        raise ValueError(f"unsupported weights file {path.name!r}. Expected one of {', '.join(WEIGHTS)}.")
    return info


def ensure_weights(path: Path) -> Path:
    """Download the weights once and check their SHA-256."""
    info = weights_info(path)
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(".part")
        print(f"Downloading {info['url']}")
        urllib.request.urlretrieve(info["url"], tmp)
        tmp.replace(path)
    digest = sha256(path)
    if digest != info["sha256"]:
        raise RuntimeError(
            f"{path} has SHA-256 {digest}, expected {info['sha256']}. "
            "Delete the file to download it again, or update WEIGHTS if Ultralytics replaced it."
        )
    return path


def detect(image, weights: Path, conf: float, imgsz: int = 640, iou: float = 0.5) -> dict:
    """Run the detector on a PIL image and return its boxes in pixels of that image.

    Prediction keeps Ultralytics' default head: YOLO26's one-to-many head followed by
    non-maximum suppression (NMS) with the IoU threshold iou. Passing nms=False would
    select the NMS-free one-to-one head instead.
    """
    info = weights_info(weights)
    # Offline mode: no usage analytics and no automatic package installs. The weights
    # are already on disk, so nothing else needs the network.
    os.environ["YOLO_OFFLINE"] = "1"
    import torch
    import ultralytics
    from ultralytics import YOLO

    model = YOLO(str(weights))
    result = model.predict(image, conf=conf, iou=iou, imgsz=imgsz, verbose=False)[0]
    boxes = []
    for xyxy, score, cls in zip(
        result.boxes.xyxy.tolist(), result.boxes.conf.tolist(), result.boxes.cls.tolist()
    ):
        boxes.append(
            {
                "cls": int(cls),
                "name": result.names[int(cls)],
                "conf": round(float(score), 4),
                "box": [round(float(v), 2) for v in xyxy],
            }
        )
    boxes.sort(key=lambda b: -b["conf"])
    return {
        "model": weights.name,
        "weightsUrl": info["url"],
        "weightsSha256": info["sha256"],
        "ultralytics": ultralytics.__version__,
        "torch": torch.__version__,
        "conf": conf,
        "iou": iou,
        "head": "one-to-many with NMS",
        "imgsz": imgsz,
        "classes": len(result.names),
        "boxes": boxes,
    }
