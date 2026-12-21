"""Offline regressions for measurement, isolation and editorial hand-off."""
from datetime import date, timedelta
from contextlib import redirect_stdout
import io
import json
from pathlib import Path
import sqlite3
import tempfile
import unittest
from unittest.mock import patch

import growth
import gsc_ingest as gsc
import import_web
import seo_audit
import seo_daily


class GrowthTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        growth.initialize(self.db)
        self.day = date(2026, 12, 21)
        self.page = "https://maternalguide.org/stage-2-pregnancy/example/"
        self.stats = dict(impressions=200, clicks=2, ctr=.01, position=4)
        self.base = dict(property=gsc.PROPERTY, start="2026-11-23", end="2026-12-20",
                         fetched_at="2026-12-21T08:30:00+07:00", search_type="web")
        self.doc = dict(self.base, totals=dict(self.stats, clicks=8, ctr=.04), previous=None,
                        daily=[dict(self.stats, date="2026-12-20")],
                        pages=[dict(self.stats, page=self.page)],
                        queries=[dict(self.stats, query="baby"), dict(self.stats, query="(unknown)")])
        self.export = dict(self.base)
        for k, dims in growth.DIMS.items():
            values = dict(self.stats, page=self.page, Date="2026-12-20", query="baby")
            fields = dims + ["clicks", "impressions", "ctr", "position"]
            self.export[k] = dict(fields=fields, rows=[[values[f] for f in fields]], limit=500)

    def write(self, obj, name="performance.json"):
        (self.root / name).write_text(json.dumps(obj), encoding="utf-8-sig")

    def test_json_takes_precedence_without_summing_dimensions(self):
        self.write(self.doc)
        (self.root / "Pages.csv").write_text("Top pages,Clicks,Impressions,CTR,Position\n/a/,10,100,10%,4\n")
        value = gsc.ingest(self.root)
        self.assertEqual(value["totals"]["clicks"], 8)
        self.assertEqual(value["rows"], 3)
        self.assertEqual(len(value["low_ctr"]), 2)
        self.assertEqual(value["anonymous_rows"], 1)
        self.assertEqual(value["competing_pages"], {})
        self.assertIsNone(value["pages_clicks"])
        self.assertEqual(gsc.ingest(self.root, csv_only=True)["pages_clicks"], 10)

    def test_null_not_zero_and_small_samples_not_actionable(self):
        self.write(dict(self.doc, totals=None))
        self.assertEqual(gsc.ingest(self.root)["status"], "SKIPPED")
        self.write(dict(self.doc, pages=[dict(self.stats, impressions=12, page=self.page)]))
        self.assertEqual(len(gsc.ingest(self.root)["low_ctr"]), 1)

    def test_malformed_inputs(self):
        for patch in [dict(property="sc-domain:other.org"), dict(search_type="image"),
                      dict(totals=dict(self.stats, ctr=float("nan"))), dict(totals=dict(self.stats, clicks=True)),
                      dict(fetched_at="2026-12-21"), dict(pages=[dict(self.stats, page="https://another.org/")]),
                      dict(daily=[dict(self.stats, date="2026-12-22")]), dict(queries=[None])]:
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                self.write(dict(self.doc, **patch))
                gsc.ingest(self.root)

    def test_detail_and_first_seen(self):
        def check():
            return growth.detail(self.export, self.base["start"], self.base["end"], self.day)
        block = check()
        self.assertEqual(block["pairs"][0]["query"], "baby")
        pair = block["pairs"][0]
        for _ in range(2):
            self.assertTrue(growth.keywords(self.db, [pair], self.day)["baseline"])
        second = [pair, dict(pair, query="baby sleep"), dict(pair, query="(unknown)"),
                  dict(pair, page=self.page+"second/"), dict(pair, query="baby -site:a.com")]
        result = growth.keywords(self.db, second, self.day + growth.ONE)
        self.assertEqual(result["new"], ["baby sleep"])
        self.assertEqual(len(result["competing"]["baby"]), 2)
        self.export["pairs"]["limit"] = 1
        self.assertEqual(check()["partial"], ["pairs"])
        self.export["pairs"]["fields"][0] = "wrong"
        with self.assertRaises(ValueError):
            check()

    def test_no_fake_consecutive_days_or_stale_action(self):
        self.write(self.doc)
        self.write(self.export, f"seo-web-{self.day}.json")
        g = gsc.ingest(self.root)
        for _ in range(2):
            value = seo_daily.analyze(self.db, self.root, self.day, g, [])
            self.assertNotIn("yesterday", value)
            self.assertEqual(value["priorities"][0]["pair"]["query"], "baby")
            self.assertEqual(value["priorities"][0]["kind"], "ctr")
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM web_days").fetchone()[0], 2)
        stale = seo_daily.analyze(self.db, self.root, self.day+growth.ONE, g, [])
        self.assertNotIn("priorities", stale)

    def test_validate_before_replacing_export(self):
        self.write(self.doc)
        self.write(self.export, "stage.json")
        staged = self.root / "stage.json"
        target = self.root / f"seo-web-{self.day}.json"
        self.assertEqual(import_web.install(self.root, staged, self.day)["page_days"], 1)
        saved = target.read_bytes()
        for change in [dict(search_type="image"), dict(pairs=dict(self.export["pairs"], rows=[])),
                       dict(pages=dict(self.export["pages"], fields=["invalid"]))]:
            self.write(dict(self.export, **change), "stage.json")
            with self.assertRaises(ValueError):
                import_web.install(self.root, staged, self.day)
            self.assertEqual(target.read_bytes(), saved)

    def test_equal_period_keyword_movements(self):
        row = dict(self.stats, query="baby", page=self.page)
        growth.keywords(self.db, [row], self.day)
        newer = dict(row, position=2)
        wrong_url = dict(row, page=self.page + "different/")
        self.assertFalse(growth.keywords(self.db, [newer], self.day + timedelta(days=1))["movement"])
        r = growth.keywords(self.db, [wrong_url, newer], self.day + timedelta(days=28))
        self.assertEqual(len(r["movement"]), 1)
        self.assertEqual(r["movement"][0]["change"], -2)

    def test_bad_batch_does_not_commit_some_changes(self):
        self.write(self.doc)
        self.write([dict(page=self.page, date="2026-12-01", kind="links", ref="verified"),
                    dict(page="wrong-url")], "seo-changes-2026-12-21.json")
        warnings = []
        result = seo_daily.analyze(self.db, self.root, self.day, gsc.ingest(self.root), warnings)
        self.assertTrue(result["invalid_changes"])
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM changes").fetchone()[0], 0)
        self.assertEqual(result["priorities"][0]["page"], self.page)

    def test_incomplete_retry_preserves_full_report(self):
        output = self.root / "reports"
        inbox = self.root / "inbox"
        inbox.mkdir()
        self.enterContext(patch.object(seo_daily, "OUT", output))
        self.enterContext(patch.object(seo_daily, "INBOX", inbox))
        self.enterContext(patch("sys.argv", ["seo_daily.py", "--site", str(self.root)]))
        self.enterContext(redirect_stdout(io.StringIO()))
        day = seo_daily.datetime.now(growth.VN).date()
        folder = output / str(day)
        folder.mkdir(parents=True)
        (folder / "analysis.json").write_text('{"warnings":[]}', encoding="utf8")
        (folder / "SEO.md").write_text("original", encoding="utf8")
        self.assertEqual(seo_daily.main(), 1)
        self.assertEqual((folder / "SEO.md").read_text(encoding="utf8"), "original")
        self.assertTrue((folder / "partial/SEO.md").exists())

    def test_calculations_require_both_complete_windows(self):
        values = {str(self.day): (1, 50, 10), str(self.day + growth.ONE): (1, 150, 2)}
        summary = growth.window(values, self.day, 2)
        self.assertAlmostEqual(summary["position"], 4)
        self.assertAlmostEqual(summary["ctr"], .01)
        self.assertIsNone(growth.window(values, self.day, 3))
        self.assertIsNone(growth.comparison(values, self.day, self.day+2*growth.ONE, 1))

    def test_reviews_overlap_and_one_vote_per_page(self):
        event = dict(page=self.page, date=str(self.day), kind="links", ref="release-a")
        growth.register(self.db, [event, event])
        through = self.day + 28*growth.ONE
        self.assertEqual([v["status"] for v in growth.reviews(self.db, self.day)[0]], ["pending"]*3)
        self.assertEqual([v["status"] for v in growth.reviews(self.db, through)[0]], ["missing"]*3)
        for idx in range(3):
            page = self.page if not idx else self.page + str(idx) + "/"
            growth.register(self.db, [dict(event, page=page)])
            growth.store_days(self.db, [dict(self.stats, page=page, Date=str(self.day+i*growth.ONE),
                                              clicks=1 if i < 0 else (2 if i > 0 else 99))
                                        for i in range(-28, 29)], 3)
            growth.store_days(self.db, [dict(self.stats, page=page, Date=str(self.day-growth.ONE),
                                              clicks=99)], 1)
        rows, trends = growth.reviews(self.db, through)
        self.assertEqual([r["clicks"] for r in rows[:3]], [7, 14, 28])
        self.assertEqual(len(trends), 3)
        self.assertEqual(trends[-1]["median_clicks"], 28)
        priority = growth.priorities(self.db, [dict(self.stats, page=self.page, position=12)], [], None, trends)
        self.assertTrue(priority[0]["favored"])
        growth.register(self.db, [dict(event, date=str(self.day+timedelta(days=10)), ref="second")])
        rows, trends = growth.reviews(self.db, through)
        self.assertEqual([r["status"] for r in rows[:3]], ["measured", "overlap", "overlap"])
        self.assertEqual(len(trends), 1)

    def test_wrong_update_and_missing_guide_date_still_fail(self):
        es = self.root / "es/updates"
        es.mkdir(parents=True)
        (es/"a.mdx").write_text("---\npublished_date: 2026-12-01\nlast_verified: 2026-12-03\n---\nNews")
        (es/"b.mdx").write_text("---\npublished_date: 2026-12-01\n---\nNews")
        (self.root/"guide.mdx").write_text("---\ntitle: Guide\n---\nGuide")
        report = dict(errors=[], warnings=[])
        seo_audit.onpage({}, self.root, report)
        self.assertEqual(len(report["errors"]), 2)
        self.assertIn("last_verified", str(report))
        self.assertIn("next_review_due", str(report))

    def test_cadence(self):
        folder = self.root / str(self.day)
        folder.mkdir()
        (folder/"research.md").write_text("sample", encoding="utf8")
        for n in [0, 2, 3]:
            result = {}
            seo_daily.schedule(result, self.root / str(self.day+n*growth.ONE), self.day+n*growth.ONE)
            self.assertEqual(result["research_due"], n == 3)
        seo_daily.schedule(result, self.root / "2027-01-01", date(2027, 1, 1))
        self.assertIn("Đầu tháng", str(result))
