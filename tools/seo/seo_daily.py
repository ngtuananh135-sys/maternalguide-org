"""Private, read-only morning run for the MaternalGuide SEO agent."""
import argparse
from contextlib import closing
from datetime import date, datetime, timedelta
import json
import os
import re
from collections import Counter
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys
import tarfile
import tempfile
from types import SimpleNamespace

import growth
import gsc_ingest as gsc
import seo_audit as audit

ROOT = Path(__file__).resolve().parents[2]
INBOX = ROOT / "inbox/gsc"
OUT = ROOT / ".local/seo"
ACTIONS = {"ctr": "Kiểm tra tiêu đề và mô tả", "links": "Kiểm tra liên kết nội bộ",
           "decay": "Tìm nguyên nhân sụt giảm"}


def write(path, value):
    if not isinstance(value, str):
        value = json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    temp = path.with_suffix(path.suffix + ".part")
    temp.write_text(value, encoding="utf-8")
    temp.replace(path)


def check_site(site, inbox):
    catalog = {}
    args = SimpleNamespace(content=site / "content", dist=site / "web/dist", gsc_dir=inbox)
    report = audit.audit(args, set(audit.OWNERS), catalog)
    audit.snapshot(Path(":memory:"), report, audit.OWNERS)
    return report, catalog


def build_and_check(revision, folder):
    # Use the tracked source in isolation, even when the main workspace has uncommitted work.
    with tempfile.TemporaryDirectory(prefix="build-", dir=OUT) as temp:
        site = Path(temp)
        with (folder / "build.log").open("wb") as log:
            with subprocess.Popen(["git", "archive", "--format=tar", revision, "--",
                                   "web", "content", "data", "evidence", "public"],
                                  cwd=ROOT, stdout=subprocess.PIPE, stderr=log) as proc:
                with tarfile.open(fileobj=proc.stdout, mode="r|") as archive:
                    archive.extractall(site, filter="data")
                proc.stdout.read()
                if proc.wait():
                    raise RuntimeError("git archive")
            npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
            if not npm:
                raise RuntimeError("npm")
            for args in (["ci", "--offline", "--no-fund", "--no-audit"], ["run", "build"]):
                subprocess.run([npm, *args], check=True, cwd=site / "web", stdout=log,
                               stderr=subprocess.STDOUT, env={**os.environ, "ASTRO_TELEMETRY_DISABLED": "1"})
        return check_site(site, INBOX)


def load_changes(inbox):
    changes = []
    baseline = inbox / "discovery26-baseline.json"
    if baseline.is_file():
        data = growth.read_json(baseline)
        if (data.get("property") != gsc.PROPERTY or not data["commit"].startswith("2f78b3b")
                or len({row["url"] for row in data["rows"]}) != 26):
            raise ValueError("Nhóm 26 URL chưa xác nhận được")
        # 19 Dec 2026 at 18:40 VN was 19 Dec at 03:40 Pacific.
        changes.extend(dict(date="2026-12-19", page=r["url"], kind="links", ref=data["commit"])
                       for r in data["rows"])
    for file in sorted(inbox.glob("seo-changes-*.json")):
        items = growth.read_json(file)
        if not isinstance(items, list):
            raise ValueError(f"Nhật ký {file.name} cần danh sách thay đổi")
        changes.extend(items)
    return changes


def context(inbox, day, performance, warnings):
    extra = {}
    for key, filename in (("ga4", "traffic.json"), ("index", f"inspection-{day}.json")):
        try:
            data = growth.read_json(inbox / filename)
            if key == "ga4":
                expected = growth.read_json(inbox / "seo-settings.json")["ga4_property"]
                if (not isinstance(expected, str) or not expected.isdigit() or data["property"] != expected
                        or any(data[k] != performance.get(k) for k in ("start", "end"))
                        or any(type(data[k]) != int or data[k] < 0 for k in ("sessions", "activeUsers", "screenPageViews"))):
                    raise ValueError
                if datetime.fromisoformat(data["fetched_at"]).astimezone(growth.VN).date() != day:
                    raise ValueError
                extra[key] = {k: data[k] for k in ("sessions", "activeUsers", "screenPageViews")}
            else:
                if (data["property"] != gsc.PROPERTY or
                        datetime.fromisoformat(data["checked_at"]).astimezone(growth.VN).date() != day):
                    raise ValueError
                report = data["page_indexing_report"]
                extra[key] = {k: report[k] for k in ("last_update", "indexed", "not_indexed")}
                extra[key]["sample"] = data.get("discovery26", {}).get("summary", {})
        except (OSError, AttributeError, KeyError, ValueError, TypeError):
            warnings.append(f"Thiếu hoặc sai kỳ dữ liệu {filename}.")
    return extra


