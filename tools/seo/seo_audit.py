"""Offline, proposal-only MaternalGuide SEO audit."""
import argparse
import csv
from collections import Counter, deque
from datetime import date, datetime, timezone
from html.parser import HTMLParser
from itertools import combinations
import json
from pathlib import Path
import re
import sqlite3
import sys
from urllib.parse import urljoin, urlsplit, unquote
import xml.etree.ElementTree as ET

import yaml
import gsc_ingest

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "validators"))
from articles import split_article, grade_level, inspect_body, words_per_sentence
from check_build import reject_constant

SITE = "https://maternalguide.org"
OWNERS = dict(technical="Codex", schema="Antigravity", onpage="Claude",
              links="Codex", cluster="Antigravity", gsc="Antigravity")


class Page(HTMLParser):
    def __init__(self, path, html):
        super().__init__()
        self.path = path
        self.spanish = path.startswith("/es/")
        self.alternates = []
        self.meta = {}
        self.titles, self.canonicals, self.headings = [], [], []
        self.hrefs, self.assets, self.blocks = set(), set(), []
        self.context = set()
        self.lang = ""
        self.bad_alt = self.navigation = 0
        self.capture = None
        self.faq = bool(re.search(r'(?i)<h[1-6][^>]*>\s*(?:FAQ\b|FAQs\b|Frequently asked questions)|itemtype="https://schema.org/FAQPage"', html))
        self.feed(html)
        self.close()
        if self.capture == "script":
            self.blocks.append("")
        self.title = self.titles[0].strip() if self.titles else ""
        self.description = self.meta.get("description", "")
        self.news = bool(re.fullmatch(r"/(?:es/)?updates/[^/]+/", path))
        self.guide = not self.news and (self.meta.get("og:type") == "article" or
                      bool(re.match(r"^/(?:es/)?(?:guides?|stage-\d[^/]*)/[^/]+/$", path))
                      or path.startswith(("/guides/", "/es/guides/")))

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "").strip() for k, v in attrs}
        if tag in ("header", "nav", "footer", "aside"):
            self.navigation += 1
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "title" and not getattr(self, "body", False):
            self.titles.append("")
            self.capture = tag
        if tag == "body":
            self.body = True
        if tag == "script" and a.get("type", "").lower() == "application/ld+json":
            self.blocks.append("")
            self.capture = tag
        if tag == "meta":
            self.meta[a.get("property") or a.get("name")] = a.get("content", "")
        if tag == "link":
            rel = a.get("rel", "").lower().split()
            if "alternate" in rel and "hreflang" in a:
                self.alternates.append((a["hreflang"].lower(), a.get("href", "")))
            if "canonical" in rel:
                self.canonicals.append(a.get("href"))
            if "stylesheet" in rel or "icon" in rel:
                self.assets.add(a.get("href", ""))
        if re.fullmatch("h[1-6]", tag):
            self.headings.append(int(tag[1]))
        if tag == "img" and not a.get("alt"):
            self.bad_alt += 1
        if "src" in a:
            self.assets.add(a["src"])
        if tag in ("a", "area") and a.get("href"):
            self.hrefs.add(a["href"])
            if not self.navigation:
                self.context.add(a["href"])

    def handle_data(self, data):
        if self.capture == "title":
            self.titles[-1] += data
        if self.capture == "script":
            self.blocks[-1] += data

    def handle_endtag(self, tag):
        if tag == self.capture:
            self.capture = None
        if tag in ("header", "nav", "footer", "aside"):
            self.navigation = max(0, self.navigation - 1)


def local(path, href):
    try:
        u = urlsplit(urljoin(SITE + path, href))
        if u.scheme in ("http", "https") and u.hostname == "maternalguide.org":
            return unquote(u.path or "/")
    except ValueError:
        return "/invalid-url/"


def route(path):
    return path[3:] if path.startswith("/es/") else path


