"""Show short contexts for candidate terms in the terminology corpus.

Usage: python context.py [--each N] PATTERN [PATTERN ...]
Without --each it shows the first four hits of a pattern, with --each N the first N hits of every
matched spelling in every source.
"""
import argparse
import json
import re
from collections import Counter
from pathlib import Path

HERE = Path(__file__).parent
recs, seen = [], set()
for name in ("corpus.jsonl", "techrraforming.jsonl"):
    path = HERE / name
    if not path.exists():
        continue
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            r = json.loads(line)
            if r["url"] not in seen:
                seen.add(r["url"])
                recs.append(r)

parser = argparse.ArgumentParser(description="Show contexts of regular expressions in the corpus.")
parser.add_argument("--each", type=int, default=0, help="hits to show for every spelling in every source")
parser.add_argument("patterns", nargs="+")
args = parser.parse_args()

for term in args.patterns:
    pat = re.compile(term)
    hits = Counter()
    shown = 0
    for r in recs:
        for m in pat.finditer(r["text"]):
            hits[(r["book"], m.group(0))] += 1
            if hits[(r["book"], m.group(0))] <= args.each if args.each else shown < 4:
                s = r["text"][max(0, m.start() - 40): m.end() + 40].replace("\n", " ")
                print(f"  [{r['book']}] ...{s}...")
                shown += 1
    print(f"{term}: {dict(hits)}\n")
