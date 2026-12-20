from flask import Blueprint, g, jsonify, request

from config import Config
from services.firebase_service import (
    create_community_report,
    create_notification,
    list_community_reports,
    moderate_community_report,
)
from utils.auth_middleware import require_auth
from utils.rate_limiter import limiter
from utils.validators import redact_sensitive_info, sanitize_text

community_bp = Blueprint("community", __name__, url_prefix="/api/community")

VALID_REPORT_TYPES = {
    "suspicious_url",
    "scam_message",
    "fraud_job",
    "fake_payment",
    "impersonation",
}


@community_bp.get("/reports")
@require_auth
def get_reports():
    report_type = request.args.get("type", "all")
    status = request.args.get("status", "all")
    data = list_community_reports(report_type=report_type, status=status)
    return jsonify(data)


@community_bp.post("/report")
@require_auth
@limiter.limit("12 per minute")
def submit_report():
    body = request.get_json(silent=True) or {}
    report_type = str(body.get("reportType", "")).strip()
    raw_content = sanitize_text(body.get("content", ""), 1000)
    description = sanitize_text(body.get("description", ""), Config.MAX_REPORT_DESCRIPTION_LENGTH)

    if report_type not in VALID_REPORT_TYPES:
        return jsonify({"error": "Invalid report category."}), 400
    if len(raw_content) < 6:
        return jsonify({"error": "Please provide at least 6 characters describing the suspicious URL or message."}), 400

    # Anonymize personal emails, phones, OTPs, bank accounts, and defang URLs for safety
    anonymized, _ = redact_sensitive_info(raw_content, anonymize_pii=True)
    anonymized = anonymized.replace("http://", "hxxp://").replace("https://", "hxxps://")
    clean_desc, _ = redact_sensitive_info(description, anonymize_pii=True)

    uid = g.current_user["uid"]
    report = create_community_report(uid, report_type, anonymized, clean_desc)

    if report.get("duplicateBlocked"):
        return jsonify({
            "error": "Duplicate submission prevented: you already reported this indicator recently.",
            "report": report,
        }), 429

    if not report.get("duplicateMerged"):
        create_notification(
            uid,
            "community_update",
            "Community Report Submitted",
            "Your anonymized threat report is queued for review. Thank you for helping protect others.",
        )

    return jsonify({
        "report": report,
        "message": (
            "Merged with an existing matching report to prevent duplicates."
            if report.get("duplicateMerged")
            else "Report submitted and anonymized successfully (status: pending_review)."
        ),
    }), 201


@community_bp.patch("/reports/<report_id>/moderate")
@require_auth
@limiter.limit("20 per minute")
def moderate_report(report_id: str):
    if g.current_user.get("role") != "moderator" and g.current_user.get("mode") != "demo":
        return jsonify({"error": "Moderator privileges required."}), 403
    body = request.get_json(silent=True) or {}
    new_status = str(body.get("status", "")).strip()
    updated = moderate_community_report(report_id, new_status)
    if not updated:
        return jsonify({"error": "Report not found or invalid moderation status."}), 404
    return jsonify({"report": updated})
