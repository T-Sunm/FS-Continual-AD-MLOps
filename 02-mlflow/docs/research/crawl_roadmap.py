"""Run python crawl_roadmap.py [--limit N] [--refresh]. Requires requests."""
import argparse
import re
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urldefrag, urljoin, urlsplit

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

ROOT = Path(__file__).resolve().parent
LINK = re.compile(r"(?<!!)\[([^]]+)\]\((https?://[^\s)]+)\)")


def outline():
    pages = {}
    lines = []
    folder = "overview"
    for line in (ROOT / "sources.md").read_text(encoding="utf-8-sig").splitlines():
        if line.startswith("##"):
            folder = re.sub("[^a-z0-9]+", "-", line.lower()).strip("-") or "overview"
        for title, link in LINK.findall(line):
            url = urldefrag(link).url
            if url in pages:
                continue
            pages[url] = (Path("resources", folder), title)
        lines.append(line)
    return pages, lines


class Document(HTMLParser):
    """Extract Docusaurus articles and Sphinx API pages, including optional HTML end tags."""

    def __init__(self, url):
        super().__init__()
        self.url = url
        self.title = ""
        self.in_title = False
        self.parts = []
        self.root = None
        self.depth = 0
        self.skip = None
        self.pre = False
        self.row = None
        self.href = None

    def emit(self, text):
        if self.row:
            self.row[-1] += text.replace("\n", " ").replace("|", r"\|")
        else:
            self.parts.append(text)

    def finish_row(self):
        if self.row:
            self.parts.append("| " + " | ".join(c.strip() for c in self.row) + " |\n")
            if self.first:
                self.parts.append("|" + " --- |" * len(self.row) + "\n")
                self.first = False
        self.row = None

    def handle_starttag(self, tag, attrs):
        if tag == "title" and not self.root:
            self.in_title = True
        a = dict(attrs)
        if not self.root:
            # Databricks renders the headline separately from the article body.
            blog = urlsplit(self.url).hostname == "www.databricks.com"
            if (tag in ("article", "main") or a.get("role") == "main"
                    or (blog and "article--content" in a.get("class", "").split())):
                self.root = tag
                self.depth = 1
            elif blog and tag == "h1" and not self.parts:
                self.root = tag
                self.depth = 1
                self.emit("# ")
            return
        if tag == self.root:
            self.depth += 1
        if self.skip:
            return
        if tag in ("nav", "script", "style", "button", "footer", "svg") or (
            tag == "a" and {"hash-link", "headerlink"}.intersection(a.get("class", "").split())
        ):
            self.skip = tag
        elif tag == "br":
            self.emit("\n")
        elif tag == "pre":
            self.pre = True
            lang = re.search(r"language-([\w+-]+)", a.get("class", ""))
            self.emit("\n\n~~~" + (lang[1] if lang else "") + "\n")
        elif self.pre:
            return
        elif tag == "table":
            self.emit("\n\n")
            self.first = True
        elif tag == "tr":
            self.finish_row()
            self.row = []
        elif tag in ("th", "td") and self.row is not None:
            self.row.append("")
        elif re.fullmatch("h[1-6]", tag):
            self.emit("\n\n" + "#" * int(tag[1]) + " ")
        elif tag in ("p", "dt", "dd", "div", "ul", "ol"):
            self.emit("\n\n")
        elif tag == "li":
            self.emit("\n- ")
        elif tag == "code":
            self.emit("`")
        elif tag == "a" and a.get("href"):
            self.href = urljoin(self.url, a["href"])
            self.emit("[")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == self.root:
            self.depth -= 1
            if not self.depth:
                self.root = None
        if not self.root:
            return
        if self.skip:
            if self.skip == tag:
                self.skip = None
        elif tag == "pre":
            self.pre = False
            self.emit(("" if self.parts[-1].endswith("\n") else "\n") + "~~~\n\n")
        elif not self.pre:
            if tag == "table":
                self.finish_row()
                self.emit("\n")
            elif tag == "code":
                self.emit("`")
            elif tag == "a" and self.href:
                self.emit(f"]({self.href})")
                self.href = None
            elif tag in ("p", "dt", "dd") or re.fullmatch("h[1-6]", tag):
                self.emit("\n\n")

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.root and not self.skip:
            self.emit(data if self.pre else re.sub(r"\s+", " ", data))

    def markdown(self):
        chunks = re.split(r"(?ms)(^~~~[^\n]*\n.*?^~~~$)", "".join(self.parts))
        for i in range(0, len(chunks), 2):
            chunks[i] = re.sub(r"\n(?:[ \t]*\n)+", "\n\n", chunks[i])
        return "".join(chunks).strip()