def analyze(db, inbox, day, performance, warnings):
    growth.initialize(db)
    extra = context(inbox, day, performance, warnings)
    db.execute("SAVEPOINT import_log")
    try:
        changes = load_changes(inbox)
        growth.register(db, changes)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        db.execute("ROLLBACK TO import_log")
        warnings.append(f"Kiểm tra nhật ký thay đổi trước khi đánh giá. {exc}")
        extra["invalid_changes"] = True
    finally:
        db.execute("RELEASE import_log")
    totals = performance.get("totals")
    fresh = False
    details = {}
    if totals:
        start, end, fetched = gsc.period(performance)
        fresh = (fetched.astimezone(growth.VN).date() == day and end == day-growth.ONE
                 and end-start == 27*growth.ONE)
        if not fresh:
            warnings.append(f"Bản Web lấy lúc {fetched.isoformat()} đã cũ hoặc sai kỳ 28 ngày. Tạm dừng xếp ưu tiên.")
        else:
            growth.store_days(db, [dict(r, Date=r["date"], page="*") for r in performance["daily"]],
                              fetched.timestamp())
            try:
                details = growth.detail(growth.read_json(inbox / f"seo-web-{day}.json"),
                                        str(start), str(end), day)
                if details["partial"]:
                    warnings.append("Đã chạm giới hạn dòng ở " + ", ".join(details["partial"]) + ".")
                if any(not details[k] for k in growth.DIMS):
                    warnings.append("Một số bảng chi tiết chưa có dòng. Chưa thể suy ra số 0.")
                growth.store_days(db, details["page_days"], details["fetched"])
            except (ValueError, OSError, TypeError, KeyError, OverflowError) as exc:
                warnings.append(f"Thiếu dữ liệu Web chi tiết hợp lệ. Dùng danh sách rút gọn. {exc}")
    else:
        warnings.append("Chưa có tổng Web hợp lệ. Không thay số liệu chưa biết bằng 0.")
    site_days = growth.series(db, "*")
    latest = max(site_days, default=None)
    # Allow three days for recent Web data to settle. This is not a final-data guarantee.
    through = min(day - 3*growth.ONE, date.fromisoformat(latest)) if latest and fresh else None
    reviews, trends = growth.reviews(db, through) if not extra.get("invalid_changes") else ([], [])
    if through:
        extra["comparisons"] = {str(n): growth.comparison(site_days, through-(2*n-1)*growth.ONE,
                                                         through-(n-1)*growth.ONE, n) for n in (7, 28)}
    if fresh:
        daily = performance["daily"]
        if daily and daily[-1]["date"] == str(end):
            extra["recent"] = daily[-1]
            if len(daily) > 1 and daily[-2]["date"] == str(end-growth.ONE):
                extra["yesterday"] = growth.comparison(site_days, end-growth.ONE, end, 1)
        else:
            warnings.append("Google chưa trả dòng cho ngày cuối kỳ.")
        pairs = details.get("pairs", [])
        pages = details.get("pages") or performance["top_pages"]
        extra["keywords"] = growth.keywords(db, pairs, day)
        extra["coverage"] = dict(pairs=len(pairs), pages=len(pages), page_days=len(details.get("page_days", [])))
        extra["priorities"] = growth.priorities(db, pages, pairs, through, trends)
    return dict(extra, totals=totals, through=str(through) if through else None,
                reviews=reviews, trends=trends, start=performance.get("start"), end=performance.get("end"))


def safe(value):
    return re.sub(r"[\x00-\x1f|<>\[\]\x60]", " ", str(value))


