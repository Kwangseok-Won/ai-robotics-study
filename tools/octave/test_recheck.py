"""Does recheck.py notice every way in which a script or a file can go wrong?

Run: python3 -B -m unittest discover -s tools/octave
No Octave is needed: a function that writes the files takes its place.
"""

import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

import recheck

COMMITTED = {"octaveVersion": "8.4.0", "cases": [{"angle": 0.25, "path": [], "name": "a"}]}


def quietly(function, *arguments):
    """Return value and printed text of a call."""
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed):
        value = function(*arguments)
    return value, printed.getvalue()


class CompareTrees(unittest.TestCase):
    def verdict(self, old, new):
        return recheck.compare_trees(old, new, 1e-9)[0]

    def test_numbers(self):
        self.assertEqual(self.verdict({"x": 1}, {"x": 1.0}), "same")
        self.assertEqual(self.verdict({"x": 0.1}, {"x": 0.1 + 1e-12}), "close")
        self.assertEqual(self.verdict({"x": 0.1}, {"x": 0.1 + 1e-7}), "DIFFERENT")
        self.assertEqual(self.verdict({"requiredMuLp": 0.1}, {"requiredMuLp": 0.1 + 1e-7}), "close")
        self.assertEqual(self.verdict({"x": 1}, {"x": None}), "DIFFERENT")
        self.assertEqual(self.verdict({"x": 1}, {"x": True}), "DIFFERENT")
        self.assertEqual(self.verdict({"x": 1}, {"x": float("nan")}), "DIFFERENT")

    def test_empty_lists_and_objects_count(self):
        self.assertEqual(self.verdict({"x": 1, "path": []}, {"x": 1}), "DIFFERENT")
        self.assertEqual(self.verdict({"x": [1, 2]}, {"x": [1, 2, []]}), "DIFFERENT")
        self.assertEqual(self.verdict({"x": []}, {"x": {}}), "DIFFERENT")
        self.assertEqual(self.verdict({"x": [[], {}]}, {"x": [[], {}]}), "same")

    def test_only_the_octave_version_may_change(self):
        self.assertEqual(self.verdict({"octaveVersion": "8.4.0"}, {"octaveVersion": "11.3.0"}), "same")
        self.assertEqual(self.verdict({"conversion": "deg"}, {"conversion": "rad"}), "DIFFERENT")
        self.assertEqual(self.verdict({"octaveVersion": "8.4.0"}, {}), "DIFFERENT")


class ComparePrints(unittest.TestCase):
    def verdict(self, quoted, printed):
        return recheck.compare_prints(quoted, printed, 1e-9)[0]

    def test_words_and_numbers(self):
        self.assertEqual(self.verdict("x = 1.0\n\n", "x = 1.0  \n"), "same")
        self.assertEqual(self.verdict("gap = 4.4e-16", "gap = 3.3e-16"), "close")
        self.assertEqual(self.verdict("x = 1.0 deg", "x = 1.0 rad"), "DIFFERENT")
        self.assertEqual(self.verdict("x = 1.0", "x = 1.1"), "DIFFERENT")
        self.assertEqual(self.verdict("x = 1.0", "x = 1.0\nwarning"), "DIFFERENT")


