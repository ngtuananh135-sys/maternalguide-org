"""MaternalGuide source verification gate. Run from the repository root."""

import argparse
import calendar
from datetime import date, datetime, timezone
import json
from pathlib import Path
import re
import sys

import yaml
from jsonschema import Draft202012Validator, SchemaError

from articles import SECTIONS, grade_level, inspect_body, layout_has_sources, split_article, words_per_sentence
from links import DOMAIN, approved_url, check_links, extract_urls


ROOT = Path(__file__).resolve().parents[1]


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate JSON key: {key}")
        result[key] = value
    return result


def invalid_constant(value):
    raise ValueError(f"Invalid JSON constant: {value}")


def parse_json(text):
    return json.loads(text, object_pairs_hook=unique_object, parse_constant=invalid_constant)


def read_schema(path):
    schema = parse_json(path.read_text(encoding="utf-8-sig"))
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema, format_checker=Draft202012Validator.FORMAT_CHECKER)


def strings(obj):
    """Walk decoded values once, even for shared or cyclic YAML aliases."""
    seen = set()
    pending = [obj]
    while pending:
        value = pending.pop()
        if isinstance(value, str):
            yield value
        elif isinstance(value, (dict, list)) and id(value) not in seen:
            seen.add(id(value))
            pending.extend(value)
            if isinstance(value, dict):
                pending.extend(value.values())


def add_months(start, months):
    years, month = divmod(start.month - 1 + months, 12)
    year = start.year + years
    last_day = calendar.monthrange(year, month + 1)[1]
    return date(year, month + 1, min(start.day, last_day))


