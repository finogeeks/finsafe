#!/usr/bin/env python3
"""Deterministic, non-scoring page inspector for the seo-geo-review skill.

Extracts observable metadata, heading structure, opening text, links, and
expected entity coverage from local Markdown/HTML files or a live URL.
Does not compute SEO/GEO scores or predict search rankings.
"""

from __future__ import annotations

import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from typing import Any
from urllib.parse import urlparse
from urllib.request import Request, urlopen


_CJK_RE = re.compile(r"[\u3400-\u9fff\uf900-\ufaff]")


def _collapse_ws(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _word_slice(text: str, word_limit: int = 150, cjk_char_limit: int = 300) -> str:
    cleaned = _collapse_ws(text)
    if not cleaned:
        return ""
    cjk_count = len(_CJK_RE.findall(cleaned))
    non_ws = len(re.sub(r"\s+", "", cleaned))
    if non_ws > 0 and (cjk_count / non_ws) >= 0.30:
        return cleaned[:cjk_char_limit]
    words = cleaned.split()
    return " ".join(words[:word_limit])


def _count_term(text: str, term: str) -> int:
    if not term:
        return 0
    escaped = re.escape(term)
    if re.match(r"^[A-Za-z0-9]", term) and re.search(r"[A-Za-z0-9]$", term):
        pattern = rf"(?<![A-Za-z0-9]){escaped}(?![A-Za-z0-9])"
    else:
        pattern = escaped
    return len(re.findall(pattern, text, flags=re.IGNORECASE))


class _HTMLInspector(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.in_title = False
        self.title_parts: list[str] = []
        self.meta_description: str | None = None
        self.canonicals: list[str] = []
        self.hreflangs: list[dict[str, str]] = []
        self.headings: list[dict[str, Any]] = []
        self._heading_level: int | None = None
        self._heading_parts: list[str] = []
        self._skip_depth = 0
        self._chrome_depth = 0
        self._in_main = False
        self._main_depth = 0
        self.body_text_parts: list[str] = []
        self.main_text_parts: list[str] = []
        self.body_headings: list[dict[str, Any]] = []
        self.main_headings: list[dict[str, Any]] = []
        self.links: list[dict[str, str]] = []
        self._current_link: dict[str, str] | None = None
        self._link_parts: list[str] = []
        self.table_count = 0
        self.code_block_count = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        t = tag.lower()
        if t in ("script", "style", "noscript", "svg"):
            self._skip_depth += 1
            return
        if self._skip_depth > 0:
            return
        if t in ("nav", "aside", "header", "footer"):
            self._chrome_depth += 1
        if t == "title" and not self.title_parts:
            self.in_title = True
        elif t == "meta":
            name = attr_map.get("name", "").lower()
            if name == "description" and self.meta_description is None:
                self.meta_description = _collapse_ws(attr_map.get("content", ""))
        elif t == "link":
            rel = {r.strip().lower() for r in attr_map.get("rel", "").split()}
            href = attr_map.get("href", "").strip()
            if "canonical" in rel and href:
                self.canonicals.append(href)
            if "alternate" in rel and attr_map.get("hreflang") and href:
                self.hreflangs.append({"hreflang": attr_map["hreflang"], "href": href})
        elif t in ("main", "article") and not self._in_main:
            self._in_main = True
            self._main_depth = 1
        elif self._in_main:
            self._main_depth += 1

        if t in ("h1", "h2", "h3") and self._chrome_depth == 0:
            self._heading_level = int(t[1])
            self._heading_parts = []
        elif t == "table" and self._chrome_depth == 0:
            self.table_count += 1
        elif t == "pre" and self._chrome_depth == 0:
            self.code_block_count += 1
        elif t == "a" and attr_map.get("href") and self._chrome_depth == 0:
            self._current_link = {"href": attr_map["href"].strip(), "text": ""}
            self._link_parts = []

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t in ("script", "style", "noscript", "svg"):
            if self._skip_depth > 0:
                self._skip_depth -= 1
            return
        if self._skip_depth > 0:
            return
        if t in ("nav", "aside", "header", "footer"):
            if self._chrome_depth > 0:
                self._chrome_depth -= 1
            return
        if t == "title":
            self.in_title = False
        elif t in ("h1", "h2", "h3") and self._heading_level == int(t[1]):
            text = _collapse_ws("".join(self._heading_parts)).rstrip("\u200b").strip()
            if text:
                entry = {"level": self._heading_level, "text": text}
                self.body_headings.append(entry)
                if self._in_main:
                    self.main_headings.append(entry)
            self._heading_level = None
            self._heading_parts = []
        elif t == "a" and self._current_link is not None:
            self._current_link["text"] = _collapse_ws("".join(self._link_parts))
            self.links.append(self._current_link)
            self._current_link = None
            self._link_parts = []

        if self._in_main:
            self._main_depth -= 1
            if self._main_depth <= 0:
                self._in_main = False
                self._main_depth = 0

    def handle_data(self, data: str) -> None:
        if self._skip_depth > 0:
            return
        if self.in_title:
            self.title_parts.append(data)
            return
        if self._chrome_depth > 0:
            return
        if self._heading_level is not None:
            self._heading_parts.append(data)
        if self._current_link is not None:
            self._link_parts.append(data)
        if data.strip():
            self.body_text_parts.append(data)
            if self._in_main:
                self.main_text_parts.append(data)


def inspect_markdown(content: str, source: str) -> dict[str, Any]:
    text = content.lstrip("\ufeff")
    frontmatter: dict[str, str] = {}
    body = text
    fm_match = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n", text, flags=re.S)
    if fm_match:
        for line in fm_match.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                frontmatter[k.strip()] = v.strip().strip('"').strip("'")
        body = text[fm_match.end() :]

    code_block_count = len(re.findall(r"(?m)^```", body)) // 2
    body_no_code = re.sub(r"```.*?```", " ", body, flags=re.S)

    headings: list[dict[str, Any]] = []
    for m in re.finditer(r"(?m)^(#{1,3})\s+(.+?)\s*$", body_no_code):
        heading_text = re.sub(r"\s*\{#[^}]+\}\s*$", "", m.group(2)).strip()
        headings.append({"level": len(m.group(1)), "text": heading_text})

    # Count Markdown tables by separator lines (| --- |)
    table_count = len(re.findall(r"(?m)^\|\s*:?-{3,}:?\s*\|", body_no_code))

    links: list[dict[str, str]] = []
    for m in re.finditer(r"(?<!\!)\[([^\]]+)\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)", body_no_code):
        links.append({"text": _collapse_ws(m.group(1)), "href": m.group(2).strip()})
    for m in re.finditer(r"<a\s+[^>]*href=[\"']([^\"']+)[\"'][^>]*>(.*?)</a>", body_no_code, flags=re.I | re.S):
        links.append({"text": _collapse_ws(re.sub(r"<[^>]+>", "", m.group(2))), "href": m.group(1).strip()})

    # Plain prose extraction for opening and entity checks
    plain = re.sub(r"<[^>]+>", " ", body_no_code)
    plain = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", plain)
    plain = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", plain)
    plain = re.sub(r"(?m)^#{1,6}\s+", "", plain)
    plain = re.sub(r"\{#[^}]+\}", " ", plain)
    plain = re.sub(r"[*_`>|]", " ", plain)
    plain = _collapse_ws(plain)

    h1s = [h["text"] for h in headings if h["level"] == 1]
    title = frontmatter.get("title") or (h1s[0] if h1s else None)
    description = frontmatter.get("description")

    return {
        "source": source,
        "format": "markdown",
        "title": title,
        "meta_description": description,
        "canonicals": [],
        "hreflangs": [],
        "h1": h1s,
        "h2": [h["text"] for h in headings if h["level"] == 2],
        "headings": headings,
        "word_count": len(plain.split()) if plain else 0,
        "char_count": len(plain),
        "opening_150_words": _word_slice(plain, 150),
        "table_count": table_count,
        "code_block_count": code_block_count,
        "links": links,
        "_plain_text": plain,
    }


def inspect_html(content: str, source: str) -> dict[str, Any]:
    parser = _HTMLInspector()
    parser.feed(content)
    title = _collapse_ws("".join(parser.title_parts)) or None
    plain = _collapse_ws(" ".join(parser.main_text_parts or parser.body_text_parts))
    headings = parser.main_headings or parser.body_headings
    h1s = [h["text"] for h in headings if h["level"] == 1]
    return {
        "source": source,
        "format": "html",
        "title": title,
        "meta_description": parser.meta_description,
        "canonicals": parser.canonicals,
        "hreflangs": parser.hreflangs,
        "h1": h1s,
        "h2": [h["text"] for h in headings if h["level"] == 2],
        "headings": headings,
        "word_count": len(plain.split()) if plain else 0,
        "char_count": len(plain),
        "opening_150_words": _word_slice(plain, 150),
        "table_count": parser.table_count,
        "code_block_count": parser.code_block_count,
        "links": parser.links,
        "_plain_text": plain,
    }


def _classify_links(links: list[dict[str, str]], base_host: str | None = None) -> dict[str, int]:
    internal = 0
    external = 0
    anchor_only = 0
    for item in links:
        href = item["href"]
        if href.startswith("#"):
            anchor_only += 1
        elif href.startswith(("http://", "https://")):
            host = urlparse(href).netloc.lower()
            if base_host and host == base_host.lower():
                internal += 1
            else:
                external += 1
        elif href.startswith("mailto:"):
            external += 1
        else:
            internal += 1
    return {"total": len(links), "internal": internal, "external": external, "anchor_only": anchor_only}


def evaluate_observations(
    record: dict[str, Any],
    expect_terms: list[str],
    base_host: str | None = None,
) -> dict[str, Any]:
    plain = record.pop("_plain_text", "")
    title = record.get("title") or ""
    desc = record.get("meta_description") or ""
    h1_text = " ".join(record.get("h1") or [])
    opening = record.get("opening_150_words") or ""

    entity_coverage: list[dict[str, Any]] = []
    for term in expect_terms:
        entity_coverage.append(
            {
                "term": term,
                "in_title": _count_term(title, term) > 0,
                "in_h1": _count_term(h1_text, term) > 0,
                "in_meta_description": _count_term(desc, term) > 0,
                "in_opening_150_words": _count_term(opening, term) > 0,
                "body_count": _count_term(plain, term),
            }
        )

    flags: list[str] = []
    if not record.get("h1"):
        flags.append("missing_h1")
    elif len(record["h1"]) > 1:
        flags.append("multiple_h1")
    if not title:
        flags.append("missing_title")
    elif len(title) > 65:
        flags.append("title_over_65_chars")
    if not desc:
        flags.append("missing_meta_description")
    elif len(desc) > 165:
        flags.append("meta_description_over_165_chars")
    if record["format"] == "html" and not record.get("canonicals"):
        flags.append("missing_canonical")

    for cov in entity_coverage:
        if cov["body_count"] == 0:
            flags.append(f"term_absent_from_body:{cov['term']}")
        elif not cov["in_title"] and not cov["in_h1"]:
            flags.append(f"term_absent_from_title_and_h1:{cov['term']}")

    record["link_summary"] = _classify_links(record.get("links") or [], base_host=base_host)
    record["entity_coverage"] = entity_coverage
    record["observable_flags"] = flags
    record["scoring_disclaimer"] = (
        "Deterministic structural and entity observations only. "
        "Not an SEO/GEO score or Google ranking prediction."
    )
    return record


def inspect_source(
    *,
    path: str | None = None,
    url: str | None = None,
    expect_terms: list[str] | None = None,
    base_host: str | None = None,
) -> dict[str, Any]:
    if bool(path) == bool(url):
        raise ValueError("Provide exactly one of path or url.")
    if path:
        file_path = Path(path)
        raw = file_path.read_text(encoding="utf-8")
        if file_path.suffix.lower() in (".html", ".htm"):
            record = inspect_html(raw, str(file_path))
        else:
            record = inspect_markdown(raw, str(file_path))
        inferred_host = base_host
    else:
        assert url is not None
        req = Request(url, headers={"User-Agent": "FinShield-SEO-GEO-Inspector/1.0"})
        with urlopen(req, timeout=20) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            ctype = resp.headers.get("Content-Type", "").lower()
        inferred_host = base_host or urlparse(url).netloc
        if url.lower().endswith(".md") or "text/markdown" in ctype:
            record = inspect_markdown(raw, url)
        else:
            record = inspect_html(raw, url)

    return evaluate_observations(record, expect_terms or [], base_host=inferred_host)


def _format_text(report: dict[str, Any]) -> str:
    lines = [
        f"Source: {report['source']} ({report['format']})",
        f"Title ({len(report['title'] or '')} chars): {report['title'] or '[missing]'}",
        f"Meta description ({len(report['meta_description'] or '')} chars): {report['meta_description'] or '[missing]'}",
        f"H1 ({len(report['h1'])}): {', '.join(report['h1']) or '[missing]'}",
        f"H2 ({len(report['h2'])}): {', '.join(report['h2']) or '[none]'}",
        f"Canonicals: {', '.join(report['canonicals']) or '[none]'}",
        f"Size: {report['word_count']} words, {report['char_count']} chars, {report['table_count']} tables, {report['code_block_count']} code blocks",
        f"Links: total={report['link_summary']['total']}, internal={report['link_summary']['internal']}, external={report['link_summary']['external']}, anchor={report['link_summary']['anchor_only']}",
        f"Opening (150 words): {report['opening_150_words']}",
    ]
    if report["entity_coverage"]:
        lines.append("Entity coverage:")
        for cov in report["entity_coverage"]:
            lines.append(
                f"  - {cov['term']}: body={cov['body_count']}, title={cov['in_title']}, "
                f"h1={cov['in_h1']}, meta={cov['in_meta_description']}, opening={cov['in_opening_150_words']}"
            )
    lines.append(f"Observable flags: {', '.join(report['observable_flags']) or 'none'}")
    lines.append(f"Note: {report['scoring_disclaimer']}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Inspect observable SEO/GEO structure and entity coverage without fake ranking scores."
    )
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--path", help="Local Markdown or HTML file path")
    group.add_argument("--url", help="Live HTTP(S) page or Markdown URL")
    parser.add_argument(
        "--expect-term",
        action="append",
        default=[],
        help="Expected product, Agent, or category term to check (repeatable)",
    )
    parser.add_argument("--base-host", help="Host name treated as internal for link counts")
    parser.add_argument("--json", action="store_true", help="Output JSON")
    args = parser.parse_args(argv)

    report = inspect_source(
        path=args.path,
        url=args.url,
        expect_terms=args.expect_term,
        base_host=args.base_host,
    )
    if args.json:
        # Omit raw link list unless inspected programmatically? Keep full JSON for deterministic auditing.
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(_format_text(report))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
