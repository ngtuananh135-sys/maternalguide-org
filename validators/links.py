"""Static URL checks and opt-in, allowlist-constrained HTTP probes."""

import json
import re
import time
from html import unescape
from http.client import HTTPException
from urllib.error import HTTPError
from urllib.parse import urldefrag, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener


DOMAIN = re.compile(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}")
URL = re.compile(r"""(?i)(?:\b[a-z][a-z0-9+.-]*://|(?<![:/\w])//(?=\w))[^\s<>"'`\[\]{}|]*""")
USER_AGENT = "MaternalGuide-LinkCheck/1.0 (+https://maternalguide.org/about/)"
CACHE_SECONDS = 24 * 60 * 60


def extract_urls(text):
    for match in URL.finditer(unescape(text)):
        url = match.group().rstrip(".,;!?")
        while url.endswith(")") and url.count(")") > url.count("("):
            url = url[:-1]
        yield url


def approved_url(url, domains):
    """Reject ambiguous authorities before checking the DNS label boundary."""
    if url.startswith("//"):
        url = "https:" + url
    if re.search(r"[\s\\\x00-\x1f\x7f]", url):
        raise ValueError("Whitespace, control character or backslash in URL")
    parts = urlsplit(url)
    if parts.scheme not in ("https", "http") or not parts.hostname or "@" in parts.netloc:
        raise ValueError("Expected an HTTP(S) URL without credentials")
    if parts.port == 0 or parts.netloc.endswith(":"):
        raise ValueError("Invalid port")
    host = parts.hostname.removesuffix(".")
    if not DOMAIN.fullmatch(host) or not any(
        host == domain or host.endswith("." + domain) for domain in domains
    ):
        raise ValueError(f"Domain outside the allowlist: {host}")
    return urldefrag(url).url


class ApprovedRedirects(HTTPRedirectHandler):
    def __init__(self, domains):
        self.domains = domains

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        approved_url(newurl, self.domains)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def probe(opener, url):
    """Fall back to GET for HEAD-incompatible servers. Retry transient failures."""
    for attempt, method in enumerate(("HEAD", "GET", "GET")):
        if attempt == 2:
            time.sleep(1)
        request = Request(url, method=method, headers={"User-Agent": USER_AGENT})
        try:
            with opener.open(request, timeout=10) as response:
                status = response.status
        except HTTPError as exc:
            status = exc.code
            exc.close()
        except (OSError, HTTPException) as exc:
            if attempt < 2:
                continue
            return {"error": str(exc)}
        except ValueError as exc:
            return {"error": str(exc)}
        if status == 200 or (method == "GET" and status < 500 and status not in (408, 429)):
            break
    return {"status": status}


def check_links(urls, domains, cache_path):
    """Only reuse successful, recent responses for URLs already checked offline."""
    try:
        cache = json.loads(cache_path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        cache = {}
    now = time.time()
    if not isinstance(cache, dict):
        cache = {}
    opener = build_opener(ApprovedRedirects(domains))
    results = {}
    successes = {url: stamp for url, stamp in cache.items()
                 if isinstance(stamp, (int, float)) and now - CACHE_SECONDS < stamp <= now}
    for url in sorted(urls):
        cached = url in successes
        result = {"status": 200} if cached else probe(opener, url)
        results[url] = {**result, "cached": cached}
        if result.get("status") == 200 and not cached:
            successes[url] = time.time()
    cache_path.write_text(json.dumps(successes, indent=2) + "\n", encoding="utf-8")
    return results
