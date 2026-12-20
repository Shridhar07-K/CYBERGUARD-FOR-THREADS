import ipaddress
import re
import socket
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional
from urllib.parse import urlparse

import requests

from config import Config

KNOWN_SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly",
    "cutt.ly", "rb.gy", "shorturl.at", "tiny.cc", "rebrand.ly", "s.id", "t.ly",
}

SUSPICIOUS_TLDS = {
    ".xyz", ".top", ".tk", ".ml", ".ga", ".cf", ".gq", ".icu", ".buzz",
    ".click", ".link", ".work", ".loan", ".vip", ".club", ".online", ".site",
}

PROTECTED_BRANDS = [
    "google", "paypal", "amazon", "microsoft", "apple", "netflix", "instagram",
    "facebook", "whatsapp", "sbi", "hdfc", "icici", "axisbank", "paytm",
    "phonepe", "gpay", "chase", "bankofamerica", "citibank", "wellsfargo",
    "linkedin", "dropbox", "adobe", "coinbase", "binance",
]

SUSPICIOUS_KEYWORDS = [
    "login", "signin", "verify", "verification", "update", "secure", "account",
    "banking", "wallet", "suspend", "locked", "unlock", "confirm", "kyc",
    "reward", "prize", "claim", "gift", "bonus", "password", "otp", "refund",
    "airdrop", "seed", "phrase", "webscr", "metamask", "support",
]

RISKY_FILE_EXTENSIONS = (
    ".exe", ".apk", ".scr", ".bat", ".cmd", ".ps1", ".vbs", ".msi", ".iso", ".zip", ".rar", ".html",
)

OPEN_REDIRECT_RE = re.compile(
    r"(?i)(?:^|[?&])(redirect|redirect_uri|next|url|target|goto|dest|return|continue)=https?(?::|%3a)"
)

CRYPTO_PHISH_PATH_RE = re.compile(
    r"(?i)(?:seed[-_]?phrase|wallet[-_]?connect|claim[-_]?airdrop|private[-_]?key|webscr|kyc[-_]?update)"
)

HOMOGLYPH_MAP = str.maketrans({
    "0": "o",
    "1": "l",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t",
    "@": "a",
    "$": "s",
})


@dataclass
class UrlSecurityReport:
    normalized_url: str
    scheme: str
    hostname: str
    port: Optional[int]
    path: str
    is_valid: bool
    is_ssrf_blocked: bool = False
    ssrf_reason: str = ""
    uses_https: bool = False
    is_ip_literal: bool = False
    is_shortener: bool = False
    has_punycode: bool = False
    subdomain_depth: int = 0
    risk_score: int = 0
    indicators: List[Dict[str, Any]] = field(default_factory=list)
    reputation: Dict[str, Any] = field(default_factory=dict)


def _is_unsafe_ip(ip_str: str) -> bool:
    try:
        ip_obj = ipaddress.ip_address(ip_str)
        return (
            ip_obj.is_private
            or ip_obj.is_loopback
            or ip_obj.is_link_local
            or ip_obj.is_multicast
            or ip_obj.is_reserved
            or ip_obj.is_unspecified
        )
    except ValueError:
        return False


def _levenshtein(a: str, b: str) -> int:
    if len(a) < len(b):
        return _levenshtein(b, a)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a):
        curr = [i + 1]
        for j, cb in enumerate(b):
            cost = 0 if ca == cb else 1
            curr.append(min(curr[-1] + 1, prev[j + 1] + 1, prev[j] + cost))
        prev = curr
    return prev[-1]


def _detect_brand_impersonation(hostname: str) -> Optional[str]:
    host_clean = hostname.lower()
    labels = host_clean.split(".")
    registrable = labels[-2] if len(labels) >= 2 else host_clean
    normalized_reg = registrable.translate(HOMOGLYPH_MAP)
    full_normalized = host_clean.translate(HOMOGLYPH_MAP)

    for brand in PROTECTED_BRANDS:
        # Legitimate exact domain check (e.g. paypal.com, accounts.google.com)
        if len(labels) >= 2 and labels[-2] == brand:
            continue
        # Brand embedded in subdomain or hyphenated registrable domain (e.g. paypal-secure-login.com)
        if brand in full_normalized:
            return brand
        # Typosquatting / homoglyph distance 1-2 on registrable label
        if abs(len(normalized_reg) - len(brand)) <= 2 and len(brand) >= 5:
            if _levenshtein(normalized_reg, brand) in (1, 2):
                return brand
    return None


