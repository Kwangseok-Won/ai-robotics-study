"""Fetch the terminology-rule sites into a JSONL corpus (one record per page).

Sources (AGENTS.md, "Terminology-rule sites"), by group name:
- wikidocs: five WikiDocs books (book 5942 was added on 2026-12-04)
- ttlab: the TT Lab blog #robotics tag
- pasus: the Deep Campus blog post the learner chose
- pythonprogramming: the "Robotics with Python Raspberry Pi and GoPiGo" series (English)
- jinyongjeong: posts under the SLAM, Math and Paper Review tags of Jinyong Jeong's blog
Techrraforming is a single-page app, so tf_collect.py collects it instead.

Polite: one worker, a pause before each page, and HTTP 429 answers are retried after the
Retry-After delay. Pages already in the output file are skipped.
Usage: python crawl.py [--only GROUP[,GROUP...]]
Output: corpus.jsonl with {site, book, url, title, text}.
"""
import argparse
import concurrent.futures as cf
import html
import json
import re
import sys
import time
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/140.0 Safari/537.36")
OUT = Path(__file__).with_name("corpus.jsonl")
BOOKS = {"22010": "robot-sw-engineer-exam", "6651": "dl-computer-vision",
         "14021": "python-ecosystem", "9091": "dl-bible-representation-learning",
         "5942": "book-5942"}
TTLAB_TAG = "https://ttlab.hopto.org/blog/tag/robotics"
PASUS_POSTS = ["https://pasus.tistory.com/m/35"]
GOPIGO_INTRO = "https://pythonprogramming.net/robotics-raspberry-pi-tutorial-gopigo-introduction/"
JINYONG = "https://jinyongjeong.github.io"
JINYONG_TAGS = ("SLAM", "math", "paper")
BLOCK = {"p", "div", "br", "li", "tr", "h1", "h2", "h3", "h4", "h5", "h6", "pre",
         "table", "ul", "ol", "blockquote", "section", "article", "td", "th"}


def get(url, tries=6):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if i == tries - 1 or e.code not in (429, 500, 502, 503, 504):
                print(f"FAIL {url}: {e}", file=sys.stderr)
                return ""
            wait = int(e.headers.get("Retry-After") or 0) or 30 * (i + 1)
            print(f"{e.code} on {url}; sleeping {wait}s", file=sys.stderr, flush=True)
            time.sleep(wait)
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                print(f"FAIL {url}: {e}", file=sys.stderr)
                return ""
            time.sleep(5 * (i + 1))


class Region(HTMLParser):
    """Collect the text inside the first element whose attribute matches `want`."""

    def __init__(self, tag, attr, pattern, skip_classes=()):
        super().__init__(convert_charrefs=True)
        self.tag, self.attr, self.pat = tag, attr, re.compile(pattern)
        self.skip = skip_classes
        self.depth = 0          # depth inside the wanted element (0 = outside)
        self.skip_depth = 0     # depth inside a skipped child (script/style/nav)
        self.done = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.done:
            return
        if self.depth == 0:
            if tag == self.tag and self.pat.search(a.get(self.attr) or ""):
                self.depth = 1
            return
        if tag in ("br", "img", "hr", "input", "meta", "link"):
            if tag == "br":
                self.parts.append("\n")
            return
        self.depth += 1
        cls = a.get("class") or ""
        if self.skip_depth or tag in ("script", "style", "nav", "noscript") or any(s in cls for s in self.skip):
            self.skip_depth += 1
        if tag in BLOCK:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if self.done or self.depth == 0 or tag in ("br", "img", "hr", "input", "meta", "link"):
            return
        self.depth -= 1
        if self.skip_depth:
            self.skip_depth -= 1
        if tag in BLOCK:
            self.parts.append("\n")
        if self.depth == 0:
            self.done = True

    def handle_data(self, data):
        if self.depth and not self.skip_depth and not self.done:
            self.parts.append(data)

    def text(self):
        t = "".join(self.parts)
        t = re.sub(r"[ \t\r\f\v]+", " ", t)
        return re.sub(r"\n\s*\n+", "\n\n", t).strip()


def extract(raw, tag, attr, pattern, skip=()):
    p = Region(tag, attr, pattern, skip)
    p.feed(raw)
    return p.text()


