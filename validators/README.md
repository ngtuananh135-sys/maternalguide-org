# MaternalGuide verification gate

Run from the repository root with Python 3.10 or newer. Install the dependencies once in your Python environment.

```sh
python -m pip install -r validators/requirements.txt
python validators/validate_site.py
```

The default command reads `evidence/` and `content/` offline. It validates JSON Schema, source IDs and URLs, inline citations, review dates, the disclaimer version and article sections. It recognizes the Astro `AtAGlance` and `RedFlags` components and checks whether `ArticleLayout.astro` supplies the official sources log.

To check one pack in isolation, pass its path. Add `--check-links` to either command to test approved URLs over HTTP.

```sh
python validators/validate_site.py --check-links evidence/stage-1/01-vaccines-before-pregnancy.json
```

- Each run replaces `validators/reports/latest.json`. Check `scope` before using a result for release. Only `site` covers articles.
- Exit code 1 indicates a failed gate. An article marked `draft` is blocked pending the independent cross-audit. Both `cross_audited` and `verified` still undergo all automated checks.
- HTTP checks use HEAD with GET fallback, retry transient failures and reuse successful responses from `validators/.link-cache.json` for 24 hours. A final 403 is a warning for possible bot blocking. Other failures block the online run.
- Overdue reviews, possible uncited claims and estimated Flesch–Kincaid grades above 10 are warnings. Pack review dates are calculated from `last_verified` and `review_interval_months`. The article schema requires an explicit `next_review_due`.
- Claim detection uses sentence-level patterns. Confirm citations spanning several sentences during the editorial audit. A passing result establishes technical consistency only. It does not establish medical accuracy.

Run the offline tests with `python -m unittest discover -s validators -v`.
