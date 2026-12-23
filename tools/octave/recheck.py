"""Run the Octave and Scilab work of this repository again and compare it with what is committed.

fixtures  runs packages/kinematics/fixtures/make_*fixtures.m and compares every JSON file that a
          script writes with the committed one. The committed files are put back afterwards.
examples  runs content/lessons/code/*.m and *.sce and compares what they print with the output
          that the lessons quote.

The learner's PC does not have Octave and Scilab on PATH: README.md section 3 passes their paths.

Usage: python tools/octave/recheck.py fixtures|examples [name ...] [--octave PATH] [--scilab PATH]
                                      [--jobs N] [--tolerance X] [--keep DIR]
The exit code is 1 when a script fails or a result differs by more than the tolerance.
"""

import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FIXTURES = ROOT / "packages/kinematics/fixtures"
LESSONS = ROOT / "content/lessons"
LISTING = re.compile(r'^```\w+ title="content/lessons/code/([^"]+)\.(m|sce)"')
OUTPUT = re.compile(r'^```text output="(both|octave|scilab)"')
NUMBER = re.compile(r"[-+]?\d+(?:\.\d*)?(?:[eE][-+]?\d+)?")
# A lesson may leave out lines in the middle of a long output and says how many.
SKIPPED = re.compile(r"^\(가운데 (\d+)줄 생략\)$")
# Values that a solver finds only roughly, with the tolerance of the tests: next to the threshold
# of friction.json the weights grow without bound, so glpk places it to about six digits.
LOOSE = {"requiredMuLp": 1e-5}
# Lessons that quote a second run after the first one, with this line of the example changed.
SECOND_RUN = {
    "autoware.m": ("wheels_react_late = true;", "wheels_react_late = false;"),
    "autoware.sce": ("wheels_react_late = %t;", "wheels_react_late = %f;"),
    "opennav.m": ("include_cart = false;", "include_cart = true;"),
    "opennav.sce": ("include_cart = %f;", "include_cart = %t;"),
}


def run(command):
    """Run a script from the root of the repository: exit code, printed text and seconds."""
    start = time.monotonic()
    try:
        done = subprocess.run(
            [str(part) for part in command],
            cwd=ROOT,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            timeout=900,
        )
        code, text = done.returncode, done.stdout.decode("utf-8", "replace")
    except subprocess.TimeoutExpired as late:
        code, text = -1, (late.stdout or b"").decode("utf-8", "replace") + "\nstopped after 900 s"
    return code, text.replace("\r\n", "\n"), time.monotonic() - start


def octave(options, script):
    return run([options.octave, "--no-gui", "--quiet", script])


def scilab(options, script):
    """With -quit alone, Scilab sometimes keeps waiting after a short script: exit() always ends it."""
    return run([options.scilab, "-nb", "-quit", "-e", f"exec('{script.as_posix()}', -1); exit(0);"])


def run_example(options, script):
    """Run an example, and once more with one line changed where the lesson quotes that as well."""
    program = octave if script.suffix == ".m" else scilab
    code, text, seconds = program(options, script)
    if code == 0 and script.name in SECOND_RUN:
        old, new = SECOND_RUN[script.name]
        source = script.read_text(encoding="utf-8")
        if source.count(old) != 1:
            return 1, f"{script.name} has no line {old}", seconds
        with tempfile.TemporaryDirectory() as folder:
            changed = Path(folder, script.name.replace("-", "_"))
            changed.write_text(source.replace(old, new), encoding="utf-8")
            code, more, late = program(options, changed)
        return code, text + more, seconds + late
    return code, text, seconds


def leaves(node, path=""):
    """Every value of a JSON tree with its path."""
    if isinstance(node, dict):
        for key, value in node.items():
            yield from leaves(value, f"{path}.{key}" if path else key)
    elif isinstance(node, list):
        for index, value in enumerate(node):
            yield from leaves(value, f"{path}[{index}]")
    else:
        yield path, node


