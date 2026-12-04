# Collect Techrraforming concept-lecture text (robotics, control and mathematics groups) into a JSONL file.
# The site is a single-page app, so this runs inside browser-harness from the repository root:
#   browser-harness < tools/terms/tf_collect.py
import json
import time

OUT = r"tools/terms/techrraforming.jsonl"
GROUPS = ["robotics", "control", "mathematics"]


def links_with(prefix):
    return json.loads(js(r"""((p) => JSON.stringify([...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))].filter(h => h.startsWith(p))))('%s')""" % prefix))


def page_text():
    return js(r"""(() => { const m=document.querySelector('main')||document.body; return m.innerText.replace(/\n{2,}/g,'\n') })()""")


subjects = []
for g in GROUPS:
    goto_url(f"https://www.techrraforming.com/lectures/group/{g}")
    wait_for_load()
    time.sleep(4)
    for h in links_with("/lectures/"):
        if "/group/" not in h and h not in subjects:
            subjects.append(h)
print("subject/chapter links:", len(subjects))
chapters = []
for s in subjects:
    if s.count("/") >= 3:
        chapters.append(s)
        continue
    goto_url("https://www.techrraforming.com" + s)
    wait_for_load()
    time.sleep(3)
    for h in links_with(s + "/"):
        if h not in chapters:
            chapters.append(h)
print("chapters:", len(chapters))
done = set()
try:
    with open(OUT, encoding="utf-8") as f:
        done = {json.loads(l)["url"] for l in f}
except FileNotFoundError:
    pass
n = 0
with open(OUT, "a", encoding="utf-8") as f:
    for c in chapters:
        url = "https://www.techrraforming.com" + c
        if url in done:
            continue
        goto_url(url)
        wait_for_load()
        time.sleep(3)
        t = page_text()
        f.write(json.dumps({"site": "techrraforming", "book": "techrraforming", "url": url, "title": page_info()["title"], "text": t}, ensure_ascii=False) + "\n")
        n += 1
print("saved pages:", n)
