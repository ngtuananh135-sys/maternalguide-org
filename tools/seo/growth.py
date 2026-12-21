"""Search Console Web signals. Inputs are separate projections, not additive."""
from collections import defaultdict
from datetime import date, timedelta, timezone
import json
from statistics import median
import re

import gsc_ingest as gsc

DIMS = {"pairs": ["query", "page"], "pages": ["page"], "page_days": ["Date", "page"]}
WINDOWS = (7, 14, 28)
ONE = timedelta(days=1)
VN = timezone(timedelta(hours=7))


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def detail(data, start, end, day):
    """Validate the actual Supermetrics column IDs and complete snapshot before saving."""
    first, last, fetched = gsc.period(data)
    if (data.get("search_type") != "web" or (first.isoformat(), last.isoformat()) != (start, end)
            or fetched.astimezone(VN).date() != day):
        raise ValueError("Sai kỳ, loại tìm kiếm hoặc ngày tải dữ liệu chi tiết")
    result = {"partial": [], "fetched": fetched.timestamp()}
    for key, dims in DIMS.items():
        table = data.get(key)
        fields = dims + ["clicks", "impressions", "ctr", "position"]
        if (not isinstance(table, dict) or table.get("fields") != fields
                or not isinstance(table.get("rows"), list) or type(table.get("limit")) != int
                or table["limit"] < len(table["rows"]) or table["limit"] <= 0):
            raise ValueError(f"Bảng {key} không đúng cấu trúc")
        if len(table["rows"]) == table["limit"]:
            result["partial"].append(key)
        result[key] = []
        seen = set()
        for raw in table["rows"]:
            if not isinstance(raw, list) or len(raw) != len(fields):
                raise ValueError(f"Thiếu cột trong {key}")
            row = dict(zip(fields, raw))
            values = gsc.metrics(row)
            ident = tuple(row[k] for k in dims)
            if (not all(isinstance(v, str) for v in ident) or ident in seen
                    or not gsc.valid_page(row["page"])):
                raise ValueError(f"URL hoặc khóa dòng không hợp lệ trong {key}")
            seen.add(ident)
            if "Date" in row and not first <= date.fromisoformat(row["Date"]) <= last:
                raise ValueError("Ngày ngoài kỳ đo")
            if "query" in row and not gsc.known(row["query"]):
                continue
            result[key].append({**row, **values})
    return result


def initialize(db):
    db.execute("""CREATE TABLE IF NOT EXISTS web_days(
        day TEXT, page TEXT, clicks INTEGER, impressions INTEGER, position REAL, fetched REAL,
        PRIMARY KEY (page, day))""")
    db.execute("""CREATE TABLE IF NOT EXISTS keywords(
        query TEXT, page TEXT, first_seen TEXT, PRIMARY KEY (query, page))""")
    db.execute("""CREATE TABLE IF NOT EXISTS query_windows(
        observed TEXT, query TEXT, page TEXT, impressions INTEGER, position REAL,
        PRIMARY KEY (observed,query,page))""")
    db.execute("""CREATE TABLE IF NOT EXISTS changes(
        day TEXT, page TEXT, kind TEXT, ref TEXT, PRIMARY KEY (day, page, kind, ref))""")


def store_days(db, rows, fetched):
    # Updating a rolling export must not add today's counts to yesterday's copy.
    db.executemany("""INSERT INTO web_days VALUES (:Date,:page,:clicks,:impressions,:position,:fetched)
        ON CONFLICT(page,day) DO UPDATE SET clicks=excluded.clicks,impressions=excluded.impressions,
        position=excluded.position,fetched=excluded.fetched WHERE excluded.fetched >= web_days.fetched""",
                   (dict(r, fetched=fetched) for r in rows))


def organic_query(q):
    return (gsc.known(q) and len(q) <= 110 and not re.search(
        r"(?:^|\s)-?(?:site|inurl|intitle|filetype):|https?://|[\r\n<>]", q, re.I))


def keywords(db, pairs, day):
    usable = [p for p in pairs if organic_query(p["query"])]
    previous = {r[0] for r in db.execute("SELECT DISTINCT query FROM keywords WHERE first_seen < ?", (str(day),))}
    db.executemany("INSERT OR IGNORE INTO keywords VALUES (?,?,?)",
                   ((r["query"], r["page"], str(day)) for r in usable))
    # Match adjacent, non-overlapping 28-day windows, never a ranked list by row number.
    old = {(q, url): (impr, pos) for q, url, impr, pos in db.execute(
        "SELECT query,page,impressions,position FROM query_windows WHERE observed=?",
        (str(day - 28*ONE),))}
    db.executemany("INSERT OR REPLACE INTO query_windows VALUES (?,?,?,?,?)",
                   ((str(day), r["query"], r["page"], r["impressions"], r["position"]) for r in usable))
    movement = []
    grouped = defaultdict(set)
    for row in usable:
        grouped[row["query"]].add(row["page"])
        before = old.get((row["query"], row["page"]))
        if before and min(before[0], row["impressions"]) >= gsc.MIN_IMPRESSIONS:
            movement.append(dict(row, previous_position=before[1], change=round(row["position"]-before[1], 2)))
    new = set(grouped) - previous if previous else set()
    ranked = sorted(usable, key=lambda r: (-r["impressions"], r["query"], r["page"]))
    movement.sort(key=lambda row: -abs(row["change"]))
    return dict(baseline=not previous, count=len(grouped), filtered=len(pairs)-len(usable), movement=movement,
                new=sorted(new), top=ranked[:10],
                competing={q: sorted(urls) for q, urls in grouped.items() if len(urls) > 1})


