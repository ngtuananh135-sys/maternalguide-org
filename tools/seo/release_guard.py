"""Check the exact commit and rendered scope for unattended SEO releases."""
import argparse
import hashlib
from html import unescape
import json
from pathlib import Path
import re
import subprocess
import sys

from seo_diff_guard import METRIC

ROOT = Path(__file__).resolve().parents[2]
REPO = "ngtuananh135-sys/maternalguide-org"
BASELINE = ROOT / ".local/seo-before.json"
TITLE_DATA = "web/src/lib/article-titles.ts"
LINK_DATA = "web/src/lib/related.ts"
LAYOUTS = {f"web/src/layouts/{name}Layout.astro" for name in ("Base", "Article", "Update")}
ALLOWED = {TITLE_DATA, LINK_DATA, *LAYOUTS}
LINKS = re.compile(r'<section aria-labelledby="related-heading"[^>]*>.*?</section>', re.S)
COPY = re.compile(r'<title>([^<>]*)</title>|<meta (?:name="description"|property="og:(?:title|description)") content="([^"]*)"\s*/?>')
TRUST = re.compile(r"medically reviewed|doctor.approved|physician.reviewed|revisad[oa] por|aprobado por", re.I)


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, encoding="utf-8").strip()


def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def page_state(html):
    """Preserve visible medical prose, citations, schema, dates, scripts and crawl directives."""
    head, sep, body = html.partition("</head>")
    if not sep or "<body" not in body:
        raise ValueError("Invalid document")
    copy = []

    def mark(m):
        value = unescape(m.group(1) if m.group(1) is not None else m.group(2))
        copy.append(value)
        # Preserve each tag, its order, and every quantity in the original field.
        return (m.group(0)[:m.start(m.lastindex)-m.start()] +
                json.dumps(METRIC.findall(value)) + m.group(0)[m.end(m.lastindex)-m.start():])

    locked_head = COPY.sub(mark, head)
    related = LINKS.findall(body)
    return dict(protected=digest(locked_head + sep + LINKS.sub("#related#", body)),
                copy=copy, related=digest(json.dumps(related)))


def site_state(dist):
    state = {}
    for f in sorted(dist.rglob("*.html")):
        name = "/" + f.relative_to(dist).as_posix()
        state[name.removesuffix("index.html")] = page_state(f.read_text(encoding="utf8"))
    if not {"/", "/es/", "/404.html"} <= state.keys():
        raise ValueError("Missing built pages")
    return state


def compare(before, after, paths):
    if not paths or set(paths) - ALLOWED:
        raise ValueError("Outside automatic SEO scope")
    if set(before) != set(after):
        raise ValueError("Routes changed")
    changed = []
    for url, old in before.items():
        new = after[url]
        if new == old:
            continue
        if old["protected"] != new["protected"]:
            raise ValueError(f"Protected markup or measurements changed on {url}")
        if old["copy"] != new["copy"]:
            if not set(paths) & (LAYOUTS | {TITLE_DATA}):
                raise ValueError("Unrelated metadata change")
            for a, b in zip(old["copy"], new["copy"], strict=True):
                if a != b and (TRUST.search(b) or not b.strip() or re.search(r"https?://|[<>]", b)):
                    raise ValueError(f"Unverified metadata on {url}")
        if old["related"] != new["related"] and LINK_DATA not in paths:
            raise ValueError("Unexpected related section change")
        changed.append(url)
    if not changed:
        raise ValueError("No rendered SEO improvement to publish")
    return changed


def check_source(path, diff):
    # Editing a data table must not change executable code. Layouts may change only meta bindings.
    patterns = {
        LINK_DATA: r"'[a-z0-9-]+': '[a-z0-9 |\-]+',",
        TITLE_DATA: r"""(?:'[a-z0-9-]+': \{|},|(?:en|es): "(?:[^"\\]|\\")+",)""",
    }
    pattern = patterns.get(path, r'<(?:title>\{(?:fullTitle|title)\}</title>|meta (?:name="description"|property="og:(?:title|description)") content=\{(?:description|title|fullTitle)\} />)')
    for line in diff.splitlines():
        if line.startswith(("+++", "---")) or not line.startswith(("+", "-")):
            continue
        if not re.fullmatch(pattern, line[1:].strip()):
            raise ValueError(f"Non-data edit in {path}")


def check_commit(base, head):
    if git("show", "-s", "--format=%P", head) != base:
        raise ValueError("Expected one commit on the tested main revision")
    paths = git("diff", "--no-renames", "--name-only", base, head).splitlines()
    if not paths or set(paths) - ALLOWED:
        raise ValueError("Unapproved files in SEO commit")
    for path in paths:
        if git("diff", "--summary", base, head, "--", path):
            raise ValueError("File added, removed or mode changed")
        check_source(path, git("diff", "--no-ext-diff", "--no-textconv", "-U0", base, head, "--", path))
    return paths


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--record", action="store_true")
    mode.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    remote = git("remote", "get-url", "origin").removesuffix(".git")
    push = git("remote", "get-url", "--push", "--all", "origin").removesuffix(".git")
    allowed = {f"https://github.com/{REPO}", f"git@github.com:{REPO}"}
    if remote not in allowed or push not in allowed or not git("branch", "--show-current").startswith("codex/"):
        raise ValueError("Expected the MaternalGuide repository and an isolated codex/ branch")
    if git("status", "--porcelain", "--untracked-files=all", "--", ".", ":(exclude)validators/reports/latest.json"):
        raise ValueError("Uncommitted files in release worktree")
    base, head = git("rev-parse", "origin/main"), git("rev-parse", "HEAD")
    if args.record:
        if base != head:
            raise ValueError("Record a clean origin/main build before editing")
        BASELINE.parent.mkdir(exist_ok=True)
        BASELINE.write_text(json.dumps(dict(base=base, pages=site_state(ROOT / "web/dist"))), encoding="utf8")
        print("Recorded", base)
        return
    old = json.loads(BASELINE.read_text(encoding="utf8"))
    if base != old["base"]:
        raise ValueError("main moved. Rebuild and retest on the new base")
    paths = check_commit(base, head)
    changed = compare(old["pages"], site_state(ROOT / "web/dist"), paths)
    print(json.dumps(dict(base=base, candidate=head, urls=changed)))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError, KeyError) as exc:
        sys.exit(f"STOP: {exc}")