class Fixtures(unittest.TestCase):
    """Runs of check_fixtures in a folder with two scripts and three committed files."""

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        for name in ("arm", "wheel"):
            self.write(f"{name}.json", COMMITTED)
            script = f"% Writes {name}.json.\nfid = fopen('{name}.json', 'w');\n"
            (self.folder / f"make_{name}_fixtures.m").write_text(script, encoding="utf-8")
        self.write("by-python.json", {"x": 1})
        self.before = self.contents()
        patch = mock.patch.object(recheck, "FIXTURES", self.folder)
        patch.start()
        self.addCleanup(patch.stop)

    def write(self, name, tree):
        path = self.folder / name
        old = path.stat().st_mtime_ns if path.exists() else 0
        path.write_text(json.dumps(tree), encoding="utf-8")
        if path.stat().st_mtime_ns == old:  # a coarse file clock would hide the second write
            recheck.os.utime(path, ns=(old + 1, old + 1))

    def contents(self):
        return {path.name: path.read_bytes() for path in self.folder.iterdir()}

    def check(self, arm, names=()):
        """Run the check. `arm` takes the place of the first script, the second one writes its file."""

        def octave(_, script):
            if script.name == "make_arm_fixtures.m":
                return arm() or (0, "", 0.0)
            self.write("wheel.json", COMMITTED)
            return 0, "", 0.0

        options = SimpleNamespace(names=list(names), jobs=1, tolerance=1e-9, timeout=5, keep=None)
        with mock.patch.object(recheck, "octave", octave):
            problems, printed = quietly(recheck.check_fixtures, options)
        self.assertEqual(self.contents(), self.before, "the committed files must be back")
        return problems, printed

    def test_same_files(self):
        problems, printed = self.check(lambda: self.write("arm.json", {**COMMITTED, "octaveVersion": "11.3.0"}))
        self.assertEqual(problems, 0, printed)
        self.assertIn("not written in this run: by-python.json", printed)

    def test_a_changed_number(self):
        changed = {**COMMITTED, "cases": [{"angle": 0.26, "path": [], "name": "a"}]}
        problems, printed = self.check(lambda: self.write("arm.json", changed))
        self.assertEqual(problems, 1)
        self.assertRegex(printed, r"DIFFERENT +arm\.json")

    def test_a_script_that_writes_nothing(self):
        for names in ([], ["arm"]):
            problems, printed = self.check(lambda: None, names)
            self.assertEqual(problems, 1)
            self.assertRegex(printed, r"NOT WRITTEN +arm\.json")

    def test_a_script_that_deletes_its_file(self):
        problems, printed = self.check(lambda: (self.folder / "arm.json").unlink())
        self.assertEqual(problems, 1)
        self.assertRegex(printed, r"MISSING +arm\.json")

    def test_a_script_that_stops_in_the_middle_of_its_file(self):
        def arm():
            (self.folder / "arm.json").write_text('{"cases": [', encoding="utf-8")
            return 1, "error: out of memory", 0.0

        problems, printed = self.check(arm)
        self.assertEqual(problems, 2)
        self.assertRegex(printed, r"FAILED +make_arm_fixtures\.m")
        self.assertRegex(printed, r"DIFFERENT +arm\.json: not valid JSON")
        self.assertRegex(printed, r"same +wheel\.json")

    def test_an_unknown_name(self):
        with self.assertRaisesRegex(SystemExit, "no script has the name arms"):
            self.check(lambda: None, ["arms"])


class Programs(unittest.TestCase):
    def test_a_program_that_runs_too_long_is_stopped(self):
        code = "import time; print('started', flush=True); time.sleep(60)"
        status, text, seconds = recheck.run(SimpleNamespace(timeout=2), [sys.executable, "-c", code])
        self.assertEqual(status, -1)
        self.assertIn("started", text)
        self.assertIn("stopped after 2 s", text)
        self.assertLess(seconds, 30)

    def test_quotes_in_a_path_are_doubled_for_scilab(self):
        with mock.patch.object(recheck, "run") as run:
            recheck.scilab(SimpleNamespace(scilab="scilab-cli"), Path("it's here/bearing.sce"))
        self.assertIn("exec('it''s here/bearing.sce', -1)", run.call_args.args[1][-1])

    def test_every_example_has_a_quoted_output(self):
        quoted = recheck.quoted_outputs()
        code = recheck.LESSONS / "code"
        examples = {(path.stem, path.suffix[1:]) for kind in ("m", "sce") for path in code.glob(f"*.{kind}")}
        self.assertEqual(examples - set(quoted), set())


if __name__ == "__main__":
    unittest.main()