def window(days, start, n):
    values = [days.get(str(start + ONE*i)) for i in range(n)]
    if any(v is None for v in values):
        return None
    clicks = sum(v[0] for v in values)
    impressions = sum(v[1] for v in values)
    return dict(clicks=clicks, impressions=impressions,
                ctr=clicks/impressions if impressions else None,
                position=sum(v[1]*v[2] for v in values)/impressions if impressions else None)


def comparison(days, start, after, n):
    a, b = window(days, start, n), window(days, after, n)
    if a is None or b is None:
        return None
    return dict(before=a, after=b, days=n,
                clicks=b["clicks"]-a["clicks"], impressions=b["impressions"]-a["impressions"],
                ctr_pp=round(100*(b["ctr"]-a["ctr"]), 3) if None not in (a["ctr"], b["ctr"]) else None,
                position=round(b["position"]-a["position"], 2)
                if None not in (a["position"], b["position"]) else None)


def series(db, page):
    return {day: (c, i, p) for day, c, i, p in db.execute(
        "SELECT day,clicks,impressions,position FROM web_days WHERE page=?", (page,))}


def register(db, changes):
    for row in changes:
        if (not isinstance(row, dict) or not gsc.valid_page(row.get("page"))
                or not all(isinstance(row.get(k), str) and row[k].strip() for k in ("ref", "kind"))):
            raise ValueError("Thiếu bằng chứng thay đổi hoặc URL sai")
        day = date.fromisoformat(str(row.get("date")))
        db.execute("INSERT OR IGNORE INTO changes VALUES (?,?,?,?)",
                   (str(day), row["page"], row["kind"], row["ref"]))


def reviews(db, through):
    """Use complete disjoint windows in GSC Pacific dates. Exclude the deployment day."""
    output, by_kind = [], defaultdict(list)
    records = db.execute("SELECT day,page,kind,ref FROM changes ORDER BY day,page").fetchall()
    dates = defaultdict(list)
    for stamp, page, _, _ in records:
        dates[page].append(date.fromisoformat(stamp))
    for stamp, page, kind, ref in records:
        days = series(db, page)
        changed = date.fromisoformat(stamp)
        for n in WINDOWS:
            start, end = changed - n*ONE, changed + n*ONE
            item = dict(day=stamp, page=page, kind=kind, ref=ref, days=n, due=str(end))
            if through is None or end > through:
                status = "pending"
            elif sum(start <= t <= end for t in dates[page]) != 1:
                status = "overlap"
            elif (diff := comparison(days, start, changed + ONE, n)) is None:
                status = "missing"
            else:
                item.update(diff)
                status = "measured" if min(diff[k]["impressions"] for k in ("before", "after")) >= gsc.MIN_IMPRESSIONS else "small"
                if status == "measured":
                    by_kind[kind, n].append(item)
            output.append(dict(item, status=status))
    # A URL contributes once per strategy and window, never three votes for one edit.
    trends = []
    for (kind, n), items in by_kind.items():
        unique = {r["page"]: r for r in items}
        if len(unique) < 3:
            continue
        deltas = [r["clicks"] for r in unique.values()]
        trends.append(dict(kind=kind, days=n, pages=len(deltas), median_clicks=median(deltas),
                           up=sum(d > 0 for d in deltas), down=sum(d < 0 for d in deltas)))
    return output, trends


def priorities(db, pages, pairs, through, trends):
    evidence = {}
    for pair in sorted(pairs, key=lambda r: -r["impressions"]):
        if organic_query(pair["query"]):
            evidence.setdefault(pair["page"], pair)
    preferred = {r["kind"] for r in trends if r["days"] == 28 and r["median_clicks"] > 0
                 and r["up"]*3 >= 2*r["pages"]}
    candidates = []
    for row in pages:
        url, pos, count = row["page"], row["position"], row["impressions"]
        if not count or not 0 < pos:
            continue
        diff = comparison(series(db, url), through - 13*ONE, through - 6*ONE, 7) if through else None
        if (diff and min(diff[k]["impressions"] for k in ("before", "after")) >= gsc.MIN_IMPRESSIONS
                and diff["clicks"] < 0 and diff["clicks"] <= -0.2*diff["before"]["clicks"]):
            kind = "decay"
        elif pos <= 5 and row["ctr"] < .03:
            kind = "ctr"
        elif 4 <= pos <= 20:
            kind = "links"
        else:
            continue
        ready = kind == "decay" or count >= gsc.MIN_IMPRESSIONS
        candidates.append(dict(row, kind=kind, ready=ready, pair=evidence.get(url), week=diff,
                               favored=ready and kind in preferred))
    candidates.sort(key=lambda r: (not r["ready"], r["kind"] != "decay", not r["favored"],
                                   r["position"] > 10, -r["impressions"], r["page"]))
    return candidates[:10]
