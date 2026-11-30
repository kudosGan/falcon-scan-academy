"""Checks the tutorial before it is published.

    python tools/check.py                              the website itself: it builds, and every link, picture and anchor exists
    python tools/check.py --app "../Automation Scan"   also: practice files still give the numbers the lessons promise,
                                                       and lessons whose app files changed are listed
    python tools/check.py --app ... --reviewed         record that the listed lessons have been reviewed and are up to date

Run the --app checks with the app's own Python, for example:
    "../Automation Scan/backend/.venv/Scripts/python" tools/check.py --app "../Automation Scan"
"""
import argparse
import hashlib
import json
import pathlib
import re
import sys

from build import ROOT, build


def site_problems() -> list[str]:
    out = build()
    pages = {p.name: p.read_text(encoding="utf-8") for p in out.glob("*.html")}
    anchors = {name: set(re.findall(r'\bid="([^"]+)"', text)) for name, text in pages.items()}
    problems = []
    for name, text in pages.items():
        for link in re.findall(r'\b(?:href|src)="([^"]+)"', text):
            if re.match(r"(https?:|mailto:)", link):
                continue
            target, _, anchor = link.partition("#")
            target = target or name
            if not (out / target).is_file():
                problems.append(f"{name}: missing file {link}")
            elif anchor and anchor not in anchors.get(target, set()):
                problems.append(f"{name}: no heading for {link}")
        for img in re.findall(r"<img\b[^>]*>", text):
            if " alt=" not in img:
                problems.append(f"{name}: picture without a text description: {img[:60]}")
    return problems


def practice_problems(app: pathlib.Path, expected: dict) -> list[str]:
    sys.path.insert(0, str(app / "backend"))
    import dispatch                       # the app's own scanner
    from flowio import extract_solution

    problems = []
    for name, want in expected.items():
        path = ROOT / name
        if path.suffix == ".zip":
            items = [(f["filename"], f["content"]) for f in extract_solution(path.read_bytes())["flows"]]
        else:
            items = [(path.name, json.loads(path.read_text(encoding="utf-8")))]
        found = {"High": 0, "Medium": 0, "Low": 0}
        for filename, content in items:
            for finding in dispatch.scan_any(filename, content)["findings"]:
                found[finding["severity"]] += 1
        if found != want:
            problems.append(f"{name}: the lessons promise {want} but the app now reports {found}")
    return problems


def fingerprint(path: pathlib.Path) -> str:
    return hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()[:16] if path.is_file() else "missing"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--app", help="the Falcon Scan app folder")
    ap.add_argument("--reviewed", action="store_true", help="record the app files as reviewed")
    a = ap.parse_args()
    problems = site_problems()
    if a.app:
        app = pathlib.Path(a.app).resolve()
        features = json.loads((ROOT / "features.json").read_text(encoding="utf-8"))
        problems += practice_problems(app, features["expected"])
        now = {f: fingerprint(app / f) for files in features["lessons"].values() for f in files}
        problems += [f"{f}: listed in features.json but not found in the app" for f, h in now.items() if h == "missing"]
        if a.reviewed:
            features["reviewed"] = dict(sorted(now.items()))
            (ROOT / "features.json").write_text(json.dumps(features, indent=2) + "\n", encoding="utf-8", newline="\n")
            print("recorded the current app files as reviewed")
        else:
            for lesson, files in features["lessons"].items():
                changed = [f for f in files if features["reviewed"].get(f) != now[f]]
                if changed:
                    problems.append(f"review lesson '{lesson}': changed in the app: {', '.join(changed)}")
    for p in problems:
        print("PROBLEM:", p)
    print("all checks passed" if not problems else f"{len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