def is_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def distance(a, b):
    """Absolute difference, or relative to the larger number once that is above 1."""
    gap = abs(a - b) / max(1.0, abs(a), abs(b))
    return gap if math.isfinite(gap) else math.inf


def compare_trees(old, new, tolerance):
    """Verdict and details for two JSON trees."""

    def excess(path):
        """Difference of a value in units of its tolerance."""
        return distance(a[path], b[path]) / max(tolerance, LOOSE.get(path.rsplit(".", 1)[-1], 0.0))

    a, b = dict(leaves(old)), dict(leaves(new))
    details = [f"only committed: {path}" for path in a if path not in b]
    details += [f"only new: {path}" for path in b if path not in a]
    numbers = [path for path in a if path in b and is_number(a[path]) and is_number(b[path])]
    changed = [path for path in numbers if a[path] != b[path]]
    for path in a:
        if path in b and path not in numbers and (type(a[path]), a[path]) != (type(b[path]), b[path]):
            details.append(f"{path}: {a[path]!r} -> {b[path]!r}")
    versions = [d for d in details if "version" in d.split(":")[0].lower()]
    worst = max(changed, key=excess, default=None)
    note = f"{len(numbers)} numbers"
    verdict = "same"
    if worst is not None:
        gap = distance(a[worst], b[worst])
        note += f", {len(changed)} changed, at most {gap:.2g} at {worst}: {a[worst]!r} -> {b[worst]!r}"
        verdict = "close" if excess(worst) <= 1 else "DIFFERENT"
    if len(details) > len(versions):
        verdict = "DIFFERENT"
    return verdict, note, details


def report(verdict, name, note, details=(), limit=12):
    print(f"{verdict:<9} {name}: {note}")
    for line in details[:limit]:
        print(f"            {line}")
    if len(details) > limit:
        print(f"            and {len(details) - limit} more")


def check_fixtures(options):
    scripts = sorted(FIXTURES.glob("make_*fixtures.m"))
    if options.names:
        scripts = [s for s in scripts if s.stem.removeprefix("make_").removesuffix("_fixtures") in options.names]
    committed = {path: (path.read_bytes(), path.stat().st_mtime_ns) for path in FIXTURES.glob("*.json")}
    failed, bad = 0, 0
    try:
        with ThreadPoolExecutor(options.jobs) as pool:
            results = list(pool.map(lambda script: octave(options, script), scripts))
        for script, (code, text, seconds) in zip(scripts, results, strict=True):
            if code != 0:
                failed += 1
                report("FAILED", script.name, f"exit code {code} after {seconds:.0f} s", text.strip().splitlines()[-8:])
        slow = sorted(zip(results, scripts), key=lambda pair: -pair[0][2])[:3]
        untouched = []
        for path in sorted(FIXTURES.glob("*.json")):
            before = committed.get(path)
            if before is None:
                report("NEW", path.name, "not in the repository")
                bad += 1
                continue
            if path.stat().st_mtime_ns == before[1]:
                untouched.append(path.name)
                continue
            verdict, note, details = compare_trees(
                json.loads(before[0]), json.loads(path.read_bytes()), options.tolerance
            )
            report(verdict, path.name, note, details)
            bad += verdict == "DIFFERENT"
            if options.keep and path.read_bytes() != before[0]:
                options.keep.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, options.keep / path.name)
    finally:
        for path, (data, _) in committed.items():
            if path.read_bytes() != data:
                path.write_bytes(data)
    if not options.names:
        print("not written by an Octave script:", ", ".join(untouched) or "none")
    print("slowest:", ", ".join(f"{script.name} {result[2]:.0f} s" for result, script in slow))
    print(f"{len(scripts)} scripts, {failed} failed, {bad} files differ by more than {options.tolerance:g}")
    return failed + bad


