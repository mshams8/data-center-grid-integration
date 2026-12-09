"""Refresh a public, scoped source register from the manuscript's exported verification CSV.

A transport success confirms access only. A cached source hash or topical manual review
has its own column. The original register's verification dates and scopes remain intact.
"""
import argparse
import csv
import hashlib
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

import requests


def check(row):
    candidates = [s.strip() for k in ("Evidence URL", "Cited URL") for s in row[k].split("|")]
    candidates = list(dict.fromkeys(url for url in candidates if url.startswith(("https://","http://"))))
    attempts = []
    for target in candidates:
        outcome = get_source(target)
        attempts.append(f"{outcome[0]} {target}")
        if outcome[0].startswith("200"):
            break
    else:
        if not candidates:
            return ("No public URL", "", "", "", "")
    return (*outcome, " | ".join(attempts))


def get_source(target):
    checked = date.today().isoformat()
    try:
        with requests.get(target, stream=True, timeout=(6, 10), headers={"User-Agent": "Mozilla/5.0 (educational reference check)"}) as response:
            content_type = response.headers.get("Content-Type", "").split(";")[0]
            code = response.status_code
            if code != 200:
                return str(code), content_type, "", checked
            digest = hashlib.sha256()
            first = b""
            size = 0
            for chunk in response.iter_content(65536):
                if not first:
                    first = chunk[:5]
                size += len(chunk)
                if size > 35000000:
                    return "200; larger than 35 MB", content_type, "", checked
                digest.update(chunk)
            if first == b"%PDF-":
                return "200 PDF", content_type, digest.hexdigest(), checked
            return "200 landing page or non-PDF file", content_type, "", checked
    except requests.RequestException as error:
        return type(error).__name__, "", "", checked


def public(value):
    # Omit any local paths or email, including any internal notes after a public URL.
    if re.search(r"(?:^|\s)[A-Za-z]:[\\/]|@|file://", value):
        return ""
    return value


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source", type=Path)
    ap.add_argument("output", type=Path)
    args = ap.parse_args()
    with args.source.open(encoding="utf-8-sig") as source:
        rows = list(csv.DictReader(source))
    fields = ["Number", "Source key", "Bibliography", "Original check", "Scope", "Source locator",
              "Public citation", "Public evidence", "Original verification date", "Original evidence SHA256",
              "Retrieval result", "Media type", "Retrieved PDF SHA256", "Retrieval date", "Original PDF match", "Attempts and target URLs"]
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=12) as pool, args.output.open("w", encoding="utf-8", newline="") as out:
        writer = csv.writer(out)
        writer.writerow(fields)
        for row, result in zip(rows, pool.map(check, rows)):
            status, media, sha, checked, attempts = result
            expected = row["Evidence copy SHA-256"].strip().lower()
            match = ("yes" if sha == expected else "different artifact; compare versions") if sha and expected and len(expected) == 64 else ""
            original = [public(row[k]) for k in ("Current reference", "Persistent source key", "Bibliography as printed",
                        "Evidence status", "Scope checked", "Source locator", "Cited URL", "Evidence URL", "Evidence checked", "Evidence copy SHA-256")]
            writer.writerow(original + [status, media, sha, checked, match, attempts])


if __name__ == "__main__":
    main()
