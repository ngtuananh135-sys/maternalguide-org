"""Validate a staged Search Console Web export before atomically replacing today's detail."""
from datetime import datetime
import json
from pathlib import Path
import sys

import growth
import gsc_ingest as gsc


def install(inbox, staged, day):
    start, end, fetched = gsc.period(growth.read_json(inbox / "performance.json"))
    if (end != day - growth.ONE or fetched.astimezone(growth.VN).date() != day
            or (end-start).days != 27):
        raise ValueError("Cần báo cáo Web 28 ngày của hôm nay")
    data = growth.read_json(staged)
    checked = growth.detail(data, str(start), str(end), day)
    target = inbox / f"seo-web-{day}.json"
    if not any(checked[k] for k in growth.DIMS):
        raise ValueError("Không có dòng chi tiết, giữ nguyên dữ liệu trước")
    if target.exists():
        old = growth.detail(growth.read_json(target), str(start), str(end), day)
        if (checked["fetched"] < old["fetched"] or any(old[k] and not checked[k] for k in growth.DIMS)
                or set(checked["partial"]) - set(old["partial"])):
            raise ValueError("Bản mới cũ hơn hoặc thiếu bảng, giữ nguyên dữ liệu trước")
    # Keep only the requested report fields. Never persist connector metadata or tokens.
    clean = {k: data[k] for k in ("property", "search_type", "start", "end", "fetched_at")}
    for key in growth.DIMS:
        clean[key] = {k: data[key][k] for k in ("fields", "limit", "rows")}
    tmp = target.with_suffix(".part")
    tmp.write_text(json.dumps(clean, ensure_ascii=False, allow_nan=False), encoding="utf8")
    tmp.replace(target)
    return {k: len(checked[k]) for k in growth.DIMS}


if __name__ == "__main__":
    inbox = Path(__file__).resolve().parents[2] / "inbox/gsc"
    print(install(inbox, Path(sys.argv[1]), datetime.now(growth.VN).date()))