def quoted_outputs():
    """What each example prints according to its lesson: {(stem, "m" or "sce"): (lesson, text)}."""
    found = {}
    for lesson in sorted(LESSONS.glob("*.mdx")):
        stem, wanted, block = None, None, []
        for line in lesson.read_text(encoding="utf-8").splitlines():
            if wanted is not None:
                if line.startswith("```"):
                    for kind in {"both": ("m", "sce"), "octave": ("m",), "scilab": ("sce",)}[wanted]:
                        found[(stem, kind)] = (lesson.name, "\n".join(block))
                    wanted = None
                else:
                    block.append(line)
            elif listing := LISTING.match(line):
                stem = listing[1]
            elif output := OUTPUT.match(line):
                wanted, block = output[1], []
    return found


def tidy(text):
    """The lines that say something, without trailing blanks."""
    return [line.rstrip() for line in text.splitlines() if line.strip()]


def compare_prints(quoted, printed, tolerance):
    """Verdict and details for the output quoted in a lesson and the output of this run."""
    a, b = tidy(quoted), tidy(printed)
    for place, line in enumerate(a):
        if (skipped := SKIPPED.match(line)) and len(b) == len(a) - 1 + int(skipped[1]):
            a[place : place + 1] = b[place : place + int(skipped[1])]
            break
    if a == b:
        return "same", f"{len(a)} lines", []
    details, gap = [], 0.0
    same_words = len(a) == len(b)
    for old, new in zip(a, b):
        if old == new:
            continue
        details += [f"- {old}", f"+ {new}"]
        same_words = same_words and NUMBER.sub("#", old).split() == NUMBER.sub("#", new).split()
        gap = max([gap, *(distance(float(x), float(y)) for x, y in zip(NUMBER.findall(old), NUMBER.findall(new)))])
    note = f"{len(a)} lines quoted, {len(b)} printed, {len(details) // 2} differ, numbers by at most {gap:.2g}"
    return ("close" if same_words and gap <= tolerance else "DIFFERENT"), note, details


def check_examples(options):
    quoted = quoted_outputs()
    files = [*sorted((LESSONS / "code").glob("*.m")), *sorted((LESSONS / "code").glob("*.sce"))]
    if options.names:
        files = [path for path in files if path.stem in options.names]
    with ThreadPoolExecutor(options.jobs) as pool:
        results = list(pool.map(lambda path: run_example(options, path), files))
    counts = {}
    for path, (code, text, seconds) in zip(files, results, strict=True):
        lesson, block = quoted.get((path.stem, path.suffix[1:]), (None, None))
        if code != 0:
            verdict, note, details = "FAILED", f"exit code {code} after {seconds:.0f} s", text.strip().splitlines()[-8:]
        elif lesson is None:
            verdict, note, details = "NO QUOTE", "no lesson quotes this output", []
        else:
            verdict, note, details = compare_prints(block, text, options.tolerance)
            note = f"{note} ({lesson})"
        counts[verdict] = counts.get(verdict, 0) + 1
        report(verdict, path.name, note, details, limit=40)
    print(f"{len(files)} examples:", ", ".join(f"{n} {verdict}" for verdict, n in sorted(counts.items())))
    return sum(n for verdict, n in counts.items() if verdict not in ("same", "close"))


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("what", choices=["fixtures", "examples"])
    parser.add_argument("names", nargs="*", help="only these scripts, for example vibration or friction_cone")
    parser.add_argument("--octave", default="octave-cli")
    parser.add_argument("--scilab", default="scilab-cli")
    parser.add_argument("--jobs", type=int, default=max(2, (os.cpu_count() or 4) // 2))
    parser.add_argument("--tolerance", type=float, default=1e-9)
    parser.add_argument("--keep", type=Path, help="copy the new fixture files that differ to this folder")
    options = parser.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    start = time.monotonic()
    problems = check_fixtures(options) if options.what == "fixtures" else check_examples(options)
    print(f"{time.monotonic() - start:.0f} s with {options.jobs} jobs")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
