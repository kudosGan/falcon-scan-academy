"""Checks the tutorial before it is published. Run "npm run build" as well: it type-checks the components.

    python tools/check.py                              the lessons: every chapter has its page, every picture, download and
                                                       section link exists, and every .tsx component has its .css file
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

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "src"


def read(path: pathlib.Path) -> str:
    return path.read_text(encoding="utf-8")


def site_problems() -> list[str]:
    problems = []
    chapters = read(SRC / "data" / "chapters.ts")
    ready = re.findall(r'chapter\("([^"]+)",[^\n]*?, true(?:, "[^"]*")?\)', chapters)
    registry = dict(re.findall(r'"([^"]+)": (\w+),', read(SRC / "lessons" / "index.ts")))
    problems += [f"chapter '{slug}' is marked ready but has no lesson in src/lessons/index.ts" for slug in ready if slug not in registry]
    problems += [f"lesson '{slug}' is registered but its chapter is not marked ready" for slug in registry if slug not in ready]
    for slug, name in registry.items():
        file = SRC / "lessons" / f"{name}.tsx"
        if not file.is_file():
            problems.append(f"missing {file.name}")
            continue
        text = read(file)
        ids = set(re.findall(r'<Heading id="([^"]+)"', text))
        problems += [f"{file.name}: no heading for section '{x}'" for x in re.findall(r'<SectionLink section="([^"]+)"', text) if x not in ids]
        problems += [f"{file.name}: missing picture {x}" for x in re.findall(r'<Figure image="([^"]+)"', text) if not (ROOT / "public" / "img" / x).is_file()]
        problems += [f"{file.name}: missing download {x}" for x in re.findall(r'file: "([^"]+)"', text) if not (ROOT / "public" / "practice" / x).is_file()]
    quizzes = read(SRC / "data" / "quizzes.ts")
    blocks = dict(re.findall(r'^  "([^"]+)": \[\n(.*?)\n  \],', quizzes, re.S | re.M))
    for slug in registry:
        asked = len(re.findall(r"^    q\(", blocks.get(slug, ""), re.M))
        if asked != 3:
            problems.append(f"lesson '{slug}' needs a quiz of 3 questions in src/data/quizzes.ts, found {asked}")
    for tsx in list((SRC / "components").glob("*.tsx")) + list((SRC / "pages").glob("*.tsx")):
        css = tsx.with_suffix(".css")
        if not css.is_file() or f'import "./{css.name}";' not in read(tsx):
            problems.append(f"{tsx.name}: its own {css.name} is missing or not imported")
    return problems


def practice_problems(app: pathlib.Path, expected: dict) -> list[str]:
    sys.path.insert(0, str(app / "backend"))
    import dispatch                       # the app's own scanner
    from flowio import extract_solution

    problems = []
    for name, want in expected.items():
        path = ROOT / "public" / name
        if "panda-test-web-" in path.name:                       # a project's source code is read the way the web scan reads it
            import webscan
            items = [(f["filename"], f["content"]) for f in webscan.read_project_zip(path.name, path.read_bytes())["flows"]]
        elif path.suffix == ".zip":
            items = [(f["filename"], f["content"]) for f in extract_solution(path.read_bytes())["flows"]]
        elif path.suffix in (".bot", ".bpprocess"):
            items = [(path.name, dispatch.wrap_text(path.name, path.read_text(encoding="utf-8")))]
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
