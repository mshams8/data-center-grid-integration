"""Compare the public landing page and citation with the PDF. Requires bs4 and pypdf."""
import json
from pathlib import Path
from urllib.parse import urljoin

from bs4 import BeautifulSoup
from pypdf import PdfReader
from page_metadata import sync

sync()
ROOT = Path(__file__).resolve().parents[2]
index = json.loads((ROOT / "agent-index.json").read_text(encoding="utf-8"))
edition = index["edition"]
citation_file = ROOT / "assets/citations" / f"book-{edition.replace('.', '-')}.json"
citation, = json.loads(citation_file.read_text(encoding="utf-8"))
page = BeautifulSoup((ROOT / "index.html").read_text(encoding="utf-8"), "html.parser")
book, = [entry for tag in page.find_all("script", type="application/ld+json")
         if (entry := json.loads(tag.string)).get("@type") == "Book"]
pdf = ROOT / "Data-Center-Grid-Integration.pdf"
page_count = len(PdfReader(pdf).pages)

assert book["numberOfPages"] == page_count, (book["numberOfPages"], page_count)
assert book["version"] == edition
assert book["bookEdition"] == citation["edition"]
assert book["name"] == citation["title"] == index["title"]
assert book["url"] == citation["URL"] == index["base_url"] == page.select_one('link[rel="canonical"]')["href"]
assert book["encoding"]["contentUrl"] == page.select_one('meta[name="citation_pdf_url"]')["content"] == urljoin(book["url"], pdf.name)
assert book['datePublished'] == index['datePublished']
assert book['creativeWorkStatus'].lower() == index['status'].lower()
if index["edition_doi"] is None:
    assert page.select_one('meta[name="citation_doi"]') is None and 'DOI' not in citation and 'identifier' not in book
else:
    assert page.select_one('meta[name="citation_doi"]')['content'] == citation['DOI'] == index['edition_doi']
    assert book['identifier'] == 'https://doi.org/' + citation['DOI']
print(f'Checked canonical URL, citation, status and {page_count} pages for {edition}.')
