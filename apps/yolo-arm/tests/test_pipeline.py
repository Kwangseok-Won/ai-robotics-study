"""Check failure paths without downloading weights or starting a renderer."""

import numpy as np
import pytest

from yolo_arm import pipeline, render, scene
from yolo_arm.detect import ensure_weights


def test_unknown_weights(tmp_path, capsys):
    weights = tmp_path / "unknown.pt"
    with pytest.raises(ValueError, match="unknown.pt.*yolo26s.pt"):
        ensure_weights(weights)
    with pytest.raises(SystemExit) as exc:
        pipeline.main(["--weights", str(weights), "--out", str(tmp_path)])
    assert exc.value.code == 2
    assert "--weights: unsupported weights file" in capsys.readouterr().err


def test_empty_segmentation(tmp_path, monkeypatch):
    monkeypatch.setattr(render, "load", lambda config: (None, None))
    monkeypatch.setattr(render, "set_joints", lambda *args: None)
    monkeypatch.setattr(render, "projection_check", lambda *args: [{"error": 0}])
    monkeypatch.setattr(render, "rgb", lambda *args: np.zeros((2, 2, 3), dtype=np.uint8))
    monkeypatch.setattr(render, "segmentation", lambda *args: None)
    masks = {o.name: np.zeros((2, 2), dtype=bool) for o in scene.OBJECTS}
    monkeypatch.setattr(render, "object_masks", lambda *args: masks)
    with pytest.raises(RuntimeError, match="Segmentation found no object pixels"):
        pipeline.main(["--reuse-detections", "--out", str(tmp_path)])