def title_of(raw):
    m = re.search(r"<title[^>]*>(.*?)</title>", raw, re.S | re.I)
    return html.unescape(re.sub(r"\s+", " ", m.group(1))).strip() if m else ""


def wikidocs_jobs():
    jobs = []
    for book, slug in BOOKS.items():
        toc = get(f"https://wikidocs.net/book/{book}")
        ids = []
        for pid in re.findall(r'href="/(\d{4,7})"', toc):
            if pid not in ids:
                ids.append(pid)
        jobs += [("wikidocs", slug, f"https://wikidocs.net/{pid}") for pid in ids]
    return jobs


def ttlab_jobs():
    urls = []
    for page in (TTLAB_TAG, TTLAB_TAG + "?page=2", TTLAB_TAG + "/page/2"):
        raw = get(page)
        for u in re.findall(r'href="(/blog/[^"#?]+)"', raw):
            if "/tag/" not in u and u.count("/") >= 3:
                full = "https://ttlab.hopto.org" + u
                if full not in urls:
                    urls.append(full)
    return [("ttlab", "robotics-tag", u) for u in urls]


def pasus_jobs():
    return [("pasus", "deep-campus", u) for u in PASUS_POSTS]


def pythonprogramming_jobs():
    # The introduction lists the other parts of the series in a collapsible menu.
    raw = get(GOPIGO_INTRO)
    urls = [GOPIGO_INTRO]
    for path in re.findall(r'class="collapsible-body">\s*<p><a href="(/[^"?#]+/)"', raw):
        full = "https://pythonprogramming.net" + path
        if full not in urls:
            urls.append(full)
    return [("pythonprogramming", "gopigo-series", u) for u in urls]


def jinyongjeong_jobs():
    urls = []
    for tag in JINYONG_TAGS:
        raw = get(f"{JINYONG}/tag/{tag}/")
        for path in re.findall(r'href="https?://jinyongjeong\.github\.io(/20\d\d/\d\d/\d\d/[^"#?]+/)"', raw, re.I):
            full = JINYONG + path
            if full not in urls:
                urls.append(full)
    return [("jinyongjeong", "jinyongjeong-blog", u) for u in urls]


GROUPS = {"wikidocs": wikidocs_jobs, "ttlab": ttlab_jobs, "pasus": pasus_jobs,
          "pythonprogramming": pythonprogramming_jobs, "jinyongjeong": jinyongjeong_jobs}


def fetch(job):
    site, book, url = job
    time.sleep(1.5)
    raw = get(url)
    if not raw:
        return None
    if site == "wikidocs":
        text = extract(raw, "div", "class", r"\bpage-content\b")
    elif site == "pasus":
        text = extract(raw, "div", "class", r"\bblogview_content\b")
    elif site == "pythonprogramming":
        text = extract(raw, "div", "class", r"^col l8 m12 s12$")
    elif site == "jinyongjeong":
        # The blog leaves <p> elements unclosed, so Region would run past the article; cut the page there.
        end = raw.find("</article>")
        text = extract(raw[:end + len("</article>")] if end >= 0 else raw, "article", "class", r"\bpost\b")
    else:
        text = extract(raw, "main", "id", r"^main$", skip=("cmts", "navGroup", "siteHead", "sectionBar", "postLike"))
    return {"site": site, "book": book, "url": url, "title": title_of(raw), "text": text}


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--only", default=",".join(GROUPS),
                    help="comma-separated groups to fetch (default: all): " + ", ".join(GROUPS))
    groups = [g.strip() for g in ap.parse_args().only.split(",") if g.strip()]
    unknown = [g for g in groups if g not in GROUPS]
    if unknown:
        ap.error(f"unknown group(s): {', '.join(unknown)}")
    jobs = [j for g in groups for j in GROUPS[g]()]
    done = set()
    if OUT.exists():
        for line in OUT.read_text(encoding="utf-8").splitlines():
            done.add(json.loads(line)["url"])
    todo = [j for j in jobs if j[2] not in done]
    print(f"jobs={len(jobs)} cached={len(done)} todo={len(todo)}", flush=True)
    with OUT.open("a", encoding="utf-8") as f, cf.ThreadPoolExecutor(1) as ex:
        for i, rec in enumerate(ex.map(fetch, todo), 1):
            if rec:
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")
            if i % 50 == 0:
                print(f"{i}/{len(todo)}", flush=True)
    print("done", flush=True)


if __name__ == "__main__":
    main()
