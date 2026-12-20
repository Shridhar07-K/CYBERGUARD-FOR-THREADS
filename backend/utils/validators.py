import html
import re
from typing import Tuple

from config import Config

# Patterns for redacting sensitive personal data before persisting logs or community reports
EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE_RE = re.compile(r"(?<!\d)(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?){1,2}\d{4,6}(?!\d)")
CARD_RE = re.compile(r"\b(?:\d[ -]*?){13,19}\b")
OTP_CONTEXT_RE = re.compile(
    r"(?i)\b(otp|one[- ]time[- ]password|pin|cvv|cvc|passcode|password|pwd|mpin|upi[- ]?pin)\s*[:=\-]?\s*([A-Za-z0-9@#$%!&*]{3,16})"
)
BANK_ACCOUNT_RE = re.compile(r"(?i)\b(a/c|acct|account\s*(?:no|number)?)\s*[:#=\-]?\s*(\d{6,18})\b")


def sanitize_text(value: str, max_length: int = Config.MAX_TEXT_INPUT_LENGTH) -> str:
    """Normalize whitespace, strip control characters, and enforce max length."""
    if not isinstance(value, str):
        return ""
    cleaned = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", value)
    return cleaned.strip()[:max_length]


def validate_language(lang: str) -> str:
    if isinstance(lang, str) and lang.lower() in Config.SUPPORTED_LANGUAGES:
        return lang.lower()
    return "en"


def redact_sensitive_info(text: str, anonymize_pii: bool = False) -> Tuple[str, bool]:
    """
    Never store passwords, OTPs, CVVs, or card numbers submitted for analysis.
    Returns (redacted_text, contained_sensitive_secret).
    """
    if not text:
        return "", False

    had_secret = False

    def _mask_otp(match: re.Match) -> str:
        nonlocal had_secret
        had_secret = True
        return f"{match.group(1)}: [REDACTED_SECRET]"

    redacted = OTP_CONTEXT_RE.sub(_mask_otp, text)

    def _mask_card(match: re.Match) -> str:
        nonlocal had_secret
        digits = re.sub(r"\D", "", match.group(0))
        if 13 <= len(digits) <= 19:
            had_secret = True
            return "[REDACTED_CARD_NUMBER]"
        return match.group(0)

    redacted = CARD_RE.sub(_mask_card, redacted)

    def _mask_bank(match: re.Match) -> str:
        nonlocal had_secret
        had_secret = True
        return f"{match.group(1)} [REDACTED_ACCOUNT]"

    redacted = BANK_ACCOUNT_RE.sub(_mask_bank, redacted)

    if anonymize_pii:
        redacted = EMAIL_RE.sub("[REDACTED_EMAIL]", redacted)
        redacted = PHONE_RE.sub("[REDACTED_PHONE]", redacted)

    return redacted, had_secret


def make_safe_summary(text: str, max_len: int = 160) -> str:
    redacted, _ = redact_sensitive_info(text, anonymize_pii=False)
    single_line = re.sub(r"\s+", " ", redacted).strip()
    if len(single_line) > max_len:
        return single_line[: max_len - 3] + "..."
    return single_line


def escape_for_logs(value: str) -> str:
    """Escape log output safely without persisting user message bodies."""
    return html.escape(sanitize_text(value, 80)).replace("\n", " ").replace("\r", " ")
