"""Read one Web reporting period. Never add up projections of the same traffic."""
import csv
from datetime import date, datetime
import json
import math
from pathlib import Path
from urllib.parse import urlsplit

PROPERTY = "sc-domain:maternalguide.org"
MIN_IMPRESSIONS = 100


def valid_page(value):
    if not isinstance(value, str):
        return False
    url = urlsplit(value)
    return (url.scheme == "https" and url.netloc == "maternalguide.org"
            and not url.fragment and not any(c.isspace() for c in value))


def metrics(row):
    result = {}
    for key in ("clicks", "impressions", "ctr", "position"):
        v = row.get(key) if isinstance(row, dict) else None
        if type(v) not in (int, float) or not math.isfinite(v) or v < 0:
            raise ValueError(f"Invalid GSC {key}")
        if key in ("clicks", "impressions"):
            if not float(v).is_integer():
                raise ValueError(f"Invalid GSC {key}")
            v = int(v)
        result[key] = v
    if result["ctr"] > 1 or result["clicks"] > result["impressions"]:
        raise ValueError("Invalid GSC ratio or counts")
    return result


def period(data):
    if (not isinstance(data, dict) or data.get("property") != PROPERTY
            or data.get("search_type", "web") != "web"):
        raise ValueError("Expected MaternalGuide Search Console Web")
    start, end = (date.fromisoformat(str(data.get(k))) for k in ("start", "end"))
    fetched = datetime.fromisoformat(str(data.get("fetched_at")).replace("Z", "+00:00"))
    if start > end or fetched.tzinfo is None:
        raise ValueError("Invalid GSC date range or timezone")
    return start, end, fetched


def known(query):
    return isinstance(query, str) and query.strip().lower() not in ("", "(unknown)", "(not set)")


def read_performance(path):
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    start, end, _ = period(data)
    if "totals" not in data:
        raise ValueError("Missing GSC totals")
    info = {key: data[key] for key in ("start", "end", "fetched_at", "property")}
    info["source"] = path.name
    for key in ("totals", "previous"):
        info[key] = metrics(data[key]) if data.get(key) is not None else None
    rows, daily = [], {}
    for group, keys in (("daily", ["date"]), ("pages", ["page"]),
                        ("queries", ["query"]), ("pairs", ["query", "page"])):
        if not isinstance(data.get(group, []), list):
            raise ValueError(f"Invalid GSC {group}")
        seen = set()
        for raw in data.get(group, []):
            row = metrics(raw)
            dims = tuple(raw.get(k) for k in keys)
            if not all(isinstance(v, str) and v.strip() for v in dims) or dims in seen:
                raise ValueError(f"Invalid or duplicate GSC {group} row")
            seen.add(dims)
            if group == "daily":
                if not start <= date.fromisoformat(raw["date"]) <= end:
                    raise ValueError("GSC day outside period")
                daily[raw["date"]] = row
                continue
            page = raw.get("page") if "page" in keys else None
            if "page" in keys and not valid_page(page):
                raise ValueError("Unexpected GSC page")
            rows.append(dict(row, query=raw.get("query") if "query" in keys else None, page=page))
    info["daily"] = [dict(daily[d], date=d) for d in sorted(daily)]
    if info["totals"] is None:
        return dict(info, status="SKIPPED", reason="Search Console has no totals for this period")
    return dict(info, **summarize(rows, [path.name], json_source=True))


def number(value):
    n = float(value.strip().replace(",", "").rstrip("%"))
    if not math.isfinite(n) or n < 0:
        raise ValueError(f"Invalid metric {value!r}")
    return n


def ingest(folder, *, csv_only=False):
    path = Path(folder) / "performance.json"
    if path.is_file() and not csv_only:
        return read_performance(path)
    rows = []
    files = []
    for path in sorted(Path(folder).glob("*")):
        if path.name.lower() not in {"queries.csv", "pages.csv", "queries-pages.csv"}:
            continue
        files.append(path.name)
        with path.open(encoding="utf-8-sig", newline="") as stream:
            reader = csv.DictReader(stream)
            for line, raw in enumerate(reader, 2):
                try:
                    data = {k.strip().lower().removeprefix("top "): v.strip()
                            for k, v in raw.items()}
                    ctr = number(data["ctr"]) / (100 if data["ctr"].endswith("%") else 1)
                    query = data.get("queries") or data.get("query")
                    page = data.get("pages") or data.get("page")
                    if not (query or page) or ctr > 1:
                        raise ValueError("Invalid dimension or CTR")
                    rows.append(dict(query=query, page=page, ctr=ctr,
                                     impressions=int(number(data["impressions"])),
                                     clicks=int(number(data["clicks"])),
                                     position=number(data["position"])))
                except (ValueError, KeyError, AttributeError) as exc:
                    raise ValueError(f"{path.name} line {line}: {exc}") from exc
    if not rows:
        return dict(status="SKIPPED", reason="No GSC export rows")
    return summarize(rows, files)


def summarize(rows, files, json_source=False):
    count = len(rows)
    rows = [r for r in rows if r["query"] is None or known(r["query"])]
    rows.sort(key=lambda r: r["impressions"], reverse=True)
    result = dict(files=files, rows=count, anonymous_rows=count-len(rows),
                  quick_wins=[r for r in rows if 4 <= r["position"] <= 20
                              and r["impressions"] >= MIN_IMPRESSIONS][:10],
                  low_ctr=[r for r in rows if 0 < r["position"] <= 5 and r["ctr"] < .03
                           and (not json_source or r["impressions"] >= MIN_IMPRESSIONS)][:10])
    for label, key, other in [("queries", "query", "page"), ("pages", "page", "query")]:
        group = [r for r in rows if r[key] and not r[other]]
        result["top_" + label] = sorted(group, key=lambda r: -r["clicks"])[:10]
        result[label + "_clicks"] = (sum(r["clicks"] for r in group)
                                      if group and not json_source else None)
    pairs = {}
    for r in rows:
        if r["page"] and r["query"]:
            pairs.setdefault(r["query"], set()).add(r["page"])
    result["competing_pages"] = {q: sorted(p) for q, p in pairs.items() if len(p) > 1}
    return result
