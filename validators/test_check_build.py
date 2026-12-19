"""Small build fixtures exercise both positive and negative CI checks."""

import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from check_build import check_html, check_pagefind, check_article_sitemap


class BuildChecks(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.dist = Path(temporary.name)

    def test_sitemap_article_date(self):
        url = "https://maternalguide.org/es/stage-1-before-pregnancy/checkup/"
        articles = {url: "2022-06-08"}
        file = self.dist / "sitemap-0.xml"

        def write(dates):
            entries = "".join(f"<url><loc>{url}</loc><lastmod>{d}</lastmod></url>" for d in dates)
            file.write_text(f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{entries}</urlset>',
                            encoding="utf-8")

        write(["2022-06-08T00:00:00.000Z"])
        check_article_sitemap(self.dist, articles)
        for dates in ([], [""], ["2022-06-07"], ["2022-06-08"] * 2, ["invalid"]):
            with self.subTest(dates=dates), self.assertRaises(ValueError):
                write(dates)
                check_article_sitemap(self.dist, articles)

    def test_json_ld(self):
        page = self.dist / "index.html"
        article = '<meta property="og:type" content="article">'
        script = '<script type="application/ld+json">{}</script>'
        page.write_text(article + script.format('{"@type": "MedicalWebPage", "inLanguage": "en-US"}'), encoding="utf-8")
        check_html(self.dist)
        for invalid in ("", "null", "{", '{"invalid":NaN}', '{"@type":"WebSite"}'):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                page.write_text(article + script.format(invalid), encoding="utf-8")
                check_html(self.dist)

    def test_spanish_language(self):
        page = self.dist / "es/index.html"
        page.parent.mkdir()
        for lang in ("es-US", "en-US", "es", None):
            data = {"@type": "MedicalWebPage"}
            if lang:
                data["inLanguage"] = lang
            page.write_text('<script type="application/ld+json">' +
                            json.dumps({"@graph": [data]}) + '</script>', encoding="utf-8")
            if lang == "es-US":
                check_html(self.dist)
            else:
                with self.assertRaisesRegex(ValueError, "es-US"):
                    check_html(self.dist)

    def test_case_sensitive_fragment(self):
        page = self.dist / "index.html"
        link = '<a href="?q=1#source-s1">[S1]</a><script type="application/ld+json">{"@type":"WebSite"}</script>'
        for ids in (["source-S1"], ["source-s1", "source-s1"]):
            page.write_text(link + "".join(f'<li id="{i}"></li>' for i in ids), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "fragment"):
                check_html(self.dist)
        page.write_text(link + '<li id="source-s1"></li>', encoding="utf-8")
        check_html(self.dist)

    def test_tool_must_be_in_stage_and_directory(self):
        tool = "/stage-2-pregnancy/tools/test/"
        for path in ["/tools/", "/stage-2-pregnancy/", tool]:
            page = self.dist / path.lstrip("/") / "index.html"
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_text('<script type="application/ld+json">{"@type":"WebPage"}</script>'
                            + f'<a href="{tool}">Menu only</a>', encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "missing tool"):
            check_html(self.dist)

    def test_pagefind(self):
        folder = self.dist / "pagefind"
        for name in ("pagefind.js", "pagefind.en_test.pf_meta", "index/en.pf_index",
                     "fragment/en.pf_fragment"):
            file = folder / name
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(b"test")
        manifest = folder / "pagefind-entry.json"
        manifest.write_text('{"languages":{"en":{"hash":"en_test","page_count":1}}}', encoding="utf-8")
        check_pagefind(folder)
        (folder / "index/en.pf_index").write_bytes(b"")
        with self.assertRaisesRegex(ValueError, "empty Pagefind"):
            check_pagefind(folder)
        manifest.write_text('{"languages":{}}', encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "no indexed languages"):
            check_pagefind(folder)