def delta(v):
    if not v:
        return "chưa đủ ngày để so sánh"
    text = f"{v['clicks']:+} lượt nhấp, {v['impressions']:+} lượt hiển thị"
    if v["ctr_pp"] is not None:
        text += f", CTR {v['ctr_pp']:+.2f} điểm phần trăm, vị trí {v['position']:+.2f}"
    return text


def render(r):
    lines = [f"# MaternalGuide · SEO ngày {r['day']}", "", "## Google Tìm kiếm trên web", ""]
    t = r["totals"]
    if t:
        lines += [f"{r['start']} – {r['end']} · **{t['clicks']} lượt nhấp** · {t['impressions']} lượt hiển thị "
                  f"· CTR {t['ctr']:.2%} · vị trí trung bình {t['position']:.2f}.", ""]
    if "recent" in r:
        v = r["recent"]
        lines += [f"Ngày {v['date']} có {v['clicks']} lượt nhấp và {v['impressions']} lượt hiển thị. "
                  f"So với ngày liền trước, {delta(r.get('yesterday'))}. Số liệu mới có thể thay đổi.", ""]
    if r.get("comparisons"):
        lines += [f"So sánh đến {r['through']} với kỳ liền trước. Vị trí giảm là cải thiện.", ""]
        lines += [f"- {n} ngày · {delta(diff)}." for n, diff in r["comparisons"].items()]
    if "ga4" in r:
        v = r["ga4"]
        lines += ["", f"GA4 cùng kỳ, tất cả nguồn · {v['sessions']} phiên, {v['activeUsers']} người dùng "
                  f"đang hoạt động và {v['screenPageViews']} lượt xem."]
    if "index" in r:
        v = r["index"]
        lines += ["", f"Chỉ mục toàn miền cập nhật {v['last_update']} · {v['indexed']} URL đã vào chỉ mục "
                  f"và {v['not_indexed']} URL chưa vào."]
        s = v["sample"]
        if "indexed" in s and "verified" in s:
            lines += [f"Nhóm theo dõi riêng · {s['indexed']}/26 đã vào chỉ mục, {s['verified']}/26 có kết quả xác minh."]
    lines += ["", "## Ưu tiên hôm nay", ""]
    if "coverage" in r:
        c = r["coverage"]
        lines += [f"Đã đọc {c['pages']} trang, {c['pairs']} cặp truy vấn và trang, {c['page_days']} dòng theo ngày và trang. "
                  "Các bảng có thể khác tổng toàn miền.", ""]
    if not any(p["ready"] for p in r.get("priorities", [])):
        lines += [f"Chưa có trang đủ bằng chứng để thử thay đổi. Ngưỡng đề xuất là {gsc.MIN_IMPRESSIONS} lượt hiển thị mỗi trang.", ""]
    for row in r.get("priorities", []):
        pair = row["pair"]
        task = ACTIONS[row["kind"]] if row["ready"] else "Theo dõi"
        page = row["page"]
        name = safe(row.get("title") or page.rstrip("/").split("/")[-1])
        lines += [f"- **{task}** · [{name}]({page}) · {row['impressions']} hiển thị, "
                  f"{row['clicks']} nhấp, CTR {row['ctr']:.2%}, vị trí {row['position']:.2f}."]
        if pair:
            lines += [f"  - Truy vấn ghi nhận trên trang · “{safe(pair['query'])}” · {pair['impressions']} hiển thị."]
        if row["week"]:
            lines += [f"  - Thay đổi 7 ngày · {delta(row['week'])}."]
        if row.get("source"):
            lines += [f"  - Kiểm tra mức phù hợp của liên kết từ [trang cùng ngôn ngữ]({row['source']})."]
    kw = r.get("keywords", {})
    if kw.get("count"):
        lines += ["", "## Nhu cầu tìm kiếm", "",
                  f"{kw['count']} truy vấn dùng được. Đã lọc {kw['filtered']} dòng chứa toán tử hoặc chuỗi bất thường.",
                  "Đây là lần ghi nhận đầu. Chưa đánh dấu từ khóa mới." if kw["baseline"] else
                  f"{len(kw['new'])} truy vấn lần đầu thấy trong mẫu. " + ", ".join(map(safe, kw["new"][:8])),
                  f"Có {len(kw['competing'])} truy vấn xuất hiện trên nhiều URL. Cần xem ý định và ngôn ngữ trước khi kết luận."]
        for q, urls in list(kw["competing"].items())[:3]:
            lines += [f"- {safe(q)} · " + " · ".join(f"[URL {i}]({u})" for i, u in enumerate(urls, 1))]
        if kw.get("movement"):
            lines += ["", "Vị trí của cùng cặp truy vấn và trang qua hai kỳ 28 ngày liên tiếp", ""]
            for m in kw["movement"][:5]:
                lines += [f"- [{safe(m['query'])}]({m['page']}) · {m['previous_position']:.2f} → {m['position']:.2f}."]
    lines += ["", "## Đo hiệu quả sau phát hành", ""]
    if not r["reviews"]:
        lines.append("Chưa có nhật ký thay đổi hợp lệ để đánh giá.")
    for n in growth.WINDOWS:
        rows = [x for x in r["reviews"] if x["days"] == n]
        if rows:
            counts = Counter(x["status"] for x in rows)
            due = min((x["due"] for x in rows if x["status"] == "pending"), default=None)
            lines += [f"- {n} ngày · {counts['measured']} đủ mẫu, {counts['small']} ít dữ liệu, "
                      f"{counts['overlap']} trùng lần sửa, {counts['missing']} thiếu ngày, {counts['pending']} đang chờ."
                      + (f" Kỳ gần nhất đang chờ kết thúc ngày {due}." if due else "")]
            for x in [v for v in rows if v["status"] == "measured"][:5]:
                lines += [f"  - [{safe(x['kind'])}]({x['page']}) · {delta(x)}."]
    lines += ["", "Các kỳ đo bỏ ngày phát hành và chờ dữ liệu ít nhất 3 ngày. Chênh lệch chưa chứng minh quan hệ nhân quả."]
    for x in r["trends"]:
        lines += [f"- {safe(x['kind'])} · {x['days']} ngày · {x['up']}/{x['pages']} trang tăng, "
                  f"trung vị {x['median_clicks']:+} lượt nhấp."]
    lines += ["", "## Kế hoạch biên tập", "", *r["cadence"]]
    if r.get("research"):
        lines += ["", f"[Đối chiếu nguồn và khoảng trống nội dung]({r['research']})"]
    if r.get("editorial"):
        lines += ["", f"[Đề xuất tiêu đề, mô tả và liên kết]({r['editorial']})"]
    lines += ["", "## Phạm vi kiểm tra", "", f"Bản dựng cục bộ {r['revision']} · {r['score']}.",
              "Tối ưu kỹ thuật được kiểm tra riêng trước khi triển khai. Nội dung y tế phải qua đủ các bước kiểm duyệt.",
              "", "[Kiểm tra 6 nhóm](audit.md) · [Chi tiết theo trang](analysis.json)"]
    if r["warnings"]:
        lines += ["", "## Dữ liệu còn thiếu", ""] + ["- " + safe(w) for w in r["warnings"]]
    return "\n".join(lines) + "\n"


