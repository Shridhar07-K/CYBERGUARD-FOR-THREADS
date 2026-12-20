from flask import Blueprint, g, jsonify, request

from config import Config
from services.analyzer import analyze_message_or_email, analyze_url_submission
from services.firebase_service import create_notification, save_scan_record
from utils.auth_middleware import require_auth
from utils.rate_limiter import limiter
from utils.validators import (
    make_safe_summary,
    redact_sensitive_info,
    sanitize_text,
    validate_language,
)

analyze_bp = Blueprint("analyze", __name__, url_prefix="/api/analyze")


def _handle_text_scan(scan_type: str):
    body = request.get_json(silent=True) or {}
    raw_content = sanitize_text(body.get("content", ""), Config.MAX_TEXT_INPUT_LENGTH)
    language = validate_language(body.get("language", "en"))

    if len(raw_content) < 5:
        return jsonify({"error": f"Please enter at least 5 characters of {scan_type} text to analyze."}), 400

    # Scrub secrets before any persistence or notification
    redacted_content, contained_secret = redact_sensitive_info(raw_content, anonymize_pii=False)

    result = analyze_message_or_email(raw_content, scan_type=scan_type, target_language=language)
    result["secretRedactionApplied"] = contained_secret
    if contained_secret:
        result["secretWarning"] = (
            "Sensitive secret pattern detected (e.g., OTP, password, or card number). "
            "CYBERGUARD automatically redacted it before saving scan history."
        )

    uid = g.current_user["uid"]
    saved = save_scan_record(
        uid,
        {
            "scanType": scan_type,
            "contentSummary": make_safe_summary(redacted_content),
            "riskScore": result["riskScore"],
            "riskLevel": result["riskLevel"],
            "findings": result["findings"],
            "explanation": result["summary"],
            "analysisMode": result["analysisMode"],
            "isSimulated": result["isSimulated"],
            "details": {
                "targetLanguage": result["targetLanguage"],
                "detectedLanguage": result["detectedLanguage"],
                "confidence": result["confidence"],
                "uncertaintyNote": result["uncertaintyNote"],
                "explanationPanel": result["explanationPanel"],
                "recommendedActions": result["recommendedActions"],
                "embeddedUrls": result["embeddedUrls"],
            },
        },
    )

    # Create notification for scan completion / high-risk alert
    if result["riskScore"] >= 55:
        create_notification(
            uid,
            "security_alert",
            f"{result['riskLevel']} {scan_type.capitalize()} Detected",
            f"Your {scan_type} scan scored {result['riskScore']}/100 ({result['riskLevel']}). Review recommended safety actions.",
        )
    else:
        create_notification(
            uid,
            "scan_complete",
            f"{scan_type.capitalize()} Scan Completed",
            f"Scan finished with score {result['riskScore']}/100 ({result['riskLevel']}).",
        )

    result["scanId"] = saved["scanId"]
    result["createdAt"] = saved["createdAt"]
    return jsonify(result)


@analyze_bp.post("/message")
@require_auth
@limiter.limit("30 per minute")
def analyze_message():
    return _handle_text_scan("message")


@analyze_bp.post("/email")
@require_auth
@limiter.limit("30 per minute")
def analyze_email():
    return _handle_text_scan("email")


@analyze_bp.post("/url")
@require_auth
@limiter.limit("30 per minute")
def analyze_url():
    body = request.get_json(silent=True) or {}
    raw_url = sanitize_text(body.get("url", ""), Config.MAX_URL_LENGTH)
    language = validate_language(body.get("language", "en"))

    if not raw_url:
        return jsonify({"error": "Please enter a URL to analyze."}), 400

    result = analyze_url_submission(raw_url, target_language=language)
    if not result.get("valid", True):
        return jsonify({"error": result.get("error", "Invalid URL provided.")}), 400

    uid = g.current_user["uid"]
    saved = save_scan_record(
        uid,
        {
            "scanType": "url",
            "contentSummary": result["submittedUrl"][:160],
            "riskScore": result["riskScore"],
            "riskLevel": result["riskLevel"],
            "findings": [
                {
                    "highlightedText": result["domainInfo"]["hostname"] or result["submittedUrl"],
                    "threatCategory": ind["category"],
                    "severity": ind["severity"],
                    "explanation": ind["detail"],
                    "riskContribution": ind.get("points", 15),
                    "suggestedAction": "Inspect domain spelling carefully before trusting.",
                }
                for ind in result.get("indicators", [])
            ],
            "explanation": result["securityExplanation"],
            "analysisMode": result["analysisMode"],
            "isSimulated": result["isSimulated"],
            "details": {
                "domainInfo": result["domainInfo"],
                "reputation": result["reputation"],
                "confidence": result["confidence"],
                "uncertaintyNote": result["uncertaintyNote"],
                "explanationPanel": result["explanationPanel"],
                "recommendedActions": result["recommendedActions"],
            },
        },
    )

    if result["riskScore"] >= 55:
        create_notification(
            uid,
            "security_alert",
            f"{result['riskLevel']} URL Flagged",
            f"URL scan for '{result['domainInfo']['hostname']}' scored {result['riskScore']}/100.",
        )

    result["scanId"] = saved["scanId"]
    result["createdAt"] = saved["createdAt"]
    return jsonify(result)
