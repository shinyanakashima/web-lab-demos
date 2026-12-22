"""Check the Pages artifact without downloading or executing external scripts."""
from html.parser import HTMLParser
from pathlib import Path
import json
import subprocess
from urllib.parse import unquote, urlsplit

root = Path("docs").resolve()


def local(page, value):
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path:
        return
    dest = (page.parent / unquote(url.path)).resolve()
    dest.relative_to(root)
    if dest.is_dir():
        dest /= "index.html"
    if not dest.is_file():
        raise ValueError(f"{page}: missing {value}")


def syntax(path, source, module):
    mode = "module" if module else "commonjs"
    proc = subprocess.run(["node", "--check", "--input-type=" + mode],
                          input=source.encode("utf8"), stderr=subprocess.PIPE)
    if proc.returncode:
        raise ValueError(f"{path}: {proc.stderr.decode('utf8', errors='replace')[:900]}")


class Page(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.page = page
        self.kind = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ("href", "src"):
            if attrs.get(key):
                local(self.page, attrs[key])
        if tag == "script" and "src" not in attrs:
            self.kind = attrs.get("type", "")

    def handle_endtag(self, tag):
        if tag == "script":
            self.kind = None

    def handle_data(self, data):
        if self.kind in ("", "text/javascript", "application/javascript", "module"):
            syntax(self.page, data, self.kind == "module")
        if self.kind == "importmap":
            for value in json.loads(data)["imports"].values():
                local(self.page, value)


pages = list(root.rglob("*.html"))
if not (root / "index.html").is_file():
    raise ValueError("Missing home page")
for page in pages:
    parser = Page(page)
    parser.feed(page.read_text(encoding="utf-8-sig"))
    parser.close()
scripts = list(root.rglob("*.js"))
for path in scripts:
    syntax(path, path.read_text(encoding="utf-8-sig"), path.name != "gpuinfo.js")
for path in root.rglob("*.json"):
    json.loads(path.read_text(encoding="utf-8-sig"))
for asset in ("UI/bezier/input.json", "IFC/ifcloader-demo-three/pavilion.ifc",
              "IFC/ifcloader-demo-three/js/three/examples/jsm/loaders/ifc/web-ifc.wasm"):
    local(root / "index.html", asset)
print(f"Checked {len(pages)} HTML pages and {len(scripts)} JavaScript files.")
