"""Create a standalone Space using only public aggregate data."""
import base64
import hashlib
import html
import re

if __package__:
    from . import build_site as site
else:
    import build_site as site


def b64(data):
    return base64.b64encode(data).decode("ascii")


def graphic(name):
    site.require(name in site.IMAGES, "Unexpected graphic")
    mime = "image/svg+xml" if name.endswith(".svg") else "image/png"
    return f"data:{mime};base64," + b64(site.read("assets/" + name))


def template(name):
    page = site.text(name)
    fragment = page[page.index('<header id="head">'):page.index("<script ")]
    return re.sub(r'src="(?:../../)?assets/([\w.-]+)"',
                  lambda m: 'src="' + graphic(m[1]) + '"', fragment)


def standalone():
    modules = site.scripts(site.browser_data(*site.load()))
    code = "\n;\n".join(modules[name] for name in site.MODULES)
    script = site.fill(site.text("space.js"), "// __SITE_CODE__", code)
    site.require("</script" not in script.lower(), "Invalid script content")
    script_hash = b64(hashlib.sha256(script.encode()).digest())
    policy = (f"default-src 'none'; img-src data:; script-src 'sha256-{script_hash}'; "
              "style-src 'unsafe-inline'; font-src data:; connect-src 'none'; "
              "base-uri 'none'; form-action 'none'")
    css = [site.text("assets/" + name) for name in site.STYLES]
    site.require(not any("</style" in value.lower() for value in css), "Invalid style content")
    notices = "\n\n".join(site.text("assets/" + name) for name in site.NOTICES)
    header = site.text("index.html").split('<meta http-equiv="Content-Security-Policy"')[0]
    return (header + f'''<meta http-equiv="Content-Security-Policy" content="{policy}">
<title>Cyber-Jev-Bench</title>
<link rel="icon" href="{graphic("mark.svg")}">
<style>{css[0]}</style>
<style id="homeStyle">{css[1]}</style>
<style id="modelStyle" media="not all">{css[2]}</style>
<style>{css[3]}</style>
<template id="homeTemplate">{template("index.html")}</template>
<template id="modelTemplate">{template("profile.html")}</template>
<template id="projectLicense"><pre>MIT applies to the original code and documentation only.
Leaderboard data, brand assets and third-party resources are excluded.

{html.escape(site.project_license().decode("utf-8"))}</pre></template>
<template id="thirdPartyNotices"><pre>{html.escape(notices)}</pre></template>
</head>
<body><script>{script}</script></body></html>
''').encode("utf-8")


def space():
    """Build a self-contained static app and its Space card without network access."""
    yield "index.html", standalone()
    card = site.ROOT / "hub/space/README.md"
    site.require(card.is_file() and not card.is_symlink(), "Expected a regular Space card")
    yield "README.md", card.read_bytes()


if __name__ == "__main__":
    site.build(space, "dist/space")
