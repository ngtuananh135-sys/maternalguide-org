"""Small build fixtures exercise both positive and negative CI checks."""

import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from check_build import check_html, check_pagefind


class BuildChecks(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.dist = Path(temporary.name)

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