def _check_threat_intel(url: str) -> Dict[str, Any]:
    """
    Query trusted URL reputation APIs server-side when keys are configured.
    Never directly fetches the submitted URL itself (prevents SSRF & tracking beacons).
    """
    results: Dict[str, Any] = {
        "checked_live": False,
        "sources": [],
        "malicious_hits": 0,
        "summary": "No external threat intelligence API key configured (structural & heuristic checks active).",
    }

    if Config.GOOGLE_SAFE_BROWSING_API_KEY:
        try:
            endpoint = (
                "https://safebrowsing.googleapis.com/v4/threatMatches:find"
                f"?key={Config.GOOGLE_SAFE_BROWSING_API_KEY}"
            )
            payload = {
                "client": {"clientId": "cyberguard", "clientVersion": "1.0.0"},
                "threatInfo": {
                    "threatTypes": [
                        "MALWARE",
                        "SOCIAL_ENGINEERING",
                        "UNWANTED_SOFTWARE",
                        "POTENTIALLY_HARMFUL_APPLICATION",
                    ],
                    "platformTypes": ["ANY_PLATFORM"],
                    "threatEntryTypes": ["URL"],
                    "threatEntries": [{"url": url}],
                },
            }
            resp = requests.post(endpoint, json=payload, timeout=5)
            if resp.ok:
                data = resp.json()
                matches = data.get("matches", [])
                results["checked_live"] = True
                results["sources"].append("Google Safe Browsing")
                results["malicious_hits"] += len(matches)
                results["safe_browsing_matches"] = [m.get("threatType") for m in matches]
        except requests.RequestException:
            results["sources"].append("Google Safe Browsing (unreachable)")

    if Config.VIRUSTOTAL_API_KEY:
        try:
            import base64

            url_id = base64.urlsafe_b64encode(url.encode("utf-8")).decode("ascii").rstrip("=")
            resp = requests.get(
                f"https://www.virustotal.com/api/v3/urls/{url_id}",
                headers={"x-apikey": Config.VIRUSTOTAL_API_KEY},
                timeout=5,
            )
            if resp.ok:
                stats = (
                    resp.json()
                    .get("data", {})
                    .get("attributes", {})
                    .get("last_analysis_stats", {})
                )
                malicious = int(stats.get("malicious", 0))
                suspicious = int(stats.get("suspicious", 0))
                results["checked_live"] = True
                results["sources"].append("VirusTotal")
                results["malicious_hits"] += malicious + suspicious
                results["virustotal_stats"] = stats
        except requests.RequestException:
            results["sources"].append("VirusTotal (unreachable)")

    if results["checked_live"]:
        if results["malicious_hits"] > 0:
            results["summary"] = (
                f"Threat intelligence flagged {results['malicious_hits']} detection(s) across {', '.join(results['sources'])}."
            )
        else:
            results["summary"] = (
                f"No existing blocklist matches in {', '.join(results['sources'])}. Note: newly created phishing links may not yet appear on blocklists."
            )
    return results


