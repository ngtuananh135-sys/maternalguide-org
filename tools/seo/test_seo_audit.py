from contextlib import redirect_stdout
import io
import json
from pathlib import Path
import sqlite3
import tempfile
import unittest

import gsc_ingest
import seo_audit as seo
from seo_diff_guard import check


class AuditTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.r = dict(errors=[], warnings=[])

    def write(self, name, text):
        path = self.root / name
        path.parent.mkdir(exist_ok=True, parents=True)
        path.write_text(text, encoding="utf-8")
        return path

    def test_technical(self):
        html = '<html lang="fr"><title>Same</title><meta name="description" content="Same"><img src="/lost.png">'
        pages = {k: seo.Page(k, html) for k in ["/", "/b/"]}
        seo.technical(pages, set(), self.root, self.r)
        for msg in ["duplicate title", "duplicate description", "html lang", "canonical",
                    "og:url", "broken asset", "robots.txt", "sitemap-index.xml", "404.html"]:
            self.assertIn(msg, str(self.r))
        english = {"/": seo.Page("/", html.replace('lang="fr"', 'lang="en-US"'))}
        result = dict(errors=[], warnings=[])
        seo.technical(english, set(), self.root, result)
        self.assertNotIn("html lang", str(result))

    def test_spanish_pages(self):
        html = ('<html lang="es-US"><title>Same</title><meta name="description" content="Same">'
                '<link rel="alternate" hreflang="es-US" href="https://maternalguide.org/es/">')
        pages = {"/": seo.Page("/", html.replace('lang="es-US"', 'lang="en-US"', 1)),
                 "/es/": seo.Page("/es/", html)}
        seo.technical(pages, set(), self.root, self.r)
        for term in ("duplicate", "html lang", "hreflang"):
            self.assertNotIn(term, str(self.r))
        pages["/es/"] = seo.Page("/es/", html.replace("es-US", "en-US"))
        seo.technical(pages, set(), self.root, self.r)
        for term in ("html lang", "hreflang"):
            self.assertIn(term, str(self.r))
        file = self.write("es/stage-1/test.mdx", "---\nnext_review_due: 2099-01-01\n---\n¿Qué debo hacer?")
        seo.onpage({}, self.root, self.r)
        self.assertEqual(self.r["words_per_sentence"][file.as_posix()], 3)

    def test_spanish_guard(self):
        path = "content/es/stage-1/example.mdx"
        header = f"--- a/{path}\n+++ b/{path}\n@@ -8 +8 @@\n"
        for old, new in [("## Señales de alerta", "## Ayuda"), ("Leer [S1]", "Leer"),
                         ("dos días", "tres días"), ("2 días", "2 semanas"), ("2 días", "3 días"),
                         ("Más", "[Más](https://bad.invalid/)")]:
            with self.subTest(old=old, new=new):
                self.assertTrue(check(header + f"-{old}\n+{new}\n"))
        self.assertFalse(check(header + "-## Señales de alerta\n+## Cuándo hablar con un médico\n"))

    def test_updates_are_not_guides(self):
        article = {"@type": "NewsArticle", "headline": "Update", "url": "https://maternalguide.org/updates/test/",
                   "datePublished": "2026-12-01", "dateModified": "2026-12-02", "citation": ["source"]}
        graph = {"@context": "https://schema.org", "@graph": [
            article, {"@type": "BreadcrumbList", "itemListElement": [{"position": 1}]}]}

        def check_news():
            p = seo.Page("/updates/test/", '<meta property="og:type" content="article"><h1>News</h1>'
                         f'<script type="application/ld+json">{json.dumps(graph)}</script>')
            self.assertFalse(p.guide)
            seo.schema({p.path: p}, self.r)
            seo.onpage({p.path: p}, self.root, self.r)

        self.write("updates/test.mdx", "---\npublished_date: 2026-12-01\nlast_verified: 2026-12-02\n---\nNews")
        check_news()
        self.assertFalse(self.r["errors"])
        del article["datePublished"]
        check_news()
        self.assertIn("datePublished", str(self.r["errors"]))

    def test_depth_does_not_use_the_language_switch(self):
        pages = {p: seo.Page(p, t) for p, t in {
            "/": '<a href="/es/">ES</a>', "/es/": '<a href="news/">Noticias</a>',
            "/es/news/": '<a href="/news/">EN</a>', "/news/": "News"}.items()}
        seo.links(pages, *seo.graph(pages, set(), self.r), self.r)
        self.assertEqual(self.r["pages"]["/es/news/"]["depth"], 1)
        self.assertIsNone(self.r["pages"]["/news/"]["depth"])
        self.assertEqual(self.r["pages"]["/news/"]["incoming"], 0)

    def test_schema(self):
        def run(data):
            p = seo.Page("/guides/test/", f'<script type="application/ld+json">{data}</script>')
            seo.schema({p.path: p}, self.r)
        medical = {"@type": "MedicalWebPage", "name": "Test", "url": "https://maternalguide.org/guides/test/",
                   "dateModified": "2026-01-01", "about": "Topic"}
        graph = {"@context": "https://schema.org", "@graph": [
            medical, {"@type": "BreadcrumbList", "itemListElement": [{"position": 1}]}]}
        run(json.dumps(graph))
        self.assertFalse(self.r["errors"])
        del medical["dateModified"]
        medical.update(author={"name": "Dr. Example"}, reviewedBy="Someone")
        run(json.dumps(graph))
        run('{"bad":NaN}')
        for msg in ["dateModified", "NaN", "BreadcrumbList", "reviewedBy", "physician"]:
            self.assertIn(msg, str(self.r))

    def test_onpage(self):
        self.write("a/test.mdx", "---\nnext_review_due: 2000-01-01\n---\n" + "Immunological complications " * 20)
        seo.onpage({"/": seo.Page("/", "<title>X</title><h1>A</h1><h1>B</h1><h3>C</h3><img>")},
                   self.root, self.r)
        for msg in ["title length", "description length", "one h1", "skipped", "alt", "overdue", "readability"]:
            self.assertIn(msg, str(self.r))

    def test_links(self):
        paths = ["/", "/a/", "/b/", "/c/", "/guides/d/"]
        pages = {s: seo.Page(s, f'<a href="{t}?x=1#id">Next</a>')
                 for s, t in zip(paths, paths[1:] + ["/missing/"])}
        pages["/alone/"] = seo.Page("/alone/", '<a href="#x">self</a>')
        pages["/sitemap/"] = seo.Page("/sitemap/", '<a href="/alone/">Alone</a>')
        seo.links(pages, *seo.graph(pages, set(), self.r), self.r)
        for msg in ["broken link /missing/", "/alone/ orphan", "click depth 4", "under-linked"]:
            self.assertIn(msg, str(self.r))
        self.assertEqual(self.r["pages"]["/guides/d/"]["depth"], 4)

    def test_cluster(self):
        pages = {s: seo.Page(s, "<title>Baby sleep and feeding</title>") for s in
                 ["/stage-1/baby-sleep/", "/stage-2/baby-feeding/", "/hubs/baby/", "/stage-2/tools/baby/"]}
        seo.cluster(pages, {s: set() for s in pages}, self.r)
        self.assertIn("cannibalization", str(self.r))
        self.assertEqual(self.r["stages"], {"stage-1": 1, "stage-2": 1})
        self.assertEqual(len(self.r["tools"]), 1)
        self.assertEqual(len(self.r["hubs"]), 1)

    def test_gsc(self):
        self.assertEqual(gsc_ingest.ingest(self.root)["status"], "SKIPPED")
        self.write("Queries.csv", '\ufeffTop queries,Clicks,Impressions,CTR,Position\nsleep,34,"1,000",3.4%,20\nbaby,1,50,2%,2\n')
        self.write("Pages.csv", "Top pages,Clicks,Impressions,CTR,Position\n/a/,34,1000,0.034,4\n")
        result = gsc_ingest.ingest(self.root)
        self.assertEqual(len(result["quick_wins"]), 2)
        self.assertEqual(result["low_ctr"][0]["query"], "baby")
        for key in ["top_pages", "top_queries"]:
            self.assertAlmostEqual(result[key][0]["ctr"], .034)

    def test_cli_history(self):
        self.enterContext(redirect_stdout(io.StringIO()))
        self.write("dist/index.html", "<h1>Test</h1>")
        db, output = self.root / "test.db", self.root / "result.json"
        args = ["--dist", str(self.root / "dist"), "--content", str(self.root / "content"),
                "--gsc-dir", str(self.root / "gsc"),
                "--report", str(self.root / "audit.md"), "--json", str(output), "--db", str(db)]
        self.assertEqual(seo.main(["--all", *args]), 0)
        self.assertEqual(len(json.loads(output.read_text(encoding="utf-8"))["modules"]), 6)
        self.assertEqual(seo.main([*args, "--fail-on-error"]), 1)
        self.assertEqual(seo.main([*args, "--modules", "gsc", "--fail-on-error"]), 0)
        conn = sqlite3.connect(db)
        self.addCleanup(conn.close)
        self.assertEqual(conn.execute("SELECT count(*) FROM snapshots").fetchone()[0], 3)


