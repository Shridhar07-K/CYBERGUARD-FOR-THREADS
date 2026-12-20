from flask import Blueprint, g, jsonify, request

from services.firebase_service import (
    create_notification,
    list_community_reports,
    list_user_assessments,
    list_user_notifications,
    list_user_scans,
    save_safety_assessment,
)
from utils.auth_middleware import require_auth
from utils.rate_limiter import limiter

assessment_bp = Blueprint("assessment", __name__, url_prefix="/api")

EXPECTED_CATEGORIES = {
    "phishingAwareness",
    "passwordSafety",
    "otpSecurity",
    "linkIdentification",
    "accountPractices",
    "mfaAwareness",
}


def _build_recommendations(category_scores: dict) -> list:
    recs = []
    if category_scores.get("passwordSafety", 100) < 75:
        recs.append("Use unique, long passphrases (12+ characters) stored in a trusted password manager.")
    if category_scores.get("mfaAwareness", 100) < 75:
        recs.append("Enable app-based Multi-Factor Authentication (MFA) on email, banking, and social accounts.")
    if category_scores.get("otpSecurity", 100) < 85:
        recs.append("Never share OTPs, PINs, or UPI approvals—even with callers claiming to be bank staff.")
    if category_scores.get("linkIdentification", 100) < 75:
        recs.append("Inspect full domain spellings and scan unknown shortened links in CYBERGUARD URL Analyzer.")
    if category_scores.get("phishingAwareness", 100) < 75:
        recs.append("Pause whenever a message creates urgent fear of account closure and verify via official apps.")
    if category_scores.get("accountPractices", 100) < 75:
        recs.append("Review active account sessions regularly and turn on real-time login/transaction alerts.")
    if not recs:
        recs.append("Strong awareness baseline! Stay alert for new social engineering tactics and retake periodically.")
    return recs


@assessment_bp.post("/assessment/submit")
@require_auth
@limiter.limit("15 per minute")
def submit_assessment():
    body = request.get_json(silent=True) or {}
    raw_scores = body.get("categoryScores", {})
    if not isinstance(raw_scores, dict):
        return jsonify({"error": "Invalid categoryScores payload."}), 400

    cleaned = {}
    for cat in EXPECTED_CATEGORIES:
        val = raw_scores.get(cat)
        if not isinstance(val, (int, float)):
            return jsonify({"error": f"Missing or invalid score for {cat}."}), 400
        cleaned[cat] = max(0, min(100, int(round(val))))

    overall = int(round(sum(cleaned.values()) / len(EXPECTED_CATEGORIES)))
    recommendations = _build_recommendations(cleaned)

    uid = g.current_user["uid"]
    saved = save_safety_assessment(uid, overall, cleaned, recommendations)
    create_notification(
        uid,
        "account_security",
        "Digital Safety Score Updated",
        f"Your cybersecurity awareness assessment score is {overall}/100.",
    )
    return jsonify({"assessment": saved}), 201


@assessment_bp.get("/assessment/history")
@require_auth
def get_assessment_history():
    uid = g.current_user["uid"]
    history = list_user_assessments(uid)
    return jsonify({"assessments": history})


@assessment_bp.get("/dashboard/stats")
@require_auth
def get_dashboard_stats():
    uid = g.current_user["uid"]
    scans = list_user_scans(uid)
    assessments = list_user_assessments(uid)
    notifications = list_user_notifications(uid)
    community = list_community_reports()

    suspicious_messages = sum(
        1 for s in scans if s.get("scanType") in {"message", "email"} and s.get("riskScore", 0) >= 28
    )
    suspicious_urls = sum(
        1 for s in scans if s.get("scanType") == "url" and s.get("riskScore", 0) >= 28
    )

    distribution = {"Low Risk": 0, "Medium Risk": 0, "High Risk": 0, "Critical Risk": 0}
    by_type = {"message": 0, "url": 0, "email": 0}
    for s in scans:
        rl = s.get("riskLevel", "Low Risk")
        if rl in distribution:
            distribution[rl] += 1
        st = s.get("scanType", "message")
        if st in by_type:
            by_type[st] += 1

    latest_score = assessments[0]["score"] if assessments else None

    return jsonify({
        "totalScans": len(scans),
        "suspiciousMessagesDetected": suspicious_messages,
        "suspiciousUrlsIdentified": suspicious_urls,
        "digitalSafetyScore": latest_score,
        "recentScans": scans[:5],
        "threatDistribution": [
            {"name": k, "value": v} for k, v in distribution.items()
        ],
        "scansByType": [
            {"name": k.capitalize(), "count": v} for k, v in by_type.items()
        ],
        "recentAlerts": [n for n in notifications if n.get("category") in {"security_alert", "community_update"}][:4],
        "communitySummary": community["stats"],
        "isDemoData": any(s.get("isSimulated", True) for s in scans),
    })
