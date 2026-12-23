"""Tests of the term counting tool with small corpora made here. The real corpora are not needed."""
import contextlib
import importlib.util
import io
import json
import re
import sys
import tempfile
import unittest
from collections import Counter
from pathlib import Path

TOOL = Path(__file__).parent / "count_terms.py"


def load_tool():
    spec = importlib.util.spec_from_file_location("count_terms", TOOL)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class CountTerms(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        self.tool = load_tool()
        self.tool.HERE = self.folder
        self.tool.COUNTS = self.folder / "terms_counts.json"

    def corpus(self, *pages, name="corpus.jsonl"):
        lines = [json.dumps({"book": book, "url": url, "text": text}, ensure_ascii=False) for book, url, text in pages]
        (self.folder / name).write_text("\n".join(lines) + "\n", encoding="utf-8")

    def run_tool(self, *options):
        """The saved result and the printout of one run."""
        output = io.StringIO()
        argv, sys.argv = sys.argv, ["count_terms.py", *options]
        try:
            with contextlib.redirect_stdout(output):
                self.tool.main()
        finally:
            sys.argv = argv
        return json.loads(self.tool.COUNTS.read_text(encoding="utf-8")), output.getvalue()

    def totals(self, saved, concept):
        return {variant: row["total"] for variant, row in saved["concepts"][concept].items()}

    def test_a_short_variant_is_not_counted_inside_a_longer_one(self):
        self.corpus(("robotics-tag", "u1", "자코비안과 자코비 행렬"))
        saved, _ = self.run_tool()
        self.assertEqual(self.totals(saved, "Jacobian"), {"자코비안": 1, "자코비": 1})

    def test_other_words_that_contain_a_variant_are_not_counted(self):
        self.corpus(("robotics-tag", "u1", "자세히 보면 로봇의 자세가 바뀝니다. 자세한 설명은 다음 쪽에 있습니다."),
                    ("robotics-tag", "u2", "슬라이더로 라이다의 각도를 바꿉니다. 이 경우도 우도가 큽니다."))
        saved, _ = self.run_tool()
        self.assertEqual(self.totals(saved, "pose"), {"자세": 1})
        self.assertEqual(self.totals(saved, "LiDAR"), {"라이다": 1})
        self.assertEqual(self.totals(saved, "likelihood"), {"우도": 1})

    def test_the_end_of_one_word_and_the_start_of_the_next_are_no_variant(self):
        self.corpus(("robotics-tag", "u1", "이것은 카메라이다. 크랭크의 제어기술과 마이크로컨트롤러, 그리고 PI 제어기."),
                    ("robotics-tag", "u2", "translation invariance와 variance. 의사역행렬과 역행렬. 운영상태와 영상. 정보정리와 보정."))
        saved, _ = self.run_tool()
        for concept, counted in {"LiDAR": {}, "rank (of a matrix)": {}, "controller": {"제어기": 1}, "variance": {"variance": 1},
                                 "inverse matrix": {"역행렬": 1}, "pseudoinverse": {"의사역행렬": 1}, "image": {"영상": 1},
                                 "calibration": {"보정": 1}}.items():
            self.assertEqual(self.totals(saved, concept), counted, concept)

    def test_a_page_in_both_files_is_counted_once(self):
        self.corpus(("robotics-tag", "u1", "공분산"))
        self.corpus(("robotics-tag", "u1", "공분산"), ("techrraforming", "u2", "공분산"), name="techrraforming.jsonl")
        saved, _ = self.run_tool()
        self.assertEqual(saved["_pages"], {"robotics-tag": 1, "techrraforming": 1})
        self.assertEqual(saved["concepts"]["covariance"]["공분산"],
                         {"total": 2, "by_source": {"robotics-tag": 1, "techrraforming": 1}, "examples": ["u1", "u2"]})

    def test_a_missing_source_stops_the_run_or_is_carried_over(self):
        self.corpus(("robotics-tag", "u1", "자코비안"), ("techrraforming", "u2", "자코비안 자코비안"))
        self.run_tool()
        old = json.loads(self.tool.COUNTS.read_text(encoding="utf-8"))
        del old["concepts"]["covariance"]
        self.tool.COUNTS.write_text(json.dumps(old, ensure_ascii=False), encoding="utf-8")
        self.corpus(("robotics-tag", "u1", "자코비안 자코비안 자코비안"))
        with self.assertRaises(SystemExit) as stopped:
            self.run_tool()
        self.assertIn("Techrraforming", str(stopped.exception))
        saved, printed = self.run_tool("--carry-over")
        self.assertEqual(saved["concepts"]["Jacobian"]["자코비안"]["by_source"], {"techrraforming": 2, "robotics-tag": 3})
        self.assertNotIn("covariance", saved["concepts"])
        self.assertIn("never searched for them: covariance", printed)

    def test_the_lists_are_consistent(self):
        source = TOOL.read_text(encoding="utf-8")
        names = re.findall(r'^    "([^"]+)": \[', source[source.index("CANDIDATES = {"):source.index("OTHER_WORDS = {")], flags=re.M)
        self.assertEqual([name for name, times in Counter(names).items() if times > 1], [])
        self.assertEqual(names, list(self.tool.CANDIDATES))
        for concept, variants in self.tool.CANDIDATES.items():
            self.assertEqual(len(variants), len(set(variants)), concept)
        for concept, words in self.tool.OTHER_WORDS.items():
            variants = self.tool.CANDIDATES[concept]
            self.assertEqual(set(words) & set(variants), set(), concept)
            for word in words:
                self.assertTrue(any(variant in word for variant in variants), f"{concept}: {word} contains no variant")


if __name__ == "__main__":
    unittest.main()
