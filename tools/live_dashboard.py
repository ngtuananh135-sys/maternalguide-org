#!/usr/bin/env python3
"""
MaternalGuide.org — Realtime 3-Agent Local Monitor
Runs on http://127.0.0.1:4322 using Python standard library only.
Polls d:\\SucKhoe every 3 seconds to show live activity of Antigravity, Claude, and Codex.
"""

from __future__ import annotations

import json
import os
import re
import time
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("MG_DASHBOARD_PORT", "4322"))
IGNORE_DIRS = {".git", "node_modules", "dist", ".astro", "__pycache__", ".venv"}


def infer_agent(rel_path: str) -> str:
    p = rel_path.replace("\\", "/").lower()
    if p.startswith(("validators/", ".github/", "web/src/components/tools/")):
        return "Codex"
    if p.startswith(("content/", "web/src/components/", "web/src/layouts/", "web/src/pages/", "web/src/styles/", "web/src/lib/", "web/src/plugins/", "web/astro.config", "web/package.json")):
        if p.endswith("pages/status.astro"):
            return "Antigravity"
        return "Claude"
    if p.startswith(("evidence/", "data/", "docs/", "tools/", "public/", "antigravity.md", "claude.md", "codex.md", "readme.md")):
        return "Antigravity"
    return "Shared"


def scan_recent_files(limit: int = 25):
    now = time.time()
    files = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in IGNORE_DIRS]
        for fn in filenames:
            if fn in ("package-lock.json", ".link-cache.json"):
                continue
            full = Path(dirpath) / fn
            try:
                st = full.stat()
            except OSError:
                continue
            rel = str(full.relative_to(ROOT)).replace("\\", "/")
            age = max(0, int(now - st.st_mtime))
            files.append({
                "path": rel,
                "agent": infer_agent(rel),
                "mtime": st.st_mtime,
                "age_sec": age,
                "updated_str": datetime.fromtimestamp(st.st_mtime).strftime("%H:%M:%S"),
            })
    files.sort(key=lambda x: x["mtime"], reverse=True)
    return files[:limit], files


def parse_status_md():
    status_file = ROOT / "docs" / "STATUS.md"
    rows = []
    if not status_file.exists():
        return rows
    for line in status_file.read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        if not line.startswith("|") or line.startswith("| Date") or line.startswith("| :---"):
            continue
        parts = [c.strip() for c in line.strip("|").split("|")]
        if len(parts) >= 5:
            rows.append({
                "date": parts[0],
                "agent": parts[1],
                "milestone": re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", parts[2]),
                "status": parts[3],
                "next_action": parts[4],
            })
    return rows


def read_validator_report():
    for candidate in (ROOT / "validators" / "reports" / "latest.json", ROOT / "validators" / "reports" / "site.json"):
        if candidate.exists():
            try:
                return json.loads(candidate.read_text(encoding="utf-8"))
            except Exception:
                pass
    return None


def build_state():
    recent, all_files = scan_recent_files(25)
    status_rows = parse_status_md()
    validator = read_validator_report()

    evidence_packs = [f["path"] for f in all_files if f["path"].startswith("evidence/") and f["path"].endswith(".json")]
    mdx_articles = [f["path"] for f in all_files if f["path"].startswith("content/") and f["path"].endswith(".mdx")]

    agents = {}
    for name, role in [
        ("Antigravity", "Medical Researcher · Cross-Auditor (Gate 3) · SEO"),
        ("Claude", "Lead Medical Editor · Astro UI/UX · Final QA"),
        ("Codex", "Automated Gate (Validator) · Interactive Tools · CI"),
    ]:
        agent_files = [f for f in all_files if f["agent"] == name]
        latest = agent_files[0] if agent_files else None
        agent_rows = [r for r in status_rows if r["agent"].lower() == name.lower()]
        if latest and latest["age_sec"] <= 120:
            live_state = "ACTIVE"
        elif latest and latest["age_sec"] <= 900:
            live_state = "RECENT"
        else:
            live_state = "IDLE"
        agents[name] = {
            "name": name,
            "role": role,
            "live_state": live_state,
            "last_file": latest["path"] if latest else "—",
            "last_age_sec": latest["age_sec"] if latest else None,
            "last_time": latest["updated_str"] if latest else "—",
            "milestones_done": sum(1 for r in agent_rows if "DONE" in r["status"].upper()),
            "latest_milestone": agent_rows[-1]["milestone"] if agent_rows else "—",
            "latest_status": agent_rows[-1]["status"] if agent_rows else "—",
        }

    return {
        "server_time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "counts": {
            "evidence_packs": len(evidence_packs),
            "mdx_articles": len(mdx_articles),
            "total_tracked_files": len(all_files),
        },
        "agents": agents,
        "validator": validator,
        "status_rows": status_rows,
        "recent_files": recent,
    }