def schedule(report, folder, day):
    queue = ["- Hằng ngày · kiểm tra các trang ưu tiên và những lần sửa đã đến hạn đo."]
    research = []
    for path in folder.parent.glob("????-??-??/research.md"):
        try:
            stamp = date.fromisoformat(path.parent.name)
        except ValueError:
            continue
        if stamp <= day and path.stat().st_size:
            research.append(stamp)
    last = max(research, default=None)
    report["research_due"] = not last or (day-last).days >= 3
    if report["research_due"]:
        queue.append("- Đến kỳ đối chiếu các trang cùng trả lời một nhu cầu tìm kiếm tại Mỹ.")
    if last:
        report["research"] = f"../{last}/research.md"
        queue.append(f"- Lần đối chiếu gần nhất ngày {last}. Kỳ tiếp theo từ {last+timedelta(days=3)}.")
    if day.weekday() == 0:
        queue.append("- Thứ Hai · chọn 5–10 URL để kiểm tra theo chủ đề và ngôn ngữ, ghi rõ các trang chỉ theo dõi.")
    if day.day == 1:
        queue.append("- Đầu tháng · xem lại kết quả 7, 14, 28 ngày và ưu tiên chủ đề tháng tới.")
    report["editorial"] = "editorial.md" if (folder / "editorial.md").is_file() else None
    report["cadence"] = queue


