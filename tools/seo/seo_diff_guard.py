"""Reject protected changes in unified MDX diffs. Git mode requests full context."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "validators"))
from links import approved_url, extract_urls
from articles import CITATION, SECTIONS, COMMENTS

METRIC = re.compile(
    r"[-+−<>≤≥]?\d+(?:[.,:/–-]\d+)*(?:[ \t-]*(?:%|°[FC]|(?:mcg|µg|μg|mg|kg|g|ml|l|iu|"
    r"units?|oz|lbs?|mmhg|bpm|minutes?|hours?|days?|weeks?|months?|years?|hrs?|"
    r"minutos?|horas?|días?|semanas?|mes(?:es)?|años?|dosis|veces|unidades?|"
    r"miligramos?|microgramos?|gramos?|mililitros?|mins?|doses?|times?|milligrams?|micrograms?|grams?|milliliters?)\b"
    r"(?:/(?:kg|ml|day|hour|dose)\b)*))?|\b(?:once|twice|daily|weekly|monthly)\b|"
    r"\b(?:un[ao]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|medi[ao])"
    r"\s+(?:vez|veces|días?|semanas?|mes(?:es)?|años?|horas?|dosis)\b|"
    r"\b(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve|half)\b"
    r"[ -]+(?:times?|days?|weeks?|months?|years?|hours?|doses?|daily)\b", re.I)
LOCKS = {
    "Medical Disclaimer": r"medical\s*disclaimer|aviso médico|<Disclaimer\b",
    "Red Flags": SECTIONS["When to Talk to a Doctor / Red Flags"] + r"|<RedFlags\b",
    "Official Sources": SECTIONS["Official Sources"] + r"|<SourcesLog\b",
}


def protected(lines, start):
    front = start == 1 and bool(lines) and lines[0].rstrip() == "---"
    # A short unified diff may omit the opening delimiter.
    partial = not front and 1 <= start <= 5 and any(
        re.match(r"^(title|description|tags):", line) for line in lines)
    body, metadata = [], []
    exempt = False
    for i, line in enumerate(lines):
        if front:
            if i and line.rstrip() == "---":
                front = False
            elif i:
                if re.match(r"^\S", line):
                    exempt = bool(re.match(r"^(title|description|tags):", line))
                if not exempt:
                    metadata.append(line)
        elif partial and re.match(r"^(title|description|tags):", line):
            continue
        else:
            if line == "---":
                partial = False
            body.append(line)
    visible = COMMENTS.sub("", "\n".join(body))
    headings = [line for line in visible.splitlines()
                if re.match(r"^\s*(?:#{1,6}\s|<h[1-6]\b|<(?:RedFlags|Disclaimer|MedicalDisclaimer|SourcesLog)\b|\*\*|Medical Disclaimer)", line, re.I)]
    locks = {name: sum(bool(re.search(pattern, line, re.I)) for line in headings)
             for name, pattern in LOCKS.items()}
    text = re.sub(r"https?://\S+|\]\([^)]*\)|</?h[1-6]\b[^>]*>", " ", CITATION.sub("", visible))
    citations = [(i, sid) for i, line in enumerate(visible.splitlines())
                 for sid in CITATION.findall(line)]
    return {"citations": citations, "clinical numbers/units": METRIC.findall(text),
            "protected metadata": metadata}, locks


def check(diff):
    domains = {d["domain"] for d in json.loads(
        (ROOT / "data/allowlist.json").read_text(encoding="utf-8"))["domains"]}
    errors = []
    path = None
    old_start = new_start = 0
    old, new = [], []

    def flush():
        if not path or old == new:
            return
        before, locks = protected(old, old_start)
        after, updated = protected(new, new_start)
        for key in before:
            if before[key] != after[key]:
                errors.append(f"{path}:{old_start} changed {key}")
        for key in locks:
            if updated[key] < locks[key]:
                errors.append(f"{path}:{old_start} removed {key}")
        added = Counter(extract_urls("\n".join(new))) - Counter(extract_urls("\n".join(old)))
        for url in added:
            try:
                if not re.match(r"^(?:https?:)?//maternalguide\.org(?:[/?#]|$)", url, re.I):
                    approved_url(url, domains)
            except ValueError as exc:
                errors.append(f"{path}: {exc} ({url})")

    previous = ""
    for line in diff.splitlines():
        if line.startswith(("diff --git ", "--- ", "+++ ", "@@ ")):
            flush()
            old, new = [], []
            if line.startswith("diff --git "):
                path = None
                previous = ""
            elif line.startswith("--- "):
                previous = line[4:].split("\t")[0].strip('"').removeprefix("a/")
            elif line.startswith("+++ "):
                current = line[4:].split("\t")[0].strip('"').removeprefix("b/")
                path = next((p for p in (current, previous)
                             if p.startswith("content/") and p.endswith(".mdx")), None)
            else:
                m = re.match(r"@@ -(\d+)(?:,\d+)? \+(\d+)", line)
                old_start, new_start = map(int, m.groups()) if m else (0, 0)
        elif line.startswith((" ", "-", "+")):
            if line[0] != "+":
                old.append(line[1:])
            if line[0] != "-":
                new.append(line[1:])
    flush()
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--base", default="HEAD")
    mode.add_argument("--diff-file", type=Path)
    args = parser.parse_args()
    try:
        diff = (args.diff_file.read_text(encoding="utf-8-sig") if args.diff_file else
                subprocess.check_output(["git", "-c", "core.quotePath=false", "diff",
                                         "--no-ext-diff", "--no-textconv", "--no-color",
                                         "--no-renames", "--text", "-U1000000", "--end-of-options",
                                         args.base, "--", ":(glob)content/**/*.mdx"],
                                        cwd=ROOT, encoding="utf-8"))
        errors = check(diff)
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        errors = [str(exc)]
    for error in errors:
        print(error)
    print("FAIL" if errors else "PASS")
    return int(bool(errors))


if __name__ == "__main__":
    raise SystemExit(main())
