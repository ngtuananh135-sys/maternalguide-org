"""Offline ingestion of English Search Console performance exports."""
import csv
import math
from pathlib import Path


def number(value):
    n = float(value.strip().replace(",", "").rstrip("%"))
    if not math.isfinite(n) or n < 0:
        raise ValueError(f"Invalid metric {value!r}")
    return n


def ingest(folder):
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
    rows.sort(key=lambda r: r["impressions"], reverse=True)
    result = dict(files=files, rows=len(rows),
                  quick_wins=[r for r in rows if 4 <= r["position"] <= 20
                              and r["impressions"] >= 100][:10],
                  low_ctr=[r for r in rows if 0 < r["position"] <= 5 and r["ctr"] < .03][:10])
    for label, key, other in [("queries", "query", "page"), ("pages", "page", "query")]:
        group = [r for r in rows if r[key] and not r[other]]
        result["top_" + label] = sorted(group, key=lambda r: -r["clicks"])[:10]
        result[label + "_clicks"] = sum(r["clicks"] for r in group) if group else None
    pairs = {}
    for r in rows:
        if r["page"] and r["query"]:
            pairs.setdefault(r["query"], set()).add(r["page"])
    result["competing_pages"] = {q: sorted(p) for q, p in pairs.items() if len(p) > 1}
    return result
