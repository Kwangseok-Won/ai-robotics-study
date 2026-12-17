"""Fail when Markdown text has a tilde that markdown can turn into strikethrough.

Both apps parse lessons with GFM (remark-gfm), and GitHub renders README.md and
HANDOFF.md the same way. GFM reads two single tildes in one paragraph as
strikethrough, so "79~85 and 104~108" shows "85 and 104" struck out. A range
written with an escaped tilde (79\\~85) renders as a plain tilde.

The check skips front matter, fenced code, display and inline math, inline code,
URLs and tildes that are already escaped.

Usage:
  python3 tools/lessons/check_tildes.py            # check lessons, README.md and HANDOFF.md
  python3 tools/lessons/check_tildes.py FILE...    # check the given files
  python3 tools/lessons/check_tildes.py --fix ...  # escape the tildes in place
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LESSONS = ROOT / "content" / "lessons"

URL = re.compile(r"https?://[^\s)\]>]+")
INLINE = re.compile(r"`[^`\n]*`|\$\$.*?\$\$|\$[^$\n]+\$")


def bare_tildes(line):
    """Yield the columns of tildes outside code, math and URLs that are not escaped."""
    spans = [m.span() for m in INLINE.finditer(line)] + [m.span() for m in URL.finditer(line)]
    for col, ch in enumerate(line):
        if ch != "~" or (col > 0 and line[col - 1] == "\\"):
            continue
        if any(start <= col < end for start, end in spans):
            continue
        yield col


def scan(path, fix):
    lines = path.read_text(encoding="utf-8").split("\n")
    hits = []
    in_front = bool(lines) and lines[0].strip() == "---"
    in_fence = False
    in_display = False
    for number, line in enumerate(lines):
        stripped = line.strip()
        if in_front:
            if number > 0 and stripped == "---":
                in_front = False
            continue
        if stripped.startswith("```") or stripped.startswith("~~~"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        if stripped == "$$":
            in_display = not in_display
            continue
        if in_display:
            continue
        cols = list(bare_tildes(line))
        hits += [(number + 1, col + 1, line) for col in cols]
        if fix and cols:
            for col in reversed(cols):
                line = line[:col] + "\\" + line[col:]
            lines[number] = line
    if fix and hits:
        path.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    return hits


def main(argv):
    fix = "--fix" in argv
    names = [a for a in argv if a != "--fix"]
    files = [Path(n) for n in names]
    if not files:
        files = sorted(p for p in LESSONS.rglob("*") if p.suffix in (".md", ".mdx"))
        files.extend([ROOT / "README.md", ROOT / "HANDOFF.md"])
    total = 0
    for path in files:
        for line_no, col, line in scan(path, fix):
            total += 1
            excerpt = line[max(0, col - 31) : col + 30].strip()
            print(f"{path}:{line_no}:{col}: {excerpt}")
    if fix:
        print(f"Escaped {total} tildes.")
        return 0
    if total:
        print(f"{total} tildes can turn into strikethrough. Write them as \\~ or run with --fix.")
        return 1
    print(f"No bare tildes in {len(files)} files.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