def technical(pages, files, dist, r):
    error, warn = r["errors"].append, r["warnings"].append
    for name, root in [("sitemap-index.xml", "sitemapindex"), ("sitemap-0.xml", "urlset")]:
        try:
            xml = ET.parse(dist / name).getroot()
            urls = {n.text for n in xml.findall(".//{*}loc")}
            if xml.tag.split("}")[-1] != root or not urls or any(
                    not u or not u.startswith(SITE + "/") for u in urls):
                error(f"Invalid {name}")
            elif root == "sitemapindex" and SITE + "/sitemap-0.xml" not in urls:
                error("Index missing sitemap-0.xml")
            elif root == "urlset":
                for path, p in pages.items():
                    if (p.guide or p.news) and SITE + path not in urls:
                        warn(f"{path} absent from sitemap")
        except (OSError, ET.ParseError) as exc:
            error(f"{name} {exc}")
    robots = dist / "robots.txt"
    if not robots.is_file() or SITE + "/sitemap-index.xml" not in robots.read_text(encoding="utf-8"):
        error("Missing robots.txt or sitemap directive")
    if "/404.html" not in pages:
        error("Missing 404.html")
    seen = {}
    for path, p in pages.items():
        if p.spanish:
            if p.lang != "es-US":
                error(f"{path} expected es-US html lang")
        elif not re.fullmatch(r"en(?:-[A-Za-z]{2})?", p.lang or "", re.I):
            warn(f"{path} expected English html lang")
        languages = set()
        for lang, href in p.alternates:
            target = local(path, href)
            if (not href or target not in pages or href != SITE + target
                    or lang in languages or lang not in {"en", "en-us", "es", "es-us", "x-default"}
                    or (lang != "x-default" and route(target) != route(path))
                    or (lang != "x-default" and lang.startswith("es") != target.startswith("/es/"))):
                error(f"{path} invalid hreflang {lang} -> {href}")
            languages.add(lang)
        canonical = SITE + path
        if p.canonicals != [canonical] and not (path == "/404.html" and p.canonicals == [SITE + "/404/"]):
            error(f"{path} expected one canonical {canonical}")
        if len(p.titles) != 1 or not p.title:
            error(f"{path} expected one nonempty title")
        for key in ("description", "og:title", "og:description", "og:url"):
            if not p.meta.get(key):
                error(f"{path} missing {key}")
        for key, value in (("title", p.title), ("description", p.description)):
            token = p.spanish, key, " ".join(value.lower().split())
            if value and token in seen:
                warn(f"{path} duplicate {key} with {seen[token]}")
            seen[token] = path
        for href in sorted(p.assets):
            target = local(path, href)
            if target and target not in files:
                error(f"{path} broken asset {target}")


