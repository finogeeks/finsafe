import importlib.util
from pathlib import Path
import tempfile
import unittest


SCRIPT_PATH = (
    Path(__file__).resolve().parent.parent
    / "skills"
    / "seo-geo-review"
    / "scripts"
    / "inspect_page.py"
)


def _load_inspector():
    spec = importlib.util.spec_from_file_location("seo_geo_inspect_page", SCRIPT_PATH)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class TestSeoGeoInspector(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.mod = _load_inspector()

    def test_markdown_inspection_detects_missing_entity_and_counts_structures(self) -> None:
        md = """---
title: DSH Desktop protection
description: Windows and Mac plugin guide.
---

# DSH Desktop protection

Windows and Mac use the same FinShield plugin.

## Install {#install}

```text
@finogeeks2026/finshield-dsh
```

| OS | Mechanism |
| --- | --- |
| Windows | AppContainer |

See [verification](../protection/verify.md) and [GitHub](https://github.com/finogeeks/finsafe).
"""
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "dsh.md"
            p.write_text(md, encoding="utf-8")
            report = self.mod.inspect_source(
                path=str(p),
                expect_terms=["DeepSeek Harness", "DSH", "sandbox"],
                base_host="finshield.finogeeks.club",
            )

        self.assertEqual(report["title"], "DSH Desktop protection")
        self.assertEqual(report["h1"], ["DSH Desktop protection"])
        self.assertEqual(report["h2"], ["Install"])
        self.assertEqual(report["table_count"], 1)
        self.assertEqual(report["code_block_count"], 1)
        self.assertEqual(report["link_summary"]["internal"], 1)
        self.assertEqual(report["link_summary"]["external"], 1)
        self.assertIn("term_absent_from_body:DeepSeek Harness", report["observable_flags"])
        self.assertIn("term_absent_from_body:sandbox", report["observable_flags"])
        self.assertNotIn("score", report)
        self.assertIn("Not an SEO/GEO score", report["scoring_disclaimer"])

    def test_html_inspection_extracts_head_canonical_and_excludes_aside(self) -> None:
        html = """<!doctype html>
<html lang="en">
<head>
  <title>Zero trust. Zero rewrites. Low latency. | FinShield Documentation</title>
  <meta name="description" content="OS-enforced agent sandboxing for Windows, macOS and Linux.">
  <link rel="canonical" href="https://finshield.finogeeks.club/en/">
  <link rel="alternate" hreflang="zh-CN" href="https://finshield.finogeeks.club/zh-CN/">
</head>
<body>
  <aside>
    <h2>Sidebar Navigation Heading</h2>
    <a href="/en/sidebar">Sidebar link</a>
  </aside>
  <main>
    <h1>Zero trust. Zero rewrites. Low latency.</h1>
    <p>Drop-in, OS-enforced agent sandbox for AI coding agents on Windows and macOS.</p>
    <h2>Keep your Agent</h2>
    <a href="/en/agents/dsh.html">DSH</a>
    <a href="https://safety.finaios.ai/">Safety Arena</a>
  </main>
</body>
</html>
"""
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "index.html"
            p.write_text(html, encoding="utf-8")
            report = self.mod.inspect_source(
                path=str(p),
                expect_terms=["sandbox", "AI agent"],
                base_host="finshield.finogeeks.club",
            )

        self.assertEqual(
            report["title"],
            "Zero trust. Zero rewrites. Low latency. | FinShield Documentation",
        )
        self.assertEqual(report["canonicals"], ["https://finshield.finogeeks.club/en/"])
        self.assertEqual(len(report["hreflangs"]), 1)
        self.assertIn("term_absent_from_title_and_h1:sandbox", report["observable_flags"])
        self.assertEqual(report["link_summary"]["internal"], 1)
        self.assertEqual(report["link_summary"]["external"], 1)
        self.assertEqual(report["h2"], ["Keep your Agent"])

    def test_html_missing_canonical_and_h1_are_flagged(self) -> None:
        html = "<html><head><title>Short</title></head><body><p>Hello world</p></body></html>"
        report = self.mod.evaluate_observations(
            self.mod.inspect_html(html, "inline.html"),
            expect_terms=[],
        )
        self.assertIn("missing_h1", report["observable_flags"])
        self.assertIn("missing_meta_description", report["observable_flags"])
        self.assertIn("missing_canonical", report["observable_flags"])

    def test_chinese_markdown_opening_slices_by_cjk_char_limit(self) -> None:
        body = "这是中文测试内容用于验证首段长度切分。" * 30
        md = f"# DSH 沙箱指南\n\n{body}\n"
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "zh.md"
            p.write_text(md, encoding="utf-8")
            report = self.mod.inspect_source(
                path=str(p),
                expect_terms=["DSH", "沙箱"],
            )
        self.assertLessEqual(len(report["opening_150_words"]), 300)
        self.assertTrue(report["entity_coverage"][0]["in_h1"])
        self.assertTrue(report["entity_coverage"][1]["in_h1"])


if __name__ == "__main__":
    unittest.main()