class Validator:
    def __init__(self, root, today=None):
        self.root = root
        self.today = today or date.today()
        self.packs = {}
        self.pack_keys = {}
        self.articles = {}
        self.update_briefs = {}
        self.urls = {}
        self.update_urls = {}
        self.files = {}
        self.errors = []
        self.warnings = []
        self.link_results = {}

    def error(self, path, code, message):
        self.errors.append({"file": path, "code": code, "message": message})

    def warn(self, path, code, message):
        self.warnings.append({"file": path, "code": code, "message": message})

    def load_config(self):
        data = self.root / "data"
        allowlist = parse_json((data / "allowlist.json").read_text(encoding="utf-8-sig"))
        domains = allowlist["domains"]
        if not isinstance(domains, list) or not domains:
            raise ValueError("Empty or invalid allowlist")
        self.domains = set()
        for entry in domains:
            domain = entry["domain"]
            if not isinstance(domain, str) or not DOMAIN.fullmatch(domain.lower()):
                raise ValueError(f"Invalid allowlist domain: {domain!r}")
            self.domains.add(domain.lower())
        self.pack_schema = read_schema(data / "schema/evidence-pack.schema.json")
        self.article_schema = read_schema(data / "schema/article-frontmatter.schema.json")
        self.update_domains = set(self.domains)
        updates_allowlist_path = data / "updates-allowlist.json"
        if updates_allowlist_path.is_file():
            updates_allowlist = parse_json(updates_allowlist_path.read_text(encoding="utf-8-sig"))
            for entry in updates_allowlist.get("domains", []):
                domain = entry["domain"]
                if not isinstance(domain, str) or not DOMAIN.fullmatch(domain.lower()):
                    raise ValueError(f"Invalid updates allowlist domain: {domain!r}")
                self.update_domains.add(domain.lower())
        update_brief_schema = data / "schema/update-brief.schema.json"
        update_article_schema = data / "schema/update-frontmatter.schema.json"
        self.update_brief_schema = read_schema(update_brief_schema) if update_brief_schema.is_file() else None
        self.update_article_schema = read_schema(update_article_schema) if update_article_schema.is_file() else None

    def check_schema(self, path, obj, schema):
        problems = list(schema.iter_errors(obj))
        for issue in problems:
            self.error(path, "schema", f"{issue.json_path}: {issue.message}")
        return not problems

    def scan_urls(self, path, urls, *, allow_updates=False):
        domains = self.update_domains if allow_updates else self.domains
        bucket = self.update_urls if allow_updates else self.urls
        for url in sorted(set(urls)):
            try:
                normalized = approved_url(url, domains)
            except ValueError as exc:
                self.error(path, "url", f"{exc}: {url}")
            else:
                paths = bucket.setdefault(normalized, [])
                if path not in paths:
                    paths.append(path)

    def parse_date(self, path, field, value):
        try:
            return date.fromisoformat(value)
        except ValueError:
            self.error(path, "date", f"Invalid calendar date in {field}: {value}")
            return None

    def check_freshness(self, path, obj, article=False):
        verified = self.parse_date(path, "last_verified", obj["last_verified"])
        if article:
            due = self.parse_date(path, "next_review_due", obj["next_review_due"])
            if verified and due and due <= verified:
                self.error(path, "date_order", "next_review_due must follow last_verified")
        elif verified:
            # Evidence packs store a review interval, not a mandatory due date.
            due = add_months(verified, int(obj["review_interval_months"]))
        else:
            return
        if due:
            self.files[path]["next_review_due"] = due.isoformat()
            if due < self.today:
                self.warn(path, "overdue", f"Review was due on {due}")

    def source_map(self, path, obj):
        sources = {}
        for index, source in enumerate(obj["sources"]):
            sid = source["id"]
            if sid in sources:
                self.error(path, "duplicate_source", f"Duplicate source ID {sid}")
            sources[sid] = source["url"]
            if "accessed_date" in source and isinstance(source["accessed_date"], str):
                self.parse_date(path, f"sources[{index}].accessed_date", source["accessed_date"])
        self.files[path].update(evidence_pack_id=obj["evidence_pack_id"], sources=len(sources))
        return sources

    def check_pack(self, path, pack):
        if not self.check_schema(path, pack, self.pack_schema):
            return
        pack_id = pack["evidence_pack_id"]
        sources = self.source_map(path, pack)
        if pack_id in self.packs:
            self.error(path, "duplicate_pack", f"Duplicate evidence_pack_id {pack_id}")
        else:
            self.packs[pack_id] = sources
            self.pack_keys[pack_id] = (pack["stage"], pack["slug"])
            if Path(path).parts[1] != pack["stage"]:
                self.error(path, "pack_stage", "Evidence directory differs from stage")
        self.check_freshness(path, pack)
        claim_ids = set()
        for field in ("verified_claims", "red_flags"):
            self.files[path][field] = len(pack[field])
            for index, item in enumerate(pack[field]):
                if field == "verified_claims":
                    cid = item["claim_id"]
                    if cid in claim_ids:
                        self.error(path, "duplicate_claim", f"Duplicate claim_id {cid}")
                    claim_ids.add(cid)
                for sid in item["source_ids"]:
                    if sid not in sources:
                        self.error(path, "unknown_source", f"{field}[{index}] refers to unknown {sid}")

    def check_article(self, path, meta, body):
        for name, pattern in SECTIONS.items():
            if name == "Official Sources" and layout_has_sources(self.root):
                continue
            if not any(re.search(pattern, heading, re.I) for heading in body.headings):
                self.error(path, "missing_section", f"Missing section: {name}")
        for line, snippet in body.uncited:
            self.warn(path, "uncited_claim", f"Line {line}: possible uncited claim: {snippet}")
        locale = "es" if path.startswith("content/es/") else "en"
        self.files[path].update(locale=locale, citations=sorted(body.citations))
        if locale == "es":
            average = words_per_sentence(body.prose)
            self.files[path]["words_per_sentence"] = average
            if average is not None and average > 25:
                self.warn(path, "readability", f"Average sentence exceeds 25 words ({average})")
        else:
            grade = grade_level(body.prose)
            self.files[path]["flesch_kincaid_grade"] = grade
            if grade is not None and grade > 10:
                self.warn(path, "readability", f"Flesch-Kincaid grade {grade} exceeds 10")
        if not self.check_schema(path, meta, self.article_schema):
            return
        if not meta["disclaimer_version"].strip():
            self.error(path, "disclaimer", "Blank disclaimer_version")
        if meta["audit_status"] == "draft":
            self.error(path, "draft", "Article has not passed cross-audit")
        self.check_freshness(path, meta, article=True)
        sources = self.source_map(path, meta)
        pack_id = meta["evidence_pack_id"]
        key = (locale, meta["stage"], meta["slug"])
        if key in self.articles:
            self.error(path, "duplicate_slug", f"Duplicate article {key}")
        self.articles[key] = (path, pack_id, sources)
        if Path(path).parent.name != meta["stage"]:
            self.error(path, "article_stage", "Article directory differs from stage")
        if pack_id in self.pack_keys and self.pack_keys[pack_id] != key[1:]:
            self.error(path, "pack_mismatch", f"Stage or slug differs from {pack_id}")
        pack = self.packs.get(pack_id)
        if pack is None:
            self.error(path, "unknown_pack", f"No valid evidence pack for {pack_id}")
        else:
            for sid, url in sources.items():
                if sid not in pack:
                    self.error(path, "unknown_source", f"{sid} is absent from {pack_id}")
                elif pack[sid] != url:
                    self.error(path, "source_mismatch", f"{sid} URL does not match {pack_id}")
        for sid, line in body.citations.items():
            if sid not in sources or (pack is not None and sid not in pack):
                self.error(path, "orphan_citation", f"Line {line}: unresolved [{sid}]")

    def check_update_brief(self, path, brief):
        if self.update_brief_schema and not self.check_schema(path, brief, self.update_brief_schema):
            return
        brief_id = brief["brief_id"]
        sources = {}
        for index, source in enumerate(brief["sources"]):
            sid = source["id"]
            if sid in sources:
                self.error(path, "duplicate_source", f"Duplicate source ID {sid}")
            sources[sid] = source["url"]
            if "accessed_date" in source and isinstance(source["accessed_date"], str):
                self.parse_date(path, f"sources[{index}].accessed_date", source["accessed_date"])
        self.files[path].update(brief_id=brief_id, sources=len(sources))
        if brief_id in self.update_briefs:
            self.error(path, "duplicate_brief", f"Duplicate brief_id {brief_id}")
        else:
            self.update_briefs[brief_id] = sources
        self.parse_date(path, "published_date", brief["published_date"])
        self.parse_date(path, "last_verified", brief["last_verified"])
        for index, item in enumerate(brief.get("verified_facts", [])):
            for sid in item["source_ids"]:
                if sid not in sources:
                    self.error(path, "unknown_source", f"verified_facts[{index}] refers to unknown {sid}")

    def check_update_article(self, path, meta, body):
        grade = grade_level(body.prose)
        self.files[path].update(flesch_kincaid_grade=grade, citations=sorted(body.citations))
        if grade is not None and grade > 11:
            self.warn(path, "readability", f"Flesch-Kincaid grade {grade} exceeds 11")
        if self.update_article_schema and not self.check_schema(path, meta, self.update_article_schema):
            return
        if not meta["disclaimer_version"].strip():
            self.error(path, "disclaimer", "Blank disclaimer_version")
        if meta["audit_status"] == "draft":
            self.error(path, "draft", "Update article has not passed cross-audit")
        self.parse_date(path, "published_date", meta["published_date"])
        self.parse_date(path, "last_verified", meta["last_verified"])
        sources = {}
        for source in meta["sources"]:
            sid = source["id"]
            if sid in sources:
                self.error(path, "duplicate_source", f"Duplicate source ID {sid}")
            sources[sid] = source["url"]
        brief_id = meta["brief_id"]
        self.files[path].update(brief_id=brief_id, sources=len(sources))
        brief = self.update_briefs.get(brief_id)
        if brief is None:
            self.error(path, "unknown_brief", f"No valid update brief for {brief_id}")
        else:
            for sid, url in sources.items():
                if sid not in brief:
                    self.error(path, "unknown_source", f"{sid} is absent from {brief_id}")
                elif brief[sid] != url:
                    self.error(path, "source_mismatch", f"{sid} URL does not match {brief_id}")
        for sid, line in body.citations.items():
            if sid not in sources or (brief is not None and sid not in brief):
                self.error(path, "orphan_citation", f"Line {line}: unresolved [{sid}]")

    def check_file(self, file):
        path = file.relative_to(self.root).as_posix()
        suffix = file.suffix.lower()
        is_update = path.startswith(("evidence/updates/", "content/updates/"))
        try:
            try:
                text = file.read_text(encoding="utf-8-sig")
            except UnicodeDecodeError:
                if suffix in {".json", ".mdx", ".md", ".txt", ".html", ".yml", ".yaml", ".csv"}:
                    raise
                return  # Binary asset
            self.files[path] = {}
            obj = None
            if suffix == ".json":
                obj = parse_json(text)
                urls = []
                if path.startswith("evidence/updates/"):
                    self.check_update_brief(path, obj)
                elif path.startswith("evidence/"):
                    self.check_pack(path, obj)
            elif suffix == ".mdx" and path.startswith("content/updates/"):
                obj, body, line = split_article(text)
                article = inspect_body(body, line)
                urls = list(extract_urls(text))
                urls.extend(url for url in article.links if url.startswith("//") or
                            re.match(r"^[A-Za-z][\w+.-]*:", url))
                self.check_update_article(path, obj, article)
            elif suffix == ".mdx" and path.startswith("content/"):
                obj, body, line = split_article(text)
                article = inspect_body(body, line, spanish=path.startswith("content/es/"))
                urls = list(extract_urls(text))
                urls.extend(url for url in article.links if url.startswith("//") or
                            re.match(r"^[A-Za-z][\w+.-]*:", url))
                self.check_article(path, obj, article)
            else:
                urls = list(extract_urls(text))
            # Scan decoded strings too, including JSON-escaped slashes.
            urls.extend(url for value in strings(obj) for url in extract_urls(value))
            # Source fields must themselves be web URLs, even without a scheme match.
            if isinstance(obj, dict) and isinstance(obj.get("sources"), list):
                urls.extend(s["url"] for s in obj["sources"]
                            if isinstance(s, dict) and isinstance(s.get("url"), str))
            self.scan_urls(path, urls, allow_updates=is_update)
        except (OSError, ValueError, yaml.YAMLError, RecursionError) as exc:
            self.error(path, "input", str(exc))

    def run(self, target=None, online=False):
        self.load_config()
        evidence = self.root / "evidence"
        if target is not None:
            file = (self.root / target).resolve()
            if not file.is_relative_to(evidence) or file.suffix.lower() != ".json" or not file.is_file():
                self.error(str(target), "target", "Expected an existing JSON file under evidence/")
            else:
                self.check_file(file)
        else:
            for folder in (evidence, self.root / "content"):
                for file in sorted(folder.rglob("*")):
                    if file.is_file():
                        self.check_file(file)
            for (locale, stage, slug), (path, pack_id, sources) in self.articles.items():
                original = self.articles.get(("en", stage, slug))
                if locale == "es" and original and original[1:] != (pack_id, sources):
                    self.error(path, "translation_mismatch", "Pack or source IDs/URLs differ from EN")
            if not self.packs and not self.errors:
                self.error("evidence/", "no_evidence", "No evidence packs found")

        if online:
            all_urls = {}
            for bucket in (self.urls, self.update_urls):
                for url, paths in bucket.items():
                    all_urls.setdefault(url, []).extend(paths)
            self.link_results = check_links(
                all_urls, self.update_domains, self.root / "validators/.link-cache.json"
            )
            for url, result in self.link_results.items():
                status = result.get("status")
                for path in all_urls[url]:
                    if status == 403:
                        self.warn(path, "http_403", f"Possible bot block (HTTP 403): {url}")
                    elif status != 200:
                        reason = result.get("error", f"HTTP {status}")
                        self.error(path, "link_failed", f"{reason}: {url}")

    def report(self, target, online):
        return {
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "scope": str(target) if target else "site",
            "status": "FAIL" if self.errors else "PASS",
            "summary": {
                "files": len(self.files),
                "evidence_packs": sum(p.startswith("evidence/") and p.lower().endswith(".json")
                                      for p in self.files),
                "articles": sum(p.startswith("content/") and p.lower().endswith(".mdx")
                                for p in self.files),
                "unique_urls": len(self.urls),
                "errors": len(self.errors),
                "warnings": len(self.warnings),
            },
            "files": self.files,
            "errors": self.errors,
            "warnings": self.warnings,
            "check_links": online,
            "links": self.link_results,
        }


def main(argv=None, root=ROOT):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pack", nargs="?", help="Validate just this evidence JSON file")
    parser.add_argument("--check-links", action="store_true", help="Probe approved URLs over HTTP")
    args = parser.parse_args(argv)
    gate = Validator(root)
    try:
        gate.run(args.pack, args.check_links)
    except (OSError, ValueError, KeyError, TypeError, SchemaError, RecursionError) as exc:
        gate.error("validators", "configuration", str(exc))
    report = gate.report(args.pack, args.check_links)
    for level, issues in (("ERROR", gate.errors), ("WARN", gate.warnings)):
        for issue in issues:
            print(f"{level} {issue['file']} [{issue['code']}] {issue['message']}")
    for path, details in gate.files.items():
        print(path, json.dumps(details))
    for url, result in gate.link_results.items():
        status = result.get("status", "failed")
        print(f"HTTP {status}{' (cached)' if result['cached'] else ''} {url}")
    print(report["status"], json.dumps(report["summary"]))
    output = root / "validators/reports/latest.json"
    try:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    except OSError as exc:
        print(f"Cannot write report: {exc}", file=sys.stderr)
        return 1
    print(f"Report: {output}")
    return 1 if gate.errors else 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="backslashreplace")
    raise SystemExit(main())
