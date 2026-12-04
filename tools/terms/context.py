"""Show short contexts for candidate terms in the terminology corpus."""
import json
import re
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).parent
recs, seen = [], set()
for name in ("corpus.jsonl", "techrraforming.jsonl"):
    for line in (HERE / name).read_text(encoding="utf-8").splitlines():
        if line.strip():
            r = json.loads(line)
            if r["url"] not in seen:
                seen.add(r["url"])
                recs.append(r)

for term in sys.argv[1:]:
    pat = re.compile(term)
    hits = Counter()
    shown = 0
    for r in recs:
        for m in pat.finditer(r["text"]):
            hits[(r["book"], m.group(0))] += 1
            if shown < 4:
                s = r["text"][max(0, m.start() - 40): m.end() + 40].replace("\n", " ")
                print(f"  [{r['book']}] ...{s}...")
                shown += 1
    print(f"{term}: {dict(hits)}\n")