def annotate(rows, catalog):
    for r in rows:
        url = r["page"]
        page = catalog.get(url)
        if not page:
            continue
        r.update(title=page["title"], description=page["description"])
        if r["kind"] != "links" or not r["ready"]:
            continue
        # Shortlist only unlinked pages with shared subject terms, for manual inspection.
        def terms(title):
            common = set("guide maternalguide for your baby babies you how when pregnancy during what safety "
                         "postpartum warning signs call doctor before after clinical about "
                         "para del las una que los embarazo guía antes bebés bebé con and the toddlers".split())
            return set(re.findall(r"[^\W\d_]{4,}", title.lower())) - common
        target = terms(page["title"])
        matches = [(len(terms(v["title"]) & target), k) for k, v in catalog.items()
                   if url != k and url not in v["links"] and ("/es/" in k) == ("/es/" in url)
                   and "/stage-" in k]
        if matches:
            score, source = max(matches)
            if score >= 2:
                r["source"] = source


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--site", type=Path, help="Use an existing build root containing web/dist and content")
    mode.add_argument("--render", action="store_true", help="Link today's reviewed research and editorial notes")
    parser.add_argument("--label", help="Commit for an existing build")
    args = parser.parse_args()
    day = datetime.now(growth.VN).date()
    folder = OUT / str(day)
    folder.mkdir(parents=True, exist_ok=True)
    if args.render:
        result = growth.read_json(folder / "analysis.json")
        schedule(result, folder, day)
        write(folder / "analysis.json", result)
        write(folder / "SEO.md", render(result))
        print(folder / "SEO.md")
        return 0
    warnings = []
    try:
        if args.site:
            revision = args.label or "thư mục do người chạy chọn"
            report, catalog = check_site(args.site.resolve(), INBOX)
        else:
            revision = subprocess.check_output(["git", "rev-parse", "--verify", "origin/main^{commit}"],
                                               cwd=ROOT, text=True).strip()
            report, catalog = build_and_check(revision, folder)
        score = (f"{report['counts']['html']} trang HTML, {report['counts']['guides']} hướng dẫn, "
                 f"{report['counts']['news']} bản tin, {report['errors']} lỗi và {report['warnings']} cảnh báo")
    except (OSError, RuntimeError, tarfile.TarError, subprocess.SubprocessError) as exc:
        warnings.append(f"Không dựng được phiên bản nguồn. Kiểm tra build.log. {exc}")
        revision, score, catalog = "chưa xác minh", "chỉ kiểm tra dữ liệu", {}
        report = audit.audit(SimpleNamespace(gsc_dir=INBOX), {"gsc"})
        audit.snapshot(Path(":memory:"), report, ["gsc"])
    perf = report["modules"]["gsc"]
    warnings.extend(perf["errors"])
    with closing(sqlite3.connect(OUT / "history.db")) as db, db:
        result = analyze(db, INBOX, day, perf, warnings)
        annotate(result.get("priorities", []), catalog)
        result.update(day=str(day), warnings=warnings, revision=revision, score=score)
        schedule(result, folder, day)
        # A failed retry must not replace a sound report from earlier on the same date.
        previous = folder / "analysis.json"
        if previous.exists() and warnings:
            old = growth.read_json(previous)
            if not old.get("warnings"):
                folder = folder / "partial"
                folder.mkdir(exist_ok=True)
                for key in ("research", "editorial"):
                    if result.get(key):
                        result[key] = "../" + result[key]
        write(folder / "audit.json", report)
        write(folder / "audit.md", audit.markdown(report))
        write(folder / "analysis.json", result)
        write(folder / "SEO.md", render(result))
    print(folder / "SEO.md", score, result.get("coverage"))
    print("research_due", result["research_due"], "warnings", warnings)
    return int(bool(report["errors"] or not catalog or not result["totals"]))


if __name__ == "__main__":
    sys.exit(main())