class GuardTests(unittest.TestCase):
    header = "--- a/content/stage-1/test.mdx\n+++ b/content/stage-1/test.mdx\n"

    def test_allowed(self):
        self.assertFalse(check(self.header + "@@ -2 +2 @@\n-title: Age 35\n+title: Age 40"))
        self.assertFalse(check(self.header + "@@ -1,4 +1,4 @@\n ---\n-title: Age 35\n+title: Planning 40\n ---\n-## Intro\n+## New [CDC](https://www.cdc.gov/)"))
        self.assertFalse(check(self.header + "@@ -20 +20 @@\n-Old 5 mg [S1]\n+New 5 mg [S1]"))
        self.assertFalse(check(self.header.replace("content/", "docs/") + "@@ -1 +1 @@\n-5 mg\n+10 mg"))

    def test_blocked(self):
        for old, new in [("Text [S1]", "Text"), ("[S1]", "[S2]"), ("5 mg", "10 mg"),
                         ("3 days", "3 weeks"), ("5 mg", "5 mcg"), ("5 mg/kg", "5 mg/ml"),
                         ("once daily", "once weekly"), ("## Red Flags", "Red Flags"),
                         ("## Medical Disclaimer", ""), ("<RedFlags />", ""),
                         ("", "[bad](https://cdc.gov.example.com/)")]:
            with self.subTest(old=old, new=new):
                self.assertTrue(check(self.header + f"@@ -10 +10 @@\n-{old}\n+{new}"))

    def test_citation_move_and_protected_metadata(self):
        self.assertTrue(check(self.header + "@@ -8,2 +8,2 @@\n-A [S1]\n-B\n+A\n+B [S1]"))
        self.assertTrue(check(self.header + "@@ -1,3 +1,3 @@\n ---\n-last_verified: 2026-01-01\n+last_verified: 2026-02-01\n ---"))
