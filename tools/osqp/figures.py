# /// script
# requires-python = ">=3.12,<3.15"
# dependencies = ["pymupdf==1.26.6"]
# ///
r"""Recompute the widget's estimates from https://arxiv.org/pdf/1711.08013v4.

From the repository root, compare the generated TypeScript with the widget:
    uv run tools/osqp/figures.py osqp.pdf | pnpm exec prettier --parser typescript \
        | diff - packages/widgets/src/osqp-benchmarks-data.ts
"""

import argparse
import json
import math
import statistics
import sys
from collections import defaultdict
from pathlib import Path

import pymupdf

# Panel order in the paper. The widget opens on the final panel (Control).
CLASSES = (
    "무작위 QP",
    "등식 제약 QP",
    "포트폴리오",
    "Lasso",
    "SVM",
    "Huber",
    "제어 (Control)",
)
SUITES = ("벤치마크", "SuiteSparse", "Maros 및 Mészáros")
FACTORS = (1, 2, 5, 10, 100, 1000, 10000)


def grids(paths, decades):
    # A log grid has nine vertical lines per decade plus the right boundary.
    return [p["rect"] for p in paths if len(p["items"]) == 9 * decades + 1]


def median_ms(values):
    return float(f"{statistics.median(values):.3g}") if values else None


def timings(page: pymupdf.Page):
    paths = page.get_drawings()
    panels = {}
    for name, box in zip(CLASSES, grids(paths, 6), strict=True):
        bins = defaultdict(lambda: ([], []))
        for path in paths:
            # Blue circles (four Bezier arcs) and red squares (one rectangle).
            items = path["items"]
            if len(items) == 4 and items[0][0] == "c":
                solver = 0
            elif items[0][0] == "re" and path["color"][0] > 0.8:
                solver = 1
            else:
                continue
            r = path["rect"]
            x, y = (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2
            if (x, y) not in box:  # Excludes other panels and the legend.
                continue
            decade = math.floor(2 + 6 * (x - box.x0) / box.width)
            # PDF y increases downwards. The time axis spans 0.1 to 10^6 ms.
            bins[decade][solver].append(10 ** (-1 + 7 * (box.y1 - y) / box.height))
        panels[name] = [
            [k, median_ms(o), len(o), median_ms(g), len(g)]
            for k, (o, g) in sorted(bins.items())
        ]
    # Figures 1 and 2 both omit some problems. Never impute missing times.
    counts = [sum(row[i] for rows in panels.values() for row in rows) for i in (2, 4)]
    if counts != [1351, 1331]:
        raise ValueError(f"Unexpected marker counts on page {page.number + 1}: {counts}")
    return panels


def percentage(box, segments, factor):
    x = box.x0 + math.log10(factor) * box.width / 4
    for _, a, b in segments:
        if a.x <= x <= b.x:
            weight = (x - a.x) / (b.x - a.x)
            y = a.y + weight * (b.y - a.y)
            return round(100 * (box.y1 - y) / box.height, 1)
    raise ValueError(f"Profile does not cover {factor}x")


def profile(page: pymupdf.Page, name: str, count: int):
    paths = page.get_drawings()
    # Each solver curve has 1,000 vertices, in legend order, low then high.
    curves = [p["items"] for p in paths if len(p["items"]) == 999]
    if len(curves) != 2 * count:
        raise ValueError(f"Unexpected curve count for {name}")
    result: dict[str, object] = {"name": name}
    for key, box in zip(("low", "high"), grids(paths, 4), strict=True):
        panel, curves = curves[:count], curves[count:]
        result[key] = [
            [factor, *(percentage(box, line, factor) for line in panel)]
            for factor in FACTORS
        ]
    return result


def emit(name, data):
    print(f"export const {name} = {json.dumps(data, ensure_ascii=False)} as const")


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("pdf", type=Path)
    args = parser.parse_args()
    with pymupdf.open(args.pdf) as doc:
        if "arXiv:1711.08013v4" not in doc[0].get_text():
            parser.error("Expected the PDF of arXiv:1711.08013v4")
        low, high = timings(doc[28]), timings(doc[29])
        times = [{"name": k, "low": low[k], "high": high[k]} for k in CLASSES]
        profiles = [
            profile(doc[30 + i], suite, 5 if i == 0 else 3)
            for i, suite in enumerate(SUITES)
        ]

    sys.stdout.reconfigure(encoding="utf-8")
    print("""// B. Stellato et al., arXiv:1711.08013v4, pp. 29–33.
// Estimates from PDF vector coordinates, not raw samples or browser timings.
// Figs. 1–2: map marker centers via the grid to log10 N in [2, 8] and
// log10(seconds) in [-4, 3]. For each decade [10^k, 10^(k+1)), separately
// summarize the visible circles and squares. No imputation for missing points.
// Each row is [k, OSQP median ms, count, GUROBI median ms, count].""")
    emit("timings", [times[-1], *times[:-1]])
    print("""
// Figs. 3–5: read each profile at the listed multiples by linear interpolation
// between adjacent vertices in log10(tau) in [0, 4]. Percentages to 0.1 pp.
// Each row is [tau, OSQP, GUROBI, MOSEK, (ECOS, qpOASES for Fig. 3 only)].""")
    emit("profiles", profiles)


if __name__ == "__main__":
    main()
