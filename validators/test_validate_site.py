"""Offline integration tests. Run with python -m unittest discover -s validators."""

from contextlib import redirect_stdout
from datetime import date
from io import StringIO
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import MagicMock, Mock, patch
from urllib.error import HTTPError

import yaml

from articles import grade_level, inspect_body
from links import ApprovedRedirects, approved_url, check_links, probe
from validate_site import ROOT, Validator, add_months, main


PACK = Path("evidence/stage-1/01-vaccines-before-pregnancy.json")
ARTICLE = Path("content/stage-1/example.mdx")
BODY = """## At a Glance

- Read the guide. [S1]

## When to Talk to a Doctor

Ask for help [S2].

## Official Sources & Verification Log
"""


class ClaimBoundariesTest(unittest.TestCase):
    def test_internal_abbreviation_does_not_detach_citation(self):
        body = inspect_body("Hay 2 casos en EE. UU. [S1] Hay riesgo de E. coli. [S2]", 5, spanish=True)
        self.assertEqual(body.uncited, [])
        self.assertEqual(body.citations, {"S1": 5, "S2": 5})

    def test_abbreviation_does_not_hide_an_uncited_claim(self):
        body = inspect_body("Hay 2 casos en EE. UU. Hay riesgo de E. coli. [S1]", 8, spanish=True)
        self.assertEqual(len(body.uncited), 1)
        self.assertEqual(body.uncited[0][0], 8)
        self.assertIn("2 casos", body.uncited[0][1])
        self.assertEqual(len(inspect_body("Hay riesgo de E. coli.", 2, spanish=True).uncited), 1)


class SiteTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        shutil.copytree(ROOT / "data", self.root / "data")
        for name in (PACK.parent, ARTICLE.parent, "validators"):
            (self.root / name).mkdir(parents=True)
        self.pack = {
            "title": "Example guide for validators", "stage": "stage-1", "slug": "example",
            "country": "US", "evidence_pack_id": "ep-s1-example", "created_by": "Test",
            "last_verified": "2026-12-18", "review_interval_months": 6,
            "sources": [
                {"id": f"S{i}", "organization": "Test", "title": f"Example {i}",
                 "url": f"https://www.cdc.gov/example-{i}", "accessed_date": "2026-12-18"}
                for i in range(1, 6)
            ],
            "verified_claims": [
                {"claim_id": f"C{i}", "topic": "Example", "statement": "Test", "source_ids": [f"S{i}"]}
                for i in range(1, 4)
            ],
            "red_flags": [{"warning": "Test", "action": "Test", "source_ids": ["S1"]}],
            "provider_questions": ["One?", "Two?", "Three?"],
        }
        (self.root / PACK).write_text(json.dumps(self.pack), encoding="utf-8")
        self.meta = {
            key: self.pack[key] for key in (
                "title", "stage", "slug", "country", "evidence_pack_id",
                "last_verified", "review_interval_months"
            )
        }
        self.meta.update(
            description="A short sample guide for exercising validation of article metadata.",
            sources=self.pack["sources"][:2], disclaimer_version="1.0",
            audit_status="cross_audited", next_review_due="2027-06-18"
        )

    def article(self, body=BODY):
        metadata = yaml.safe_dump(self.meta).replace("'2026-12-18'", "2026-12-18")
        (self.root / ARTICLE).write_text(f"---\n{metadata}---\n{body}", encoding="utf-8")

    def run_site(self, online=False):
        gate = Validator(self.root, date(2026, 12, 18))
        gate.run(online=online)
        return gate

    def test_spanish_translation(self):
        self.article()
        es = self.root / "content/es/stage-1/example.mdx"
        es.parent.mkdir(parents=True)
        self.assertFalse(self.run_site().errors)
        original = (self.root / ARTICLE).read_text(encoding="utf-8")
        for summary, flags in [("En resumen", "Señales de alerta"),
                               ("Resumen rápido", "Cuándo hablar con un médico")]:
            translated = (original.replace("At a Glance", summary)
                          .replace("When to Talk to a Doctor", flags)
                          .replace("Official Sources", "Fuentes oficiales")
                          .replace("Read the guide", "Consulta las recomendaciones"))
            es.write_text(translated, encoding="utf-8")
            gate = self.run_site()
            self.assertEqual(gate.errors + gate.warnings, [])
            report = gate.files["content/es/stage-1/example.mdx"]
            self.assertIsNotNone(report["words_per_sentence"])
            self.assertNotIn("flesch_kincaid_grade", report)
            self.assertIn("flesch_kincaid_grade", gate.files[ARTICLE.as_posix()])
        for before, after, code in [
            ("[S1]", "[S99]", "orphan_citation"),
            (flags, "Consejos", "missing_section"),
            ("ep-s1-example", "ep-s1-other", "unknown_pack"),
            ("www.cdc.gov", "bad.invalid", "url"),
            ("example-1", "example-5", "source_mismatch"),
            ("example-1", "example-5", "translation_mismatch"),
            ("audit_status:", "other:", "schema"),
        ]:
            with self.subTest(before=before):
                es.write_text(translated.replace(before, after), encoding="utf-8")
                errors = self.run_site().errors
                self.assertIn(code, {e["code"] for e in errors})
        es.write_text(translated, encoding="utf-8")
        shutil.copy(es, es.with_name("copy.mdx"))
        self.assertIn("duplicate_slug", {e["code"] for e in self.run_site().errors})

    def test_valid_article_and_pack_are_offline(self):
        self.article()
        with patch("links.build_opener", side_effect=AssertionError("unexpected HTTP")):
            gate = self.run_site()
        self.assertEqual(gate.errors + gate.warnings, [])
        self.assertEqual(len(gate.urls), 5)
        self.assertEqual(gate.files[ARTICLE.as_posix()]["citations"], ["S1", "S2"])
        self.assertEqual(add_months(date(2024, 8, 31), 6), date(2025, 2, 28))

    def test_target_and_failing_site_report(self):
        self.meta.pop("disclaimer_version")
        self.article()
        report = self.root / "validators/reports/latest.json"
        with redirect_stdout(StringIO()):
            self.assertEqual(main([str(PACK)], root=self.root), 0)
            self.assertEqual(main([], root=self.root), 1)
        result = json.loads(report.read_text(encoding="utf-8"))
        self.assertEqual(result["status"], "FAIL")
        self.assertIn("disclaimer_version", result["errors"][0]["message"])

    def test_bad_pack_references_dates_and_duplicate_ids(self):
        self.pack["red_flags"][0]["source_ids"] = ["S98"]
        self.pack["verified_claims"][0]["source_ids"] = ["S99"]
        self.pack["verified_claims"][1]["claim_id"] = "C1"
        self.pack["sources"][1]["id"] = "S1"
        self.pack["last_verified"] = "2026-02-30"
        (self.root / PACK).write_text(json.dumps(self.pack), encoding="utf-8")
        errors = self.run_site().errors
        self.assertTrue({"date", "duplicate_source", "duplicate_claim", "unknown_source"}
                        <= {e["code"] for e in errors})
        for sid in ("S98", "S99"):
            self.assertTrue(any(sid in e["message"] for e in errors))

    def test_schema_and_other_content_urls(self):
        self.pack.pop("created_by")
        self.pack["extra"] = {"note": "Read https://notcdc.gov/page"}
        (self.root / PACK).write_text(json.dumps(self.pack), encoding="utf-8")
        (self.root / "content/tasks.json").write_text(
            r'{"link":"https:\/\/cdc.gov.evil.test"}', encoding="utf-8"
        )
        errors = self.run_site().errors
        self.assertEqual(sorted(e["code"] for e in errors), ["schema", "url", "url"])

    def test_article_integrity(self):
        self.meta["sources"][0]["url"] = "https://cdc.gov/different"
        self.meta["disclaimer_version"] = " "
        self.meta["audit_status"] = "draft"
        self.article("## At a Glance\n\nRead [S3].\n\n[Link](//unapproved.test)")
        codes = {e["code"] for e in self.run_site().errors}
        self.assertTrue({"source_mismatch", "orphan_citation", "missing_section",
                         "draft", "disclaimer", "url"} <= codes)
        self.meta["evidence_pack_id"] = "ep-s1-missing"
        self.article()
        self.assertIn("unknown_pack", {e["code"] for e in self.run_site().errors})

    def test_invalid_review_date_and_missing_source_in_pack(self):
        self.meta["next_review_due"] = "2027-02-29"
        self.meta["sources"][0]["id"] = "S90"
        self.article(BODY.replace("[S1]", "[S90]"))
        self.assertEqual({e["code"] for e in self.run_site().errors},
                         {"date", "unknown_source", "orphan_citation"})

    def test_malformed_config_still_reports_failure(self):
        (self.root / "data/allowlist.json").write_text("{}", encoding="utf-8")
        with redirect_stdout(StringIO()):
            self.assertEqual(main([], root=self.root), 1)
        report = self.root / "validators/reports/latest.json"
        result = json.loads(report.read_text(encoding="utf-8"))
        self.assertEqual(result["errors"][0]["code"], "configuration")

    def test_overdue_readability_and_uncited_are_warnings(self):
        self.meta.update(last_verified="2025-01-01", next_review_due="2025-07-01")
        self.article(BODY.replace("Read the guide.", "Wait 7 days. " + "Organization " * 22))
        gate = self.run_site()
        self.assertEqual(gate.errors, [])
        self.assertEqual({w["code"] for w in gate.warnings},
                         {"overdue", "readability", "uncited_claim"})

    def test_invalid_inputs_do_not_stop_other_checks(self):
        (self.root / PACK).write_text('{"x": 1, "x": 2}', encoding="utf-8")
        (self.root / ARTICLE).write_text("---\na: [\n---\n", encoding="utf-8")
        errors = self.run_site().errors
        self.assertEqual([e["code"] for e in errors], ["input", "input"])

    def test_components_and_source_log_from_layout(self):
        web = self.root / "web/src"
        (web / "layouts").mkdir(parents=True)
        (web / "components").mkdir()
        (web / "layouts/ArticleLayout.astro").write_text("<SourcesLog sources={fm.sources} />")
        (web / "components/SourcesLog.astro").write_text("<h2>Official Sources</h2>")
        self.article("<AtAGlance>\nRead [S1].\n</AtAGlance>\n<RedFlags>\nAsk [S2].\n</RedFlags>")
        self.assertEqual(self.run_site().errors, [])

    def test_bot_block_warns_and_missing_link_fails(self):
        with patch("links.probe", side_effect=[{"status": 403}, {"status": 404}] +
                   [{"status": 200}] * 3):
            gate = self.run_site(online=True)
        self.assertEqual([e["code"] for e in gate.errors], ["link_failed"])
        self.assertEqual([w["code"] for w in gate.warnings], ["http_403"])


