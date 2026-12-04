"""Check that every external link in the lessons comes from a listed domain.

The source list is content/lessons/sources.md. A host counts as listed when its
name appears anywhere in that page. The script prints which lessons use each
host and exits with status 1 when a host is missing from the list.

Run from the repository root:
    python tools/sources/check_sources.py
"""
import re
import sys
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
LESSONS = ROOT / "content" / "lessons"
SOURCE_LIST = LESSONS / "sources.md"
URL = re.compile(r"https?://[^\s)\"'<>\]`]+")


def lesson_files() -> list[Path]:
    return sorted(p for p in LESSONS.glob("*.md*") if p != SOURCE_LIST)


def main() -> int:
    listed_text = SOURCE_LIST.read_text(encoding="utf-8")
    usage: dict[str, set[str]] = defaultdict(set)
    for path in lesson_files():
        for url in URL.findall(path.read_text(encoding="utf-8")):
            host = urlparse(url).hostname
            if host:
                usage[host].add(path.stem)

    missing = []
    for host in sorted(usage):
        ok = host in listed_text
        if not ok:
            missing.append(host)
        mark = "listed " if ok else "MISSING"
        print(f"{mark}  {host:36} {', '.join(sorted(usage[host]))}")

    if missing:
        print(
            f"\n{len(missing)} host(s) are cited in lessons but not in "
            f"{SOURCE_LIST.relative_to(ROOT).as_posix()}: {', '.join(missing)}",
            file=sys.stderr,
        )
        return 1
    print(f"\nAll {len(usage)} hosts cited in lessons are in the source list.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