def objects(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from objects(child)
    elif isinstance(value, list):
        for child in value:
            yield from objects(child)


def schema(pages, r):
    error, warn = r["errors"].append, r["warnings"].append
    r["blocks"] = sum(len(p.blocks) for p in pages.values())
    for path, p in pages.items():
        found = set()
        for i, raw in enumerate(p.blocks, 1):
            try:
                data = json.loads(raw, parse_constant=reject_constant)
                roots = data if isinstance(data, list) else [data]
                if not roots or not all(isinstance(b, dict) for b in roots):
                    raise ValueError("expected objects")
                for root in roots:
                    if not root.get("@context"):
                        error(f"{path} missing @context")
                    nodes = root.get("@graph", [root])
                    if not isinstance(nodes, list) or not nodes:
                        raise ValueError("invalid @graph")
                    for node in nodes:
                        if not isinstance(node, dict) or not node.get("@type"):
                            raise ValueError("missing @type")
                        types = node["@type"]
                        types = types if isinstance(types, list) else [types]
                        if not all(isinstance(t, str) for t in types):
                            raise ValueError("invalid @type")
                        found.update(types)
                        required = []
                        if "MedicalWebPage" in types:
                            required.extend(["name|headline", "url", "dateModified", "citation|about"])
                        if "NewsArticle" in types:
                            required.extend(["headline", "url", "datePublished", "dateModified", "citation"])
                        if "BreadcrumbList" in types:
                            required.append("itemListElement")
                        if "FAQPage" in types:
                            required.append("mainEntity")
                        for keys in required:
                            if not any(node.get(k) for k in keys.split("|")):
                                error(f"{path} missing {keys}")
                for node in objects(data):
                    if "reviewedBy" in node:
                        warn(f"{path} verify reviewedBy against evidence")
                    if re.search(r"\b(?:physician|doctor|dr|m\.?d|d\.?o)\b", str(node.get("author")), re.I):
                        warn(f"{path} verify physician author against evidence")
            except ValueError as exc:
                error(f"{path} JSON-LD #{i} {exc}")
        if p.guide or p.news:
            expected = ["NewsArticle" if p.news else "MedicalWebPage", "BreadcrumbList"]
            for key in expected + (["FAQPage"] if p.faq else []):
                if key not in found:
                    error(f"{path} missing {key}")


def onpage(pages, content, r):
    warn = r["warnings"].append
    r["grades"] = {}
    r["words_per_sentence"] = {}
    for path, p in pages.items():
        for key, n, low, high in [("title", len(p.title), 25, 70),
                                  ("description", len(p.description), 80, 170)]:
            if not low <= n <= high:
                warn(f"{path} {key} length {n}")
        if p.headings.count(1) != 1:
            r["errors"].append(f"{path} expected exactly one h1")
        if any(b > a + 1 for a, b in zip([0] + p.headings, p.headings)):
            warn(f"{path} skipped heading level")
        if p.bad_alt:
            warn(f"{path} missing alt on {p.bad_alt} images")
    if not content.is_dir():
        r["errors"].append(f"Missing content directory {content}")
    for file in sorted(content.rglob("*.mdx")):
        parts = file.relative_to(content).parts
        news = parts[:1] == ("updates",) or parts[:2] == ("es", "updates")
        try:
            meta, body, line = split_article(file.read_text(encoding="utf-8-sig"))
            prose = inspect_body(body, line).prose
            if parts[0] == "es":
                average = words_per_sentence(prose)
                r["words_per_sentence"][file.as_posix()] = average
                if average is not None and average > 25:
                    warn(f"{file} readability {average} words per sentence")
            else:
                grade = grade_level(prose)
                r["grades"][file.as_posix()] = grade
                if grade is not None and grade > 10:
                    warn(f"{file} readability grade {grade}")
            if news:
                for field in ("published_date", "last_verified"):
                    if not isinstance(meta, dict) or not meta.get(field):
                        raise ValueError(f"missing {field}")
                    date.fromisoformat(str(meta[field]))
                if str(meta["last_verified"]) < str(meta["published_date"]):
                    raise ValueError("last_verified before published_date")
                continue
            due = date.fromisoformat(str(meta.get("next_review_due") if isinstance(meta, dict) else None))
            days = (due - date.today()).days
            if days <= 30:
                warn(f"{file} review {'overdue' if days < 0 else 'due soon'} {due}")
        except (ValueError, yaml.YAMLError) as exc:
            fields = "published_date / last_verified" if news else "next_review_due"
            r["errors"].append(f"{file} check frontmatter / {fields} ({exc})")


def tokens(p):
    return set(re.findall(r"[a-z0-9]+", (p.title.split("|")[0] + " " +
               p.path.rstrip("/").split("/")[-1]).lower())) - set("a the to in of and for or your".split())


def graph(pages, files, r):
    edges = {path: set() for path in pages}
    contextual = {path: set() for path in pages}
    for path, p in pages.items():
        for href in sorted(p.hrefs):
            target = local(path, href)
            if not target:
                continue
            route = target.removesuffix("/index.html").rstrip("/") + "/"
            if target in pages:
                route = target
            if route in pages:
                if target != route:
                    r["warnings"].append(f"{path} normalize {href} to {route}")
                if route != path:
                    edges[path].add(route)
                    if href in p.context:
                        contextual[path].add(route)
            elif target not in files:
                r["errors"].append(f"{path} broken link {href}")
    return edges, contextual


def links(pages, edges, context, r):
    # Language switching must not hide orphans or add a click to every Spanish path.
    edges = {s: {t for t in targets if pages[s].spanish == pages[t].spanish}
             for s, targets in edges.items()}
    incoming = Counter(t for s in edges if not s.startswith(("/sitemap", "/404"))
                       for t in edges[s])
    depth = {s: 0 for s in ("/", "/es/") if s in pages}
    queue = deque(depth)
    while queue:
        path = queue.popleft()
        for target in sorted(edges.get(path, ())):
            if target not in depth:
                depth[target] = depth[path] + 1
                queue.append(target)
    opportunities = []
    r["pages"] = {}
    words = {path: tokens(p) for path, p in pages.items()}
    for path, p in pages.items():
        if path in ("/", "/es/", "/404.html"):
            continue
        r["pages"][path] = dict(incoming=incoming[path], depth=depth.get(path),
                                contextual_outgoing=len(context[path] & edges[path]))
        if not incoming[path]:
            r["warnings"].append(f"{path} orphan")
        if path not in depth or depth[path] > 3:
            r["warnings"].append(f"{path} click depth {depth.get(path, 'unreachable')}")
        relevant = sum(pages[t].guide or "/tools/" in t or route(t).startswith("/hubs/")
                       for t in context[path] & edges[path])
        if p.guide and (incoming[path] < 2 or relevant < 2):
            r["warnings"].append(f"{path} under-linked ({incoming[path]} in, {relevant} contextual out)")
        if p.guide or "/tools/" in path:
            candidates = [(len(words[s] & words[path]), s) for s in pages
                          if pages[s].spanish == p.spanish and s != path and path not in edges[s] and s in depth
                          and (pages[s].guide or route(s).startswith("/hubs/") or path.startswith(s) and route(s) != "/")]
            if candidates:
                score, source = max(candidates)
                if score or incoming[path] < 2:
                    opportunities.append((incoming[path], -score, source, path))
    r["opportunities"] = [dict(source=s, target=t) for _, _, s, t in sorted(opportunities)[:10]]


def cluster(pages, edges, r):
    guides = {s: tokens(p) for s, p in pages.items() if p.guide}
    r["stages"] = dict(Counter(s.strip("/").rsplit("/", 1)[0] for s in guides))
    r["hubs"] = {s: len(edges[s] & guides.keys()) for s in pages if route(s).startswith("/hubs/")}
    r["tools"] = {s: sum(s in edges[g] for g in guides) for s in pages if "/tools/" in s}
    covered = set().union(*(edges[s] for s in r["hubs"]))
    for stage in r["stages"]:
        group = [s for s in guides if s.startswith("/" + stage + "/")]
        if not covered.intersection(group):
            r["warnings"].append(f"{stage} no hub coverage")
        if not any(edges[g].intersection(r["tools"]) for g in group):
            r["warnings"].append(f"{stage} no guide-to-tool links")
    for a, b in combinations(guides, 2):
        if pages[a].spanish != pages[b].spanish:
            continue
        score = len(guides[a] & guides[b]) / max(1, len(guides[a] | guides[b]))
        if score >= .55:
            r["warnings"].append(f"Possible cannibalization {score:.2f} {a} and {b}")


def audit(args, selected, catalog=None):
    results = {k: dict(errors=[], warnings=[], status="SKIPPED") for k in OWNERS}
    pages, files = {}, set()
    if selected - {"gsc"}:
        for file in sorted(args.dist.rglob("*")):
            if file.is_file():
                path = "/" + file.relative_to(args.dist).as_posix()
                files.add(path)
                if path.endswith(".html"):
                    path = path.removesuffix("index.html") if path.endswith("/index.html") else path
                    pages[path] = Page(path, file.read_text(encoding="utf-8-sig"))
        if "/" not in pages:
            results[next(k for k in OWNERS if k in selected)]["errors"].append("Missing dist/index.html")
        if catalog is not None:
            for path, p in pages.items():
                catalog[SITE + path] = dict(title=p.title, description=p.description,
                                             links=sorted({SITE + t for h in p.context
                                                           if (t := local(path, h)) in pages}))
    if "technical" in selected:
        technical(pages, files, args.dist, results["technical"])
    if "schema" in selected:
        schema(pages, results["schema"])
    if "onpage" in selected:
        onpage(pages, args.content, results["onpage"])
    if selected & {"links", "cluster"}:
        edges, context = graph(pages, files, results["links"] if "links" in selected
                               else dict(errors=[], warnings=[]))
        if "links" in selected:
            links(pages, edges, context, results["links"])
        if "cluster" in selected:
            cluster(pages, edges, results["cluster"])
    if "gsc" in selected:
        g = results["gsc"]
        try:
            g.update(gsc_ingest.ingest(args.gsc_dir))
            for key in ("quick_wins", "low_ctr", "competing_pages"):
                if g.get(key):
                    g["warnings"].append(f"Review {len(g[key])} {key} candidates")
        except (ValueError, OSError, csv.Error) as exc:
            g["errors"].append(str(exc))
    counts = dict(html=len(pages), guides=sum(p.guide for p in pages.values()),
                  news=sum(p.news for p in pages.values()),
                  mdx=sum(len(results["onpage"].get(k, {})) for k in ("grades", "words_per_sentence")),
                  gsc_rows=results["gsc"].get("rows", 0))
    return dict(timestamp=datetime.now(timezone.utc).isoformat(), counts=counts, modules=results)


def snapshot(db, report, selected):
    db.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db)
    try:
        conn.execute("""CREATE TABLE IF NOT EXISTS snapshots
            (timestamp TEXT, counts TEXT, warnings INTEGER, errors INTEGER, gsc_clicks INTEGER)""")
        modules = report["modules"]
        gsc = modules["gsc"]
        clicks = (gsc.get("totals") or {}).get("clicks", gsc.get("queries_clicks"))
        # Rolling snapshots overlap. Compare only the explicit previous period.
        if gsc.get("previous") and clicks is not None and gsc["previous"]["clicks"] > clicks:
            gsc["warnings"].append(f"Web clicks fell from {gsc['previous']['clicks']} to {clicks}.")
        for k in selected:
            r = modules[k]
            if "reason" not in r:
                r["status"] = "FAIL" if r["errors"] else "WARN" if r["warnings"] else "PASS"
        for key in ("warnings", "errors"):
            report[key] = sum(len(r[key]) for r in modules.values())
        conn.execute("INSERT INTO snapshots VALUES (?,?,?,?,?)",
                     (report["timestamp"], json.dumps(report["counts"]), report["warnings"],
                      report["errors"], clicks))
        conn.commit()
    finally:
        conn.close()


