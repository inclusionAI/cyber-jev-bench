"""Render a portable static website from the reviewed aggregate tables."""
import argparse
import html
import json
from pathlib import Path

if __package__:
    from .snapshot import ROOT, browser_data, load, require
else:
    from snapshot import ROOT, browser_data, load, require

WEB = ROOT / "web"
PROJECT_SCOPE = (
    "The MIT + NO CLAUDE license (MITNC-1.0) covers project source code, documentation, "
    "and published leaderboard aggregate results, including copies embedded in the website. "
    "This release grants no separate license for brand assets. "
    "Fonts and third-party icons retain their own licenses."
)
NOTICES = (
    "geistmono-OFL.txt", "hanken-grotesk-OFL.txt", "intertight-OFL.txt",
    "newsreader-OFL.txt", "lucide-license.txt",
)
IMAGES = ("ant.png", "github-black.svg", "github-white.svg", "huggingface.svg", "mark.svg")
STYLES = ("core.css", "home.css", "profile.css", "lab.css")
MODULES = ("core.js", "changes.js", "home.js", "profile.js", "lab.js")
ASSETS = NOTICES + IMAGES + STYLES + MODULES + ("routes.js",)


def read(name):
    path = WEB / name
    require(path.is_file() and not path.is_symlink(), f"Invalid web file: {name}")
    return path.read_bytes()


def text(name):
    return read(name).decode("utf-8")


def fill(source, token, value):
    require(source.count(token) == 1, f"Expected one placeholder: {token}")
    return source.replace(token, value)


def scripts(data):
    # Keep the browser projection narrow even if the source schema expands.
    for track in data.values():
        for model in track["models"]:
            require(set(model["metrics"]) == {"public"} and "acc" not in model,
                    "Unexpected raw accuracy field in browser data")
    raw = json.dumps(data, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
    js = {name: text("assets/" + name) for name in MODULES}
    js["core.js"] = f"/* {PROJECT_SCOPE} */\n" + js["core.js"]
    js["core.js"] = fill(js["core.js"], "/*__PUBLIC_SNAPSHOT__*/",
                         "const DATA=" + raw.replace("<", r"\u003c") + ";")
    return js


def project_license():
    path = ROOT / "LICENSE"
    require(path.is_file() and not path.is_symlink(), "Expected project LICENSE")
    return path.read_bytes()


def public_site():
    data = browser_data(*load())
    yield "index.html", read("index.html")
    yield "LICENSE", project_license()
    js = scripts(data)
    for name in ASSETS:
        content = js[name].encode() if name in js else read("assets/" + name)
        yield "assets/" + name, content
    template = text("profile.html")
    for mode, board in data.items():
        for model in board["models"]:
            page = fill(template, "__MODEL_MODE__", mode)
            page = fill(page, "__MODEL_ID__", model["id"])
            page = fill(page, "__MODEL_NAME__", html.escape(model["name"]))
            yield f"models/{mode}/{model['id']}.html", page.encode()


def write_output(out, files):
    """Do not mix a fresh build with stale files from an older export."""
    if out.is_symlink() or (out.exists() and (not out.is_dir() or any(out.iterdir()))):
        raise ValueError("Choose a new or empty output directory")
    contents = list(files)
    out.mkdir(parents=True, exist_ok=True)
    for name, value in contents:
        target = out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open("xb") as f:
            f.write(value)
    print(f"Built {len(contents)} files in {out}")


def build(files, default):
    parser = argparse.ArgumentParser(description=files.__doc__)
    parser.add_argument("--out", type=Path, default=Path(default))
    args = parser.parse_args()
    try:
        write_output(args.out, files())
    except (KeyError, ValueError, OSError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    build(public_site, "dist/site")