class ParsingTest(unittest.TestCase):
    def test_linked_citation_and_provider_question(self):
        body = inspect_body("Wait 10 days. [S1](https://cdc.gov/) What should I ask?", 8)
        self.assertEqual(body.uncited, [])
        self.assertEqual(body.citations, {"S1": 8})
        self.assertEqual(body.links, ["https://cdc.gov/"])

    def test_ignore_comments_code_and_table_for_grade(self):
        article = inspect_body("""<!-- ## Official Sources -->
{/* [S88] */}
```
## Red Flags
[S99]
```

The **cat** sat [S1]. `[S66]`

| Dose | Source |
| --- | --- |
| 2 | [S2] |
""", 1)
        self.assertEqual(article.headings, [])
        self.assertEqual(sorted(article.citations), ["S1", "S2"])
        self.assertEqual(article.uncited, [])
        self.assertEqual(grade_level(article.prose), -2.62)

    def test_domain_boundaries_and_redirects(self):
        domains = {"cdc.gov"}
        for url in ("https://CDC.GOV/a", "https://x.y.cdc.gov/a"):
            self.assertEqual(approved_url(url, domains), url)
        for url in ("https://notcdc.gov", "https://cdc.gov.bad.test", "https://cdc.gov@bad.test",
                    "https://bad.test@cdc.gov", "javascript:alert(1)", "ftp://cdc.gov/file"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                approved_url(url, domains)
        with self.assertRaises(ValueError):
            ApprovedRedirects(domains).redirect_request(None, None, 302, "", {}, "https://evil.test")

    @patch("links.time.sleep")
    def test_fallback_retry_and_cache(self, sleep):
        url = "https://cdc.gov/"
        opener = Mock()
        opener.open.side_effect = [
            HTTPError(url, 405, "", {}, None), TimeoutError(),
            MagicMock(__enter__=Mock(return_value=Mock(status=200))),
        ]
        self.assertEqual(probe(opener, url), {"status": 200})
        self.assertEqual([c.args[0].method for c in opener.open.call_args_list], ["HEAD", "GET", "GET"])
        sleep.assert_called_once()
        with TemporaryDirectory() as tmp, patch("links.probe", return_value={"status": 200}) as get:
            cache = Path(tmp) / "links.json"
            self.assertFalse(check_links([url], {"cdc.gov"}, cache)[url]["cached"])
            self.assertTrue(check_links([url], {"cdc.gov"}, cache)[url]["cached"])
            get.assert_called_once()