def markdown(report):
    modules = report["modules"]
    lines = ["# MaternalGuide SEO audit", "", report["timestamp"], "",
             " · ".join(f"{k} {v}" for k, v in report["counts"].items()), "",
             "## Scorecard", "", "| Pillar | Status | Errors | Warnings |",
             "|---|---|---:|---:|"]
    for k, r in modules.items():
        lines.append(f"| {k} | {r['status']} | {len(r['errors'])} | {len(r['warnings'])} |")
    lines.extend(["", "## Top Prioritized Actions", ""])
    actions = []
    for level in ("errors", "warnings"):
        groups = {}
        for k, r in modules.items():
            groups[k] = Counter()
            for issue in r[level]:
                summary = re.sub(r"^(?:/|content[\\/])\S*\s+", "", issue)
                summary = re.sub(r"(?<=length )\d+|(?<=grade )[\d.]+", "outside target", summary)
                summary = re.sub(r"under-linked .*", "under-linked guides", summary)
                groups[k][summary] += 1
        for i in range(10):
            for k, group in groups.items():
                if i < len(group):
                    issue, n = group.most_common(10)[i]
                    actions.append((OWNERS[k], f"{k} · {level[:-1]} · {issue} ({n})"))
    for owner in ("Antigravity", "Claude", "Codex"):
        lines.extend([f"### {owner}", ""])
        lines.extend([f"- {i}. Review {msg}" for i, (who, msg) in enumerate(actions[:10], 1)
                      if who == owner] or ["No top-ten action."])
        lines.append("")
    for k, r in modules.items():
        if r["status"] == "SKIPPED" and not r.get("reason"):
            continue
        lines.extend([f"## {k.title()}", ""])
        if r.get("reason"):
            lines.append(r["reason"])
        if r.get("totals"):
            t = r["totals"]
            lines.append(f"Web · {r['start']} – {r['end']} · {t['clicks']} clicks · "
                         f"{t['impressions']} impressions · CTR {t['ctr']:.2%} · position {t['position']:.2f}")
        for item in r.get("opportunities", []):
            lines.append(f"- Consider {item['source']} → {item['target']}")
        for key in ("stages", "hubs", "tools"):
            for name, n in r.get(key, {}).items():
                lines.append(f"- {key} · {name} · {n} guides")
        for key in ("quick_wins", "low_ctr", "top_queries", "top_pages"):
            if r.get(key):
                lines.extend(["", "### " + key.replace("_", " ").title(), ""])
                for row in r[key]:
                    label = " ".join(filter(None, [row["query"], row["page"]])).replace(chr(96), "'")
                    lines.append(f"- `{label}` · {row['clicks']} clicks · {row['impressions']} impressions · CTR {row['ctr']:.2%} · position {row['position']}")
        lines.extend(f"- {msg}" for msg in (r["errors"] + r["warnings"])[:5])
        lines.append("")
    lines.extend(["## YMYL Lock Confirmation", "",
                  "Read-only inspection. No medical content or evidence edited. "
                  "Trust claims require human verification. New topics require Gate 1. "
                  "Editorial changes require Gates 2–4, validate_site.py and seo_diff_guard.py.", ""])
    return "\n".join(lines)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--all", action="store_true")
    mode.add_argument("--modules", default=",".join(OWNERS))
    parser.add_argument("--dist", type=Path, default="web/dist")
    parser.add_argument("--content", type=Path, default="content")
    parser.add_argument("--gsc-dir", type=Path, default="inbox/gsc")
    parser.add_argument("--report", default="auto")
    parser.add_argument("--json", type=Path)
    parser.add_argument("--db", type=Path, default="tools/seo/seo_history.db")
    parser.add_argument("--fail-on-error", action="store_true")
    args = parser.parse_args(argv)
    selected = {k.strip() for k in args.modules.split(",")}
    if selected - OWNERS.keys():
        parser.error("Unknown module. Choose from " + ", ".join(OWNERS))
    private = "gsc" in selected and (any(args.gsc_dir.glob("*.json")) or any(args.gsc_dir.glob("*.csv")))
    folder = ".local/seo" if private else "docs/seo"
    args.json = args.json or Path(folder) / "latest.json"
    target = f"{folder}/SEO-REPORT-YYYY-MM-DD.md" if args.report == "auto" else args.report
    output = Path(target.replace("YYYY-MM-DD", date.today().isoformat()))
    try:
        root = Path(__file__).resolve().parents[2]
        protected = [root / name for name in ("content", "evidence", "validators", "web")]
        outputs = {p.resolve() for p in (output, args.json, args.db)}
        if len(outputs) != 3 or any(p.is_relative_to(d.resolve()) for p in outputs
                                    for d in [*protected, args.content, args.dist, args.gsc_dir]):
            raise ValueError("Use distinct output paths outside read-only input directories")
        report = audit(args, selected)
        snapshot(args.db, report, selected)
        for path, text in [(output, markdown(report)), (args.json, json.dumps(report, indent=2, ensure_ascii=False))]:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        print(output, report["errors"], "errors,", report["warnings"], "warnings")
        return int(args.fail_on_error and bool(report["errors"]))
    except (OSError, ValueError, sqlite3.Error) as exc:
        print(f"Audit failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
