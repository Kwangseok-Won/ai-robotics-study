"""Run the Octave and Scilab work of this repository again and compare it with what is committed.

fixtures  runs packages/kinematics/fixtures/make_*fixtures.m and compares every JSON file that a
          script writes with the committed one. The committed files are put back afterwards.
examples  runs content/lessons/code/*.m and *.sce and compares what they print with the output
          that the lessons quote.

The learner's PC does not have Octave and Scilab on PATH: README.md section 3 passes their paths.

Usage: python tools/octave/recheck.py fixtures|examples [name ...] [--octave PATH] [--scilab PATH]
                                      [--jobs N] [--timeout SECONDS] [--tolerance X] [--keep DIR]
The exit code is 1 when a script fails or leaves its file unwritten, or when a result differs by more
than the tolerance.
"""

import argparse
import json
import math
import os
import re
import shutil
import signal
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
JSON_NAME = re.compile(r"[\w-]+\.json")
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


def chosen(files, names, name_of):
    """The files with these names, or all files when no name is given. An unknown name is an error."""
    if unknown := sorted(set(names) - {name_of(path) for path in files}):
        sys.exit(f"no script has the name {', '.join(unknown)}")
    return [path for path in files if name_of(path) in names] if names else files


def stop(process):
    """End a program that runs too long, and return what it printed."""
    process.terminate()  # a wrapper script can pass this on to the program that it started
    try:
        return process.communicate(timeout=10)[0]
    except subprocess.TimeoutExpired as late:
        process.kill()
        process.wait()
        return late.stdout or b""


def run(options, command):
    """Run a script from the root of the repository: exit code, printed text and seconds."""
    start = time.monotonic()
    process = subprocess.Popen(
        [str(part) for part in command],
        cwd=ROOT,
        stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    try:
        printed = process.communicate(timeout=options.timeout)[0]
        code, note = process.returncode, ""
    except subprocess.TimeoutExpired:
        printed = stop(process)
        code, note = -1, f"\nstopped after {options.timeout:g} s"
    text = printed.decode("utf-8", "replace").replace("\r\n", "\n")
    return code, text + note, time.monotonic() - start


def octave(options, script):
    return run(options, [options.octave, "--no-gui", "--quiet", script])


def scilab(options, script):
    """With -quit alone, Scilab sometimes keeps waiting after a script: exit() always ends it."""
    path = script.as_posix().replace("'", "''").replace('"', '""')
    call = f"try, exec('{path}', -1); catch, disp(lasterror()); exit(1); end; exit(0);"
    return run(options, [options.scilab, "-nb", "-quit", "-e", call])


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
    """Every value of a JSON tree with its path. An empty list or object is a value as well."""
    if isinstance(node, dict) and node:
        for key, value in node.items():
            yield from leaves(value, f"{path}.{key}" if path else key)
    elif isinstance(node, list) and node:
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
    numbers, changed, versions = 0, [], 0
    for path in a:
        if path not in b:
            continue
        if is_number(a[path]) and is_number(b[path]):
            numbers += 1
            if a[path] != b[path]:
                changed.append(path)
        elif (type(a[path]), a[path]) != (type(b[path]), b[path]):
            details.append(f"{path}: {a[path]!r} -> {b[path]!r}")
            versions += path.rsplit(".", 1)[-1] == "octaveVersion"
    worst = max(changed, key=excess, default=None)
    note = f"{numbers} numbers"
    verdict = "same"
    if worst is not None:
        gap = distance(a[worst], b[worst])
        note += f", {len(changed)} changed, at most {gap:.2g} at {worst}: {a[worst]!r} -> {b[worst]!r}"
        verdict = "close" if excess(worst) <= 1 else "DIFFERENT"
    if len(details) > versions:
        verdict = "DIFFERENT"
    return verdict, note, details


def report(verdict, name, note, details=(), limit=12):
    print(f"{verdict:<11} {name}: {note}")
    for line in details[:limit]:
        print(f"            {line}")
    if len(details) > limit:
        print(f"            and {len(details) - limit} more")


def compare_file(path, before, written, tolerance):
    """Verdict, note and details for one fixture file. `before` is its committed text and time."""
    if before is None:
        return "NEW", "not in the repository", []
    if not path.exists():
        return "MISSING", "a script deleted it", []
    if path.stat().st_mtime_ns == before[1]:
        if path.name in written:
            return "NOT WRITTEN", "its script ended without an error and left it as it was", []
        return "untouched", "no script wrote it", []
    try:
        new = json.loads(path.read_bytes())
    except ValueError as error:
        return "DIFFERENT", f"not valid JSON: {error}", []
    return compare_trees(json.loads(before[0]), new, tolerance)


def check_fixtures(options):
    scripts = chosen(
        sorted(FIXTURES.glob("make_*fixtures.m")),
        options.names,
        lambda script: script.stem.removeprefix("make_").removesuffix("_fixtures"),
    )
    committed = {path: (path.read_bytes(), path.stat().st_mtime_ns) for path in FIXTURES.glob("*.json")}
    failed, bad, written, untouched = 0, 0, set(), []
    try:
        with ThreadPoolExecutor(options.jobs) as pool:
            results = list(pool.map(lambda script: octave(options, script), scripts))
        for script, (code, text, seconds) in zip(scripts, results, strict=True):
            if code == 0:
                written |= set(JSON_NAME.findall(script.read_text(encoding="utf-8")))
            else:
                failed += 1
                report("FAILED", script.name, f"exit code {code} after {seconds:.0f} s", text.strip().splitlines()[-8:])
        for path in sorted({*committed, *FIXTURES.glob("*.json")}):
            before = committed.get(path)
            verdict, note, details = compare_file(path, before, written, options.tolerance)
            if verdict == "untouched":
                untouched.append(path.name)
                continue
            report(verdict, path.name, note, details)
            bad += verdict not in ("same", "close")
            if options.keep and before and path.exists() and path.read_bytes() != before[0]:
                options.keep.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, options.keep / path.name)
    finally:
        for path, (data, _) in committed.items():
            if not path.exists() or path.read_bytes() != data:
                path.write_bytes(data)
    if not options.names:
        print("not written in this run:", ", ".join(untouched) or "none")
    slow = sorted(zip(results, scripts), key=lambda pair: -pair[0][2])[:3]
    print("slowest:", ", ".join(f"{script.name} {result[2]:.0f} s" for result, script in slow))
    print(f"{len(scripts)} scripts, {failed} failed, {bad} files are not the same within {options.tolerance:g}")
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
    files = chosen(files, options.names, lambda path: path.stem)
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
    parser.add_argument("--timeout", type=float, default=900, help="seconds that one script may run")
    parser.add_argument("--tolerance", type=float, default=1e-9)
    parser.add_argument("--keep", type=Path, help="copy the new fixture files that differ to this folder")
    options = parser.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    # A run that is told to stop, or whose terminal closes, also puts the committed files back.
    for name in ("SIGTERM", "SIGHUP"):
        if hasattr(signal, name):
            signal.signal(getattr(signal, name), signal.default_int_handler)
    start = time.monotonic()
    problems = check_fixtures(options) if options.what == "fixtures" else check_examples(options)
    print(f"{time.monotonic() - start:.0f} s with {options.jobs} jobs")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
