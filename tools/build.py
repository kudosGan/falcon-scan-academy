"""Builds the tutorial website into site/ from site.json, lessons/, assets/ and practice/. Needs only Python.

    python tools/build.py

Videos: put a YouTube video id (the part after v= in its address) in a chapter's "video" field in site.json.
While the field is empty, the lesson shows nothing where the video would be.
"""
import html
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "site"
VIDEO_ID = re.compile(r"[A-Za-z0-9_-]{11}")


def load() -> tuple[dict, list[dict]]:
    config = json.loads((ROOT / "site.json").read_text(encoding="utf-8"))
    chapters = [dict(c, part=p["title"]) for p in config["parts"] for c in p["chapters"]]
    for n, c in enumerate(chapters, 1):
        c["number"] = n
    return config, chapters


def menu(config, chapters, current: str) -> str:
    by_slug = {c["slug"]: c for c in chapters}
    out = [f'<a class="home{" on" if not current else ""}" href="index.html">Home</a>']
    for part in config["parts"]:
        out.append(f'<p>{html.escape(part["title"])}</p><ol>')
        for item in part["chapters"]:
            c = by_slug[item["slug"]]
            label = f'<span>{c["number"]}</span> {html.escape(c["title"])}'
            if c["ready"]:
                mark = ' class="on" aria-current="page"' if c["slug"] == current else ""
                out.append(f'<li><a{mark} href="{c["slug"]}.html">{label}</a></li>')
            else:
                out.append(f'<li class="soon">{label} <em>coming soon</em></li>')
        out.append("</ol>")
    return "".join(out)


def page(config, chapters, current: str, title: str, body: str) -> str:
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} | {html.escape(config["title"])}</title>
<link rel="icon" href="img/favicon.png">
<link rel="stylesheet" href="style.css">
</head>
<body>
<a class="skip" href="#content">Skip to the lesson</a>
<header>
  <a class="brand" href="index.html"><img src="img/logo.png" alt="" width="34" height="34"> {html.escape(config["title"])}</a>
  <button id="menu-button" aria-expanded="false" aria-controls="menu">Chapters</button>
</header>
<div class="layout">
  <nav id="menu" aria-label="Chapters">
    <input id="search" type="search" placeholder="Search the lessons" aria-label="Search the lessons">
    <ul id="results" hidden></ul>
    <div id="chapters">{menu(config, chapters, current)}</div>
  </nav>
  <main id="content">
{body}
  </main>
</div>
<script src="search-index.js"></script>
<script src="site.js"></script>
</body>
</html>
'''


def video_block(chapter) -> str:
    video = (chapter.get("video") or "").strip()
    if not video:
        return ""
    if not VIDEO_ID.fullmatch(video):
        raise SystemExit(f'{chapter["slug"]}: "video" must be an 11-character YouTube video id, not "{video}"')
    return (f'<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/{video}" title="Video: {html.escape(chapter["title"])}" '
            'loading="lazy" allowfullscreen></iframe></div>')


def text_of(fragment: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", fragment))).strip()


def build() -> pathlib.Path:
    config, chapters = load()
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(ROOT / "assets", OUT, dirs_exist_ok=True)
    shutil.copytree(ROOT / "practice", OUT / "practice")
    ready = [c for c in chapters if c["ready"]]
    index = []
    for i, c in enumerate(ready):
        lesson = (ROOT / "lessons" / f'{c["slug"]}.html').read_text(encoding="utf-8")
        before = ready[i - 1] if i else None
        after = ready[i + 1] if i + 1 < len(ready) else None
        nav = '<div class="pager">' + (f'<a href="{before["slug"]}.html">&larr; Previous: {html.escape(before["title"])}</a>' if before else "<span></span>") \
              + (f'<a class="next" href="{after["slug"]}.html">Next: {html.escape(after["title"])} &rarr;</a>' if after else '<a class="next" href="index.html">Back to Home</a>') + "</div>"
        body = (f'<p class="crumb">{html.escape(c["part"])} &middot; Chapter {c["number"]}</p><h1>{html.escape(c["title"])}</h1>'
                f'<p class="lead">{html.escape(c["summary"])}</p>{video_block(c)}\n{lesson}\n{nav}')
        (OUT / f'{c["slug"]}.html').write_text(page(config, chapters, c["slug"], c["title"], body), encoding="utf-8")
        # one search entry per section, so a result opens at the right heading
        for part in re.split(r'(?=<h2 id=")', lesson):
            heading = re.match(r'<h2 id="([^"]+)">(.*?)</h2>', part, re.S)
            index.append({"url": f'{c["slug"]}.html' + (f"#{heading.group(1)}" if heading else ""),
                          "title": c["title"] + (f": {text_of(heading.group(2))}" if heading else ""), "text": text_of(part)})
    (OUT / "search-index.js").write_text("window.SEARCH_INDEX = " + json.dumps(index) + ";\n", encoding="utf-8")

    cards = []
    by_slug = {c["slug"]: c for c in chapters}
    for part in config["parts"]:
        cards.append(f'<h2>{html.escape(part["title"])}</h2><div class="cards">')
        for item in part["chapters"]:
            c = by_slug[item["slug"]]
            inner = f'<small>Chapter {c["number"]}</small><b>{html.escape(c["title"])}</b><span>{html.escape(c["summary"])}</span>'
            cards.append(f'<a class="card" href="{c["slug"]}.html">{inner}</a>' if c["ready"] else f'<div class="card soon">{inner}<em>Coming soon</em></div>')
        cards.append("</div>")
    home = (f'<div class="hero"><img src="img/logo.png" alt="" width="96" height="96"><div><h1>{html.escape(config["title"])}</h1>'
            f'<p class="lead">{html.escape(config["tagline"])}</p><a class="button" href="{ready[0]["slug"]}.html">Start with chapter 1</a></div></div>\n'
            '<div class="tip"><b>New here?</b> Take chapters 1 to 4 in order. Already comfortable with Falcon Scan? Go straight to your platform.</div>\n'
            + "".join(cards))
    (OUT / "index.html").write_text(page(config, chapters, "", "Home", home), encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    return OUT


if __name__ == "__main__":
    print(f"built {build()}")
