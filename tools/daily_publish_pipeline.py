"""MaternalGuide.org — Daily 3-Agent Publish Pipeline (Antigravity -> Claude -> Cross-Audit -> Codex -> Git Push).

Usage:
  # Phase 1: Invoke Claude Code to author content/updates/<slug>.mdx from an Antigravity Update Brief
  python tools/daily_publish_pipeline.py --brief evidence/updates/YYYY-MM-DD-<slug>.json --phase draft

  # Phase 2 (after Antigravity Cross-Audit sets audit_status: cross_audited):
  # Invoke Codex review + Hard Validators + Astro Build + Build Check + Git Push to main
  python tools/daily_publish_pipeline.py --brief evidence/updates/YYYY-MM-DD-<slug>.json --phase publish

Options:
  --no-push       Run all gates and build checks, but skip git commit/push.
  --skip-codex    Skip calling Codex CLI (still runs validate_site.py, npm run build, check_build.py).
  --dry-run       Validate brief JSON and print planned actions without invoking CLIs or modifying git.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import shutil
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]


def find_exe(*candidates: str) -> str | None:
    for name in candidates:
        path = shutil.which(name)
        if path:
            return path
    return None


def run_step(
    cmd: list[str],
    *,
    cwd: Path = ROOT,
    stdin_text: str | None = None,
    timeout: int = 600,
    label: str = "",
) -> subprocess.CompletedProcess[str]:
    print(f"\n=== [{label or cmd[0]}] ===")
    print("CMD:", " ".join(cmd))
    proc = subprocess.run(
        cmd,
        cwd=str(cwd),
        input=stdin_text,
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
        timeout=timeout,
    )
    if proc.stdout.strip():
        print(proc.stdout.strip()[:4000])
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip()[:2000], file=sys.stderr)
    print(f"EXIT CODE: {proc.returncode}")
    return proc


def load_brief(brief_path: Path) -> dict:
    if not brief_path.is_file():
        raise FileNotFoundError(f"Brief not found: {brief_path}")
    data = json.loads(brief_path.read_text(encoding="utf-8-sig"))
    for req in ("brief_id", "slug", "category", "title_suggestion", "published_date", "sources", "verified_facts"):
        if req not in data:
            raise ValueError(f"Brief missing required field: {req}")
    return data


def build_claude_prompt(brief_rel: str, mdx_rel: str, brief: dict) -> str:
    return f"""You are Claude, Lead Medical & Parenting Editor for MaternalGuide.org (workspace: {ROOT}).

Task: Write a clear, trustworthy, plain-language US English MDX article at `{mdx_rel}` strictly grounded in the Source Brief at `{brief_rel}`.

Hard rules:
1. Read `{brief_rel}` and `data/schema/update-frontmatter.schema.json` first.
2. Write ONLY `{mdx_rel}` using YAML frontmatter that strictly matches `data/schema/update-frontmatter.schema.json`:
   - `title`: 10-100 chars, clear & engaging, no clickbait
   - `description`: 50-180 chars
   - `slug`: "{brief['slug']}"
   - `category`: "{brief['category']}"
   - `published_date`: "{brief['published_date']}"
   - `last_verified`: "{brief.get('last_verified', brief['published_date'])}"
   - `country`: "US"
   - `brief_id`: "{brief['brief_id']}"
   - `disclaimer_version`: "1.0"
   - `audit_status`: "draft"
   - `related_stage`: "{brief.get('related_stage', 'stage-2')}" (omit only if not relevant)
   - `sources`: copy the exact `id`, `organization`, `title`, and `url` entries from `{brief_rel}` (do NOT change URLs or add unapproved URLs).
3. Ground EVERY factual claim, number, date, product name, or recommendation in `{brief_rel}` with inline citations `[S1]`, `[S2]`, etc.
4. Keep readability warm, practical, and easy to scan (NIH Grade 7-9):
   - Start with `## At a Glance` (3-4 crisp bullets with citations).
   - Add 2-3 clear sections covering what happened / what changed, why it matters for US families, and practical next steps or checklists.
   - If medically or safety relevant, include `## When to Talk to a Doctor` or `## Safety Steps to Take Now`.
   - Do NOT invent facts, statistics, dosages, or URLs outside `{brief_rel}`.
   - Do NOT add a manual Official Sources section at the bottom (UpdateLayout renders Sources & Verification Log from frontmatter `sources[]`).
