"""The scheduled job may only ship a single tested, non-medical SEO delta."""
import unittest
from unittest.mock import patch

import release_guard as gate


HTML = ('<html><head><title>Good title</title><meta name="description" content="Our guide">'
        '<link rel="canonical" href="/page/"><script type="application/ld+json">{"citation":"source"}</script>'
        '</head><body><article>Statement [S1] <aside>Warning</aside>'
        '<section aria-labelledby="related-heading"><a href="/a/">A</a></section>'
        '</article></body></html>')


class ReleaseTests(unittest.TestCase):
    def change(self, old, new, path=gate.TITLE_DATA):
        return gate.compare({"/": gate.page_state(HTML)},
                            {"/": gate.page_state(HTML.replace(old, new))}, [path])

    def test_metadata_and_related_are_allowed(self):
        self.assertEqual(self.change("Good title", "Clear title"), ["/"])
        self.assertEqual(self.change("Our guide", "A clear description", "web/src/layouts/BaseLayout.astro"), ["/"])
        self.assertEqual(self.change("/a/", "/b/", gate.LINK_DATA), ["/"])
        gate.check_source(gate.LINK_DATA, "-  'item-a': 'b c | d',\n+  'item-a': 'b c e | d',")
        gate.check_source(gate.TITLE_DATA, '-  en: "Short title",\n+  en: "Another short title",')

    def test_medical_and_unrelated_deltas_fail(self):
        for old, new in (("Good title", "Dose 2 mg"), ("Good title", "Medically reviewed"),
                         ("[S1]", "[S2]"), ("Statement", "Edited"), ("Warning", ""),
                         ("canonical", "other"), ("source", "new source"), ("/a/", "/b/"),
                         ("<body>", "<body><script>change()</script>")):
            with self.subTest(old=old, new=new), self.assertRaises(ValueError):
                self.change(old, new)

    def test_scope_and_noop(self):
        for path in ["content/test.mdx", "evidence/s.json", "web/public/robots.txt",
                     "tools/seo/release_guard.py", "web/src/components/RedFlags.astro"]:
            with self.assertRaises(ValueError):
                self.change("Good title", "Clear title", path)
        with self.assertRaises(ValueError):
            gate.compare({"/": {}}, {}, [gate.TITLE_DATA])
        with self.assertRaises(ValueError):
            self.change("unused", "unused")
        with self.assertRaises(ValueError):
            gate.check_source(gate.LINK_DATA, "+  changeLogic();")

    def test_commit_must_have_exact_one_parent_and_only_allowed_files(self):
        with patch.object(gate, "git", return_value="base second"), self.assertRaises(ValueError):
            gate.check_commit("base", "head")
        with patch.object(gate, "git", side_effect=["base", gate.TITLE_DATA + "\ncontent/a.mdx"]), self.assertRaises(ValueError):
            gate.check_commit("base", "head")
        with patch.object(gate, "git", side_effect=["base", gate.TITLE_DATA, "", '+  es: "Título",']):
            self.assertEqual(gate.check_commit("base", "head"), [gate.TITLE_DATA])
