"""Restore page copy after HTML generation. Check by default, use --write before packaging."""
import argparse
from html import escape
import json
from pathlib import Path
import re
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[2]
COPY = json.loads(Path(__file__).with_name("page_metadata.json").read_text("utf-8"))
META = re.compile(r'<meta\b[^>]*\b(?:name|property)="(description|og:description|twitter:description)"[^>]*>')
CONTENT = re.compile(r'\bcontent="[^"]*"')
VIEWPORT = re.compile(r'<meta\b[^>]*\bname="viewport"[^>]*>')
OLD_NOTE = re.compile(r'\s*<p>The site counts page views, course starts, first experiment interactions and lesson completions\. These counts exclude your answers, drafts and feedback text\.</p>')
PRIVACY = re.compile(r'The online edition uses <a href="https://umami\.is/privacy">Umami</a> [^<]*?(?= The downloadable edition works offline)')


def describe(source, text):
    content = 'content="' + escape(text, quote=True) + '"'
    tags = META.findall(source)
    if len(tags) != len(set(tags)):
        raise ValueError("Duplicate description tags")

    def update(match):
        tag, count = CONTENT.subn(lambda _: content, match[0])
        if count != 1:
            raise ValueError("Expected one content attribute")
        return tag

    source = META.sub(update, source)
    if "description" not in tags:
        def insert(viewport):
            tag = (f'<meta {content} name="description"/>' if viewport[0].endswith("/>")
                   else f'<meta name="description" {content}>')
            return viewport[0] + tag
        source, count = VIEWPORT.subn(insert, source)
        if count != 1:
            raise ValueError("Expected one viewport tag")
    return source


def privacy(source):
    source, count = PRIVACY.subn(lambda _: COPY["privacy"], source)
    if count != 1:
        raise ValueError("Expected one privacy note before the offline statement")
    return OLD_NOTE.sub("", source)


def sync(write=False):
    descriptions = COPY["descriptions"]
    if len(set(descriptions.values())) != len(descriptions):
        raise ValueError("Descriptions must be unique")
    changes = {}
    for rel in [*descriptions, "index.html", "course/index.html"]:
        path = ROOT / rel
        # Byte I/O preserves any existing UTF-8 BOM and line endings.
        source = path.read_bytes().decode("utf-8")
        try:
            updated = describe(source, descriptions[rel]) if rel in descriptions else privacy(source)
        except ValueError as error:
            raise ValueError(f"{rel}: {error}") from error
        if updated != source:
            changes[path] = updated
    if changes and not write:
        raise SystemExit("Run python .github/scripts/page_metadata.py --write before packaging. "
                         "Stale pages: " + ", ".join(str(p.relative_to(ROOT)) for p in changes))
    for path, updated in changes.items():
        path.write_bytes(updated.encode("utf-8"))
    if not write:
        with ZipFile(ROOT / "course/capstone-data/reference-solution.zip") as archive:
            solution = archive.read("solution.html").decode("utf-8")
        if describe(solution, descriptions["course/capstone-data/solution.html"]) != solution:
            raise SystemExit("Rebuild the capstone with python course/capstone-data/build_assets.py")
    print(f"Checked {len(descriptions)} page descriptions and two privacy notices. Updated {len(changes)}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    sync(parser.parse_args().write)