HTML_PAGE = """<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>MaternalGuide.org — Live 3-Agent Monitor</title>
  <style>
    :root {
      --bg: #0f1419; --card: #171f26; --border: #26323d; --text: #eef3f7; --muted: #8fa1b3;
      --green: #22c55e; --amber: #f59e0b; --red: #ef4444; --teal: #14b8a6; --blue: #38bdf8;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: var(--bg); color: var(--text); }
    .wrap { max-width: 1220px; margin: 0 auto; padding: 1.5rem; }
    header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border); padding-bottom: 1rem; }
    h1 { margin: 0; font-size: 1.35rem; display: flex; align-items: center; gap: 0.6rem; }
    .pulse { width: 10px; height: 10px; border-radius: 50%; background: var(--green); box-shadow: 0 0 0 0 rgba(34,197,94,.7); animation: pulse 2s infinite; display: inline-block; }
    @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(34,197,94,.7); } 70% { box-shadow: 0 0 0 9px rgba(34,197,94,0); } 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); } }
    .meta { color: var(--muted); font-size: 0.88rem; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
    .grid-2 { display: grid; grid-template-columns: 1.4fr 1fr; gap: 1rem; }
    @media (max-width: 900px) { .grid-2 { grid-template-columns: 1fr; } }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 1.1rem 1.2rem; }
    .card h2 { margin: 0 0 0.75rem; font-size: 1rem; color: var(--blue); text-transform: uppercase; letter-spacing: 0.04em; }
    .agent-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem; }
    .agent-name { font-size: 1.15rem; font-weight: 700; }
    .pill { font-size: 0.74rem; font-weight: 700; padding: 0.2rem 0.55rem; border-radius: 999px; }
    .pill.ACTIVE, .pill.DONE, .pill.PASS { background: rgba(34,197,94,.16); color: #4ade80; border: 1px solid rgba(34,197,94,.35); }
    .pill.RECENT, .pill.READY, .pill.IN { background: rgba(245,158,11,.16); color: #fbbf24; border: 1px solid rgba(245,158,11,.35); }
    .pill.IDLE { background: rgba(143,161,179,.15); color: var(--muted); border: 1px solid var(--border); }
    .pill.BLOCKED, .pill.FAIL { background: rgba(239,68,68,.16); color: #f87171; border: 1px solid rgba(239,68,68,.35); }
    .role { color: var(--muted); font-size: 0.84rem; margin-bottom: 0.75rem; }
    .kv { font-size: 0.85rem; margin: 0.3rem 0; color: var(--muted); }
    .kv strong { color: var(--text); }
    code { background: #0b1015; padding: 0.12rem 0.38rem; border-radius: 5px; font-size: 0.82rem; color: #7dd3fc; word-break: break-all; }
    .kpi-bar { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-bottom: 1.25rem; }
    .kpi { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 0.75rem 1rem; min-width: 155px; flex: 1; }
    .kpi .val { font-size: 1.45rem; font-weight: 700; }
    .kpi .lbl { font-size: 0.8rem; color: var(--muted); }
    table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    th, td { text-align: left; padding: 0.55rem 0.5rem; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { color: var(--muted); font-weight: 600; }
    .feed { list-style: none; padding: 0; margin: 0; max-height: 460px; overflow-y: auto; }
    .feed li { display: flex; justify-content: space-between; align-items: baseline; gap: 0.75rem; padding: 0.45rem 0; border-bottom: 1px solid var(--border); font-size: 0.83rem; }
    .feed .age { color: var(--muted); white-space: nowrap; font-size: 0.78rem; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1><span class="pulse"></span> MaternalGuide.org — 3-Agent Live Control Room</h1>
      <div class="meta">Tự động cập nhật mỗi 3 giây · <span id="clock">—</span> · <a href="/templates" style="color:#4fd1b5;font-weight:700;text-decoration:none;border:1px solid #14b8a6;padding:3px 9px;border-radius:6px;margin-left:6px">🎨 Xem 3 mẫu Template</a></div>
    </header>

    <div class="kpi-bar" id="kpis"></div>
    <div class="grid-3" id="agents"></div>

    <div class="grid-2">
      <section class="card">
        <h2>Bảng Tiến Độ (docs/STATUS.md)</h2>
        <table>
          <thead><tr><th>Agent</th><th>Mốc công việc</th><th>Trạng thái</th><th>Bước tiếp</th></tr></thead>
          <tbody id="status-body"></tbody>
        </table>
      </section>

      <section class="card">
        <h2>File Vừa Thay Đổi (Realtime Feed)</h2>
        <ul class="feed" id="feed"></ul>
      </section>
    </div>
  </div>

  <script>
    function fmtAge(sec) {
      if (sec == null) return '—';
      if (sec < 60) return sec + 's trước';
      if (sec < 3600) return Math.floor(sec / 60) + 'p trước';
      return Math.floor(sec / 3600) + 'g trước';
    }
    function pillClass(s) {
      const u = (s || '').toUpperCase();
      if (u.includes('DONE') || u.includes('PASS') || u === 'ACTIVE') return 'DONE';
      if (u.includes('BLOCK') || u.includes('FAIL')) return 'BLOCKED';
      if (u.includes('READY') || u.includes('PROGRESS') || u === 'RECENT') return 'READY';
      return 'IDLE';
    }
    function esc(str) {
      return String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }
    async function refresh() {
      try {
        const res = await fetch('/api/state', { cache: 'no-store' });
        const d = await res.json();
        document.getElementById('clock').textContent = d.server_time;

        const v = d.validator;
        const vStatus = v ? v.status : 'N/A';
        const vErr = v ? v.summary.errors : '—';
        const vWarn = v ? v.summary.warnings : '—';
        const vLinks = v && v.links ? Object.values(v.links).filter(l => l.status === 200).length + '/' + Object.keys(v.links).length : '—';
        document.getElementById('kpis').innerHTML = `
          <div class="kpi"><div class="val">${d.counts.evidence_packs}</div><div class="lbl">Evidence Packs (US Official)</div></div>
          <div class="kpi"><div class="val">${d.counts.mdx_articles}</div><div class="lbl">Bài MDX (Claude)</div></div>
          <div class="kpi"><div class="val"><span class="pill ${pillClass(vStatus)}">${esc(vStatus)}</span></div><div class="lbl">Cổng Kiểm Chứng (Codex)</div></div>
          <div class="kpi"><div class="val">${vErr} lỗi / ${vWarn} cảnh báo</div><div class="lbl">Validator Summary</div></div>
          <div class="kpi"><div class="val">${vLinks}</div><div class="lbl">Link Nguồn Gốc HTTP 200</div></div>
        `;

        document.getElementById('agents').innerHTML = Object.values(d.agents).map(a => `
          <div class="card">
            <div class="agent-head">
              <span class="agent-name">${esc(a.name)}</span>
              <span class="pill ${pillClass(a.live_state)}">${esc(a.live_state)}</span>
            </div>
            <div class="role">${esc(a.role)}</div>
            <div class="kv">File mới nhất: <code>${esc(a.last_file)}</code></div>
            <div class="kv">Cập nhật: <strong>${esc(a.last_time)}</strong> (${fmtAge(a.last_age_sec)})</div>
            <div class="kv">Mốc gần nhất: <span class="pill ${pillClass(a.latest_status)}">${esc(a.latest_status)}</span></div>
          </div>
        `).join('');

        document.getElementById('status-body').innerHTML = d.status_rows.slice().reverse().map(r => `
          <tr>
            <td><strong>${esc(r.agent)}</strong></td>
            <td>${esc(r.milestone)}</td>
            <td><span class="pill ${pillClass(r.status)}">${esc(r.status)}</span></td>
            <td style="color:var(--muted)">${esc(r.next_action)}</td>
          </tr>
        `).join('');

        document.getElementById('feed').innerHTML = d.recent_files.map(f => `
          <li>
            <div><span class="pill IDLE" style="margin-right:.4rem">${esc(f.agent)}</span><code>${esc(f.path)}</code></div>
            <span class="age">${esc(f.updated_str)} · ${fmtAge(f.age_sec)}</span>
          </li>
        `).join('');
      } catch (e) {
        console.error(e);
      }
    }
    refresh();
    setInterval(refresh, 3000);
  </script>
</body>
</html>
"""


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return  # keep console quiet

    def do_GET(self):
        if self.path.startswith("/api/state"):
            body = json.dumps(build_state(), ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)
        elif self.path.startswith("/templates"):
            tpl_file = ROOT / "tools" / "templates_preview.html"
            body = tpl_file.read_bytes() if tpl_file.exists() else b"<h1>templates_preview.html not found</h1>"
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)
        else:
            body = HTML_PAGE.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(body)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"MaternalGuide Live Monitor running at http://127.0.0.1:{PORT}", flush=True)
    server.serve_forever()