def save(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".md.tmp")
    tmp.write_text(text + "\n", encoding="utf-8")
    tmp.replace(path)


def page_slug(body, title, label, url):
    heading = re.search(r"^# +(.+)$", body, re.M)
    fallback = Path(unquote(urlsplit(url).path)).stem
    for value in (heading[1] if heading else "", title, label, fallback):
        value = re.sub(r"\[([^]]+)\]\([^)]+\)", r"\1", value)
        value = re.sub(r"\s+\|\s+.*$|\s+[-–—]\s+MLflow(?: AI Platform)?$", "", value.strip(), flags=re.I)
        value = unicodedata.normalize("NFKD", value.lower().replace("đ", "d"))
        value = "".join(c for c in value if not unicodedata.combining(c))
        slug = re.sub(r"[\W_]+", "-", value)[:90].strip("-")
        if slug:
            return slug
    return "page"


def cache_by_url():
    cache = {}
    for path in (ROOT / "resources").rglob("*.md"):
        with path.open(encoding="utf-8") as stream:
            source = re.fullmatch(r"Source: <(.+)>", stream.readline().strip())
        if source:
            cache[source[1]] = path
    return cache


def destination(folder, slug, old):
    path = ROOT / folder / f"{slug}.md"
    number = 1
    while path != old and path.exists():
        number += 1
        path = ROOT / folder / f"{slug}-{number}.md"
    return path


def crawl(url, old, refresh):
    if not refresh and old and old.stat().st_size > 150:
        return old.read_text(encoding="utf-8"), "", "cached"
    retry = Retry(total=2, backoff_factor=1, status_forcelist=(429, 500, 502, 503, 504))
    with requests.Session() as session:
        session.mount("https://", HTTPAdapter(max_retries=retry))
        response = session.get(url, timeout=(8, 30))
        response.raise_for_status()
    doc = Document(response.url)
    doc.feed(response.content.decode("utf-8"))
    doc.close()
    body = doc.markdown()
    if len(body) < 100 or doc.pre:
        raise ValueError("Missing or incomplete documentation")
    stamp = datetime.now(timezone.utc).isoformat(timespec="seconds")
    return f"Source: <{url}>  \nRetrieved: {stamp}\n\n{body}", doc.title, "saved"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int)
    parser.add_argument("--refresh", action="store_true")
    args = parser.parse_args()
    pages, lines = outline()
    if not pages or (args.limit is not None and args.limit < 1):
        parser.error("Expected links and a positive limit")
    failed = set()
    cache = cache_by_url()
    paths = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        jobs = {url: pool.submit(crawl, url, cache.get(url), args.refresh)
                for url in list(pages)[:args.limit]}
        for url, job in jobs.items():
            try:
                content, title, status = job.result()
                folder, label = pages[url]
                old = cache.get(url)
                # Keep the original HTML title fallback when cached Markdown has no H1.
                if status == "cached" and not re.search(r"^# ", content, re.M):
                    slug = old.stem
                else:
                    slug = page_slug(content, title, label, url)
                path = destination(folder, slug, old)
                path.parent.mkdir(parents=True, exist_ok=True)
                if status == "saved":
                    save(path, content)
                    if old and old != path:
                        old.unlink()
                elif old != path:
                    old.rename(path)
                paths[url] = path.relative_to(ROOT)
                print(status, url)
            except (requests.RequestException, ValueError, OSError) as error:
                print("FAILED", url, error)
                failed.add(url)

    def local(match):
        title, link = match.groups()
        url = urldefrag(link).url
        if url not in jobs or url in failed:
            return match[0]
        return f"[{title}]({paths[url].as_posix()})"

    if args.limit is None:
        lines[0] = "# MLflow Research Index"
        save(ROOT / "index.md", LINK.sub(local, "\n".join(lines)))
    print(f"{len(jobs) - len(failed)}/{len(jobs)} ready")
    return int(bool(failed))


if __name__ == "__main__":
    raise SystemExit(main())