5. Finish after writing `{mdx_rel}` and briefly summarize what you wrote.
"""


def build_codex_prompt(brief_rel: str, mdx_rel: str, brief: dict) -> str:
    return f"""You are Codex, Systems & Verification Gate Engineer for MaternalGuide.org (workspace: {ROOT}).

Task: Perform Gate 4 automated verification on the new daily update article `{mdx_rel}` (backed by `{brief_rel}`).

Steps:
1. Run `python validators/validate_site.py` and inspect any errors or warnings on `{mdx_rel}` or `{brief_rel}`.
2. If there are frontmatter schema, YAML syntax, citation formatting, or MDX build issues in `{mdx_rel}` (without changing any verified factual claims or URLs), fix them cleanly.
3. Verify `{mdx_rel}` has `audit_status` set to `cross_audited` or `verified` (never `draft`). If all checks pass, update `audit_status` from `cross_audited` to `verified`.
4. Re-run `python validators/validate_site.py` and confirm it exits 0 with 0 errors.
5. Do NOT touch unrelated files or git state. Summarize pass/fail cleanly.
"""


def append_status_log(brief: dict, mdx_rel: str) -> None:
    status_file = ROOT / "docs/STATUS.md"
    if not status_file.is_file():
        return
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    line = (
        f"\n- `{stamp}` — **Daily Auto-Publish (`/updates/`)**: Published `{mdx_rel}` "
        f"(`{brief['brief_id']}`, category: `{brief['category']}`) via 3-agent pipeline "
        f"(Antigravity -> Claude -> Cross-Audit -> Codex + CI Gate PASS).\n"
    )
    with status_file.open("a", encoding="utf-8") as fh:
        fh.write(line)


def phase_draft(brief_path: Path, brief: dict, *, dry_run: bool = False) -> int:
    brief_rel = brief_path.relative_to(ROOT).as_posix()
    mdx_rel = f"content/updates/{brief['slug']}.mdx"
    mdx_path = ROOT / mdx_rel
    if dry_run:
        print(f"[DRY-RUN] Would invoke Claude Code to author {mdx_rel} from {brief_rel}")
        return 0

    claude_exe = find_exe("claude.exe", "claude")
    if not claude_exe:
        print("ERROR: Claude CLI (`claude`) not found in PATH.", file=sys.stderr)
        return 1

    prompt = build_claude_prompt(brief_rel, mdx_rel, brief)
    proc = run_step(
        [
            claude_exe,
            "-p",
            "-",
            "--permission-mode",
            "acceptEdits",
            "--allowedTools",
            "Read,Write,Edit",
        ],
        stdin_text=prompt,
        timeout=420,
        label="Gate 2: Claude Authoring",
    )
    if proc.returncode != 0:
        print("ERROR: Claude authoring failed.", file=sys.stderr)
        return proc.returncode
    if not mdx_path.is_file():
        print(f"ERROR: Expected MDX file was not created: {mdx_path}", file=sys.stderr)
        return 1
    print(f"SUCCESS: Claude drafted {mdx_rel}. Ready for Gate 3 (Antigravity Cross-Audit).")
    return 0


def phase_publish(
    brief_path: Path,
    brief: dict,
    *,
    no_push: bool = False,
    skip_codex: bool = False,
    dry_run: bool = False,
) -> int:
    brief_rel = brief_path.relative_to(ROOT).as_posix()
    mdx_rel = f"content/updates/{brief['slug']}.mdx"
    mdx_path = ROOT / mdx_rel

    if dry_run:
        print(f"[DRY-RUN] Would run Codex Gate 4, validate_site.py, npm run build, check_build.py, and git push for {mdx_rel}")
        return 0

    if not mdx_path.is_file():
        print(f"ERROR: MDX file not found: {mdx_path}", file=sys.stderr)
        return 1

    mdx_text = mdx_path.read_text(encoding="utf-8-sig")
    if "audit_status: draft" in mdx_text or 'audit_status: "draft"' in mdx_text:
        print(
            "ERROR: Refusing to publish while audit_status is still 'draft'. "
            "Antigravity must complete Gate 3 Cross-Audit and set audit_status: cross_audited first.",
            file=sys.stderr,
        )
        return 1

    # Step 4A: Invoke Codex CLI for Gate 4 review
    if not skip_codex:
        codex_exe = find_exe("codex.cmd", "codex.exe", "codex")
        if codex_exe:
            prompt = build_codex_prompt(brief_rel, mdx_rel, brief)
            codex_proc = run_step(
                [codex_exe, "exec", "-s", "workspace-write", "-C", str(ROOT), "-"],
                stdin_text=prompt,
                timeout=420,
                label="Gate 4A: Codex Verification",
            )
            if codex_proc.returncode != 0:
                print(
                    "WARN: Codex CLI exited non-zero; proceeding to hard Python/Astro gates to verify.",
                    file=sys.stderr,
                )
        else:
            print("WARN: Codex CLI not found; proceeding directly to hard Python/Astro gates.", file=sys.stderr)

    # Step 4B: Hard Python Validator Gate
    python_exe = sys.executable
    val_proc = run_step(
        [python_exe, "validators/validate_site.py"],
        timeout=180,
        label="Gate 4B: validate_site.py",
    )
    if val_proc.returncode != 0:
        print("ABORT: validate_site.py failed. Will NOT build or push.", file=sys.stderr)
        return 1

    # Step 4C: Astro + Pagefind Build
    npm_exe = find_exe("npm.cmd", "npm")
    if not npm_exe:
        print("ERROR: npm not found in PATH.", file=sys.stderr)
        return 1
    build_proc = run_step(
        [npm_exe, "run", "build"],
        cwd=ROOT / "web",
        timeout=300,
        label="Gate 4C: Astro + Pagefind Build",
    )
    if build_proc.returncode != 0:
        print("ABORT: Astro build failed. Will NOT push.", file=sys.stderr)
        return 1

    # Step 4D: Static Build & JSON-LD Check
    chk_proc = run_step(
        [python_exe, "validators/check_build.py"],
        timeout=120,
        label="Gate 4D: check_build.py",
    )
    if chk_proc.returncode != 0:
        print("ABORT: check_build.py failed. Will NOT push.", file=sys.stderr)
        return 1

    if no_push:
        print("SUCCESS: All gates PASSED (--no-push set, skipping git commit/push).")
        return 0

    # Step 5: Stage, Commit & Push to origin/main
    git_exe = find_exe("git.exe", "git")
    if not git_exe:
        print("ERROR: git not found in PATH.", file=sys.stderr)
        return 1

    append_status_log(brief, mdx_rel)

    files_to_stage = [brief_rel, mdx_rel]
    for extra in (
        f"inbox/daily-sources/{brief['published_date']}.md",
        "inbox/daily-sources/seen-urls.json",
        "docs/STATUS.md",
    ):
        if (ROOT / extra).is_file():
            files_to_stage.append(extra)

    add_proc = run_step([git_exe, "add", "--", *files_to_stage], label="Git Add")
    if add_proc.returncode != 0:
        return add_proc.returncode

    diff_proc = run_step([git_exe, "diff", "--cached", "--quiet"], label="Git Diff Check")
    if diff_proc.returncode == 0:
        print("INFO: No staged changes to commit.")
        return 0

    commit_msg = f"publish(updates): {brief['slug']} ({brief['published_date']})"
    commit_proc = run_step([git_exe, "commit", "-m", commit_msg], label="Git Commit")
    if commit_proc.returncode != 0:
        return commit_proc.returncode

    push_proc = run_step([git_exe, "push", "origin", "main"], label="Git Push origin main")
    if push_proc.returncode != 0:
        return push_proc.returncode

    print(f"PUBLISHED: https://maternalguide.org/updates/{brief['slug']}/")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--brief", required=True, help="Relative or absolute path to Update Brief JSON")
    parser.add_argument("--phase", choices=("draft", "publish"), required=True)
    parser.add_argument("--no-push", action="store_true", help="Skip git commit/push in publish phase")
    parser.add_argument("--skip-codex", action="store_true", help="Skip Codex CLI call in publish phase")
    parser.add_argument("--dry-run", action="store_true", help="Validate inputs without running CLIs")
    args = parser.parse_args(argv)

    brief_path = Path(args.brief)
    if not brief_path.is_absolute():
        brief_path = (ROOT / brief_path).resolve()

    try:
        brief = load_brief(brief_path)
    except (OSError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    if args.phase == "draft":
        return phase_draft(brief_path, brief, dry_run=args.dry_run)
    return phase_publish(
        brief_path,
        brief,
        no_push=args.no_push,
        skip_codex=args.skip_codex,
        dry_run=args.dry_run,
    )


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="backslashreplace")
    raise SystemExit(main())
