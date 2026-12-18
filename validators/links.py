"""Static URL checks and opt-in, allowlist-constrained HTTP probes."""

import json
import re
import time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from html import unescape
from http.client import HTTPException
from threading import BoundedSemaphore
from urllib.error import HTTPError
from urllib.parse import urldefrag, urlsplit
from urllib.request import HTTPHandler, HTTPRedirectHandler, HTTPSHandler, Request, build_opener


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
    results = {}
    successes = {url: stamp for url, stamp in cache.items()
                 if isinstance(stamp, (int, float)) and now - CACHE_SECONDS < stamp <= now}
    def domain_for(url):
        host = urlsplit(url).hostname.rstrip(".")
        return min((d for d in domains if host == d or host.endswith("." + d)),
                   key=len, default=host)

    # Redirects from different batches can converge on the same destination.
    limits = {domain: BoundedSemaphore(2) for domain in domains}

    class LimitedRequests:
        def do_open(self, http_class, req, **kwargs):
            with limits[domain_for(req.full_url)]:
                return super().do_open(http_class, req, **kwargs)

    class LimitedHTTP(LimitedRequests, HTTPHandler):
        pass

    class LimitedHTTPS(LimitedRequests, HTTPSHandler):
        pass

    pending = defaultdict(list)
    for url in sorted(set(urls)):
        if url in successes:
            results[url] = {"status": 200, "cached": True}
        else:
            pending[domain_for(url)].append(url)

    def check_batch(batch):
        opener = build_opener(LimitedHTTP(), LimitedHTTPS(), ApprovedRedirects(domains))
        checked = []
        for url in batch:
            result = probe(opener, url)
            checked.append((url, result, time.time()))
        return checked

    # Two sequential batches per domain keep workers free for other domains.
    batches = [group[i::2] for i in range(2) for group in pending.values() if len(group) > i]
    with ThreadPoolExecutor(max_workers=6) as pool:
        for batch in pool.map(check_batch, batches):
            for url, result, stamp in batch:
                results[url] = {**result, "cached": False}
                if result.get("status") == 200:
                    successes[url] = stamp
    cache_path.write_text(json.dumps(successes, indent=2) + "\n", encoding="utf-8")
    return dict(sorted(results.items()))