def inspect_url_safely(raw_url: str, resolve_dns: bool = False) -> UrlSecurityReport:
    """
    Parse and inspect a URL without ever connecting to it or following redirects.
    Enforces SSRF protections against internal/loopback/link-local targets.
    """
    candidate = (raw_url or "").strip()
    if not candidate:
        return UrlSecurityReport(
            normalized_url="",
            scheme="",
            hostname="",
            port=None,
            path="",
            is_valid=False,
            ssrf_reason="Empty URL provided.",
        )

    if len(candidate) > Config.MAX_URL_LENGTH:
        return UrlSecurityReport(
            normalized_url=candidate[:120],
            scheme="",
            hostname="",
            port=None,
            path="",
            is_valid=False,
            ssrf_reason="URL exceeds maximum allowed length.",
        )

    if "://" not in candidate:
        candidate = "https://" + candidate

    try:
        parsed = urlparse(candidate)
    except ValueError:
        return UrlSecurityReport(
            normalized_url=candidate,
            scheme="",
            hostname="",
            port=None,
            path="",
            is_valid=False,
            ssrf_reason="Malformed URL syntax.",
        )

    scheme = (parsed.scheme or "").lower()
    if scheme not in {"http", "https"}:
        return UrlSecurityReport(
            normalized_url=candidate,
            scheme=scheme,
            hostname="",
            port=None,
            path="",
            is_valid=False,
            is_ssrf_blocked=True,
            ssrf_reason=f"Unsafe URL scheme '{scheme}'. Only http and https are permitted.",
        )

    hostname = (parsed.hostname or "").strip().lower()
    if not hostname:
        return UrlSecurityReport(
            normalized_url=candidate,
            scheme=scheme,
            hostname="",
            port=None,
            path=parsed.path or "",
            is_valid=False,
            ssrf_reason="Missing hostname in URL.",
        )

    # SSRF Protection: block localhost, internal hostnames, and private/reserved IPs
    if hostname in {"localhost", "localhost.localdomain"} or hostname.endswith(".local") or hostname.endswith(".internal"):
        return UrlSecurityReport(
            normalized_url=candidate,
            scheme=scheme,
            hostname=hostname,
            port=parsed.port,
            path=parsed.path or "/",
            is_valid=True,
            is_ssrf_blocked=True,
            ssrf_reason="Internal or local network hostnames are blocked to prevent SSRF.",
            risk_score=85,
            indicators=[{
                "category": "SSRF / Internal Target",
                "severity": "Critical",
                "detail": f"Hostname '{hostname}' points to a local or internal network target.",
                "points": 85,
            }],
        )

    is_ip = False
    try:
        ipaddress.ip_address(hostname)
        is_ip = True
    except ValueError:
        is_ip = False

    if is_ip and _is_unsafe_ip(hostname):
        return UrlSecurityReport(
            normalized_url=candidate,
            scheme=scheme,
            hostname=hostname,
            port=parsed.port,
            path=parsed.path or "/",
            is_valid=True,
            is_ssrf_blocked=True,
            is_ip_literal=True,
            ssrf_reason="Private, loopback, or reserved IP addresses are blocked by SSRF policy.",
            risk_score=88,
            indicators=[{
                "category": "SSRF / Private IP",
                "severity": "Critical",
                "detail": f"IP address '{hostname}' belongs to a restricted/private range.",
                "points": 88,
            }],
        )

    if resolve_dns and not is_ip:
        try:
            addr_infos = socket.getaddrinfo(hostname, None)
            for info in addr_infos:
                resolved_ip = info[4][0]
                if _is_unsafe_ip(resolved_ip):
                    return UrlSecurityReport(
                        normalized_url=candidate,
                        scheme=scheme,
                        hostname=hostname,
                        port=parsed.port,
                        path=parsed.path or "/",
                        is_valid=True,
                        is_ssrf_blocked=True,
                        ssrf_reason="Domain resolves to a private or loopback IP address.",
                        risk_score=88,
                        indicators=[{
                            "category": "DNS Rebinding / SSRF Risk",
                            "severity": "Critical",
                            "detail": "Domain resolves to an internal network address.",
                            "points": 88,
                        }],
                    )
        except socket.gaierror:
            pass

    indicators: List[Dict[str, Any]] = []
    score = 0

    uses_https = scheme == "https"
    if not uses_https:
        score += 18
        indicators.append({
            "category": "Unencrypted Transport",
            "severity": "Medium",
            "detail": "Uses plain HTTP instead of HTTPS; traffic can be intercepted or tampered with.",
            "points": 18,
        })

    if is_ip:
        score += 35
        indicators.append({
            "category": "IP-Based URL",
            "severity": "High",
            "detail": "Uses a raw IP address instead of a legitimate domain name, common in phishing kits.",
            "points": 35,
        })

    if parsed.username or parsed.password or "@" in parsed.netloc:
        score += 35
        indicators.append({
            "category": "Credential-Style @ Obfuscation",
            "severity": "High",
            "detail": "Contains '@' in the authority section, which attackers use to disguise the true destination domain.",
            "points": 35,
        })

    is_shortener = hostname in KNOWN_SHORTENERS
    if is_shortener:
        score += 22
        indicators.append({
            "category": "URL Shortener",
            "severity": "Medium",
            "detail": f"Uses URL shortener '{hostname}', hiding the final destination until inspected.",
            "points": 22,
        })

    has_punycode = "xn--" in hostname
    if has_punycode:
        score += 30
        indicators.append({
            "category": "IDN / Punycode Homograph",
            "severity": "High",
            "detail": "Contains Punycode ('xn--'), which can mimic legitimate domains using lookalike characters.",
            "points": 30,
        })

    labels = [lbl for lbl in hostname.split(".") if lbl]
    subdomain_depth = max(0, len(labels) - 2)
    if subdomain_depth >= 2:
        pts = min(24, subdomain_depth * 8)
        score += pts
        indicators.append({
            "category": "Excessive Subdomains",
            "severity": "Medium",
            "detail": f"Has {subdomain_depth} subdomain levels, often used to push deceptive brand names to the left of the real domain.",
            "points": pts,
        })

    for tld in SUSPICIOUS_TLDS:
        if hostname.endswith(tld):
            score += 18
            indicators.append({
                "category": "High-Abuse Top-Level Domain",
                "severity": "Medium",
                "detail": f"Uses '{tld}' TLD, which is frequently abused in disposable phishing campaigns.",
                "points": 18,
            })
            break

    impersonated_brand = _detect_brand_impersonation(hostname)
    if impersonated_brand:
        score += 38
        indicators.append({
            "category": "Brand Impersonation / Lookalike Domain",
            "severity": "Critical",
            "detail": f"Domain resembles or embeds the brand '{impersonated_brand}' without matching its official domain.",
            "points": 38,
        })

    full_path_query = f"{parsed.path} {parsed.query}".lower()
    matched_kw = [kw for kw in SUSPICIOUS_KEYWORDS if kw in full_path_query]
    if matched_kw:
        pts = min(22, 8 + len(matched_kw) * 4)
        score += pts
        indicators.append({
            "category": "Suspicious Path Keywords",
            "severity": "Medium",
            "detail": f"URL path/query contains sensitive lure keywords: {', '.join(matched_kw[:5])}.",
            "points": pts,
        })

    if parsed.port and parsed.port not in (80, 443):
        score += 15
        indicators.append({
            "category": "Non-Standard Port",
            "severity": "Medium",
            "detail": f"Connects to non-standard port {parsed.port}.",
            "points": 15,
        })

    if any(ord(ch) > 127 for ch in hostname):
        score += 34
        indicators.append({
            "category": "Unicode / Homograph Characters in Domain",
            "severity": "Critical",
            "detail": "Hostname contains non-ASCII characters that may visually spoof legitimate Latin brand letters.",
            "points": 34,
        })

    if OPEN_REDIRECT_RE.search(f"?{parsed.query}" if parsed.query else ""):
        score += 24
        indicators.append({
            "category": "Open-Redirect / Chained URL Parameter",
            "severity": "High",
            "detail": "Query string embeds another external URL via redirect/next/goto parameter—often abused to mask phishing destinations.",
            "points": 24,
        })

    path_lower = (parsed.path or "").lower()
    if path_lower.endswith(RISKY_FILE_EXTENSIONS):
        ext = "." + path_lower.rsplit(".", 1)[-1]
        score += 32
        indicators.append({
            "category": "Risky File / Payload Download Link",
            "severity": "High",
            "detail": f"URL points directly to a '{ext}' file, commonly used to distribute malware, malicious APKs, or offline phishing forms.",
            "points": 32,
        })

    if CRYPTO_PHISH_PATH_RE.search(full_path_query):
        score += 24
        indicators.append({
            "category": "Crypto Drainer / Phishing Kit Path",
            "severity": "High",
            "detail": "URL path matches common wallet-drainer or phishing-kit patterns (seed-phrase, airdrop, webscr, kyc-update).",
            "points": 24,
        })

    if any(len(lbl) >= 18 and sum(c.isdigit() for c in lbl) >= 4 for lbl in labels):
        score += 16
        indicators.append({
            "category": "High-Entropy / Random Subdomain",
            "severity": "Medium",
            "detail": "Contains an unusually long alphanumeric domain label typical of generated phishing infrastructure.",
            "points": 16,
        })

    if len(candidate) > 100 or candidate.count("%") >= 4:
        score += 10
        indicators.append({
            "category": "Obfuscated or Overly Long URL",
            "severity": "Low",
            "detail": "Unusually long or heavily percent-encoded URL structure.",
            "points": 10,
        })

    reputation = _check_threat_intel(candidate)
    if reputation.get("malicious_hits", 0) > 0:
        score += 45
        indicators.append({
            "category": "Threat Intelligence Match",
            "severity": "Critical",
            "detail": reputation["summary"],
            "points": 45,
        })

    score = max(5, min(98, score)) if indicators else 12

    return UrlSecurityReport(
        normalized_url=candidate,
        scheme=scheme,
        hostname=hostname,
        port=parsed.port,
        path=parsed.path or "/",
        is_valid=True,
        uses_https=uses_https,
        is_ip_literal=is_ip,
        is_shortener=is_shortener,
        has_punycode=has_punycode,
        subdomain_depth=subdomain_depth,
        risk_score=score,
        indicators=indicators,
        reputation=reputation,
    )
