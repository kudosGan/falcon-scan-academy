"""Practice projects for the chapters on web code in six languages and on containers, Kubernetes and cloud benchmarks.

The made-up source files are in tools/practice-src/ (copied from Falcon Scan's samples folder). Everything in them is fake.

    panda-test-web-<language>-risky.zip   deliberate mistakes
    panda-test-web-<language>-fixed.zip   the same project with each one corrected

Both use the same file names, so adding the fixed zip to the same application in Falcon Scan replaces the risky files and the next
scan shows what was fixed.
"""
import pathlib

SRC = pathlib.Path(__file__).resolve().parent / "practice-src"


def read(path: str) -> str:
    return (SRC / path).read_text(encoding="utf-8")


def tree(kind: str, folder: str, under: str = "") -> dict:
    """Every file of practice-src/<folder>/<kind>, keyed by its path below that folder."""
    base = SRC / folder / kind
    return {(under + str(p.relative_to(base))).replace("\\", "/"): p.read_text(encoding="utf-8") for p in sorted(base.rglob("*")) if p.is_file()}


def pick(kind: str, folder: str, names: list[str], under: str) -> dict:
    return {under + n: read(f"{folder}/{kind}/{n}") for n in names}


def build_languages(kind: str) -> dict[str, dict]:
    """One project per language group, keyed by the zip's short name."""
    return {
        "python": {**pick(kind, "python", ["app.py"], "shop/"), **pick(kind, "design", ["views.py"], "shop/")},
        "java": {**tree(kind, "java", "shop/"), **pick(kind, "design", ["AccountController.java"], "shop/src/main/java/com/pandatest/shop/")},
        "php": {**tree(kind, "php", "shop/"), **pick(kind, "design", ["account.php"], "shop/")},
        "go": {**pick(kind, "go", ["main.go"], "shop/"), **pick(kind, "design", ["account.go"], "shop/")},
        "node-dotnet": {**pick(kind, "javascript", ["app.js"], "shop/server/"), **pick(kind, "design", ["server.js"], "shop/server/"),
                        **tree(kind, "csharp", "shop/Api/"), **pick(kind, "design", ["Program.cs"], "shop/Api/")},
    }


def build_benchmarks(kind: str) -> dict:
    return {"docker/Dockerfile": read(f"containers/{kind}/Dockerfile"), "docker/docker-compose.yml": read(f"containers/{kind}/docker-compose.yml"),
            "k8s/panda-test-app.yaml": read(f"kubernetes/{kind}/panda-test-app.yaml"),
            "infra/aws.tf": read(f"cloud/{kind}/aws.tf"), "infra/azure.tf": read(f"cloud/{kind}/azure.tf"), "infra/main.bicep": read(f"cloud/{kind}/main.bicep")}


def build_rpa(kind: str) -> dict:
    """Single files for Automation Anywhere and Blue Prism, in the vendors' documented layout (made up)."""
    return {"panda-test-automation-anywhere-vendor.bot": read(f"rpa/{kind}/panda-test-aa-vendor.bot"),
            "panda-test-blue-prism-vendor.bpprocess": read(f"rpa/{kind}/panda-test-bp-vendor.bpprocess")}
