from flask import Blueprint, g, jsonify, request

from services.firebase_service import (
    delete_user_scan,
    get_user_scan_by_id,
    list_user_scans,
)
from utils.auth_middleware import require_auth

scans_bp = Blueprint("scans", __name__, url_prefix="/api/scans")


@scans_bp.get("/history")
@require_auth
def get_scan_history():
    uid = g.current_user["uid"]
    scan_type = request.args.get("type")
    search = request.args.get("q")
    sort_order = request.args.get("sort", "desc")
    scans = list_user_scans(uid, scan_type=scan_type, search=search, sort_order=sort_order)
    return jsonify({"scans": scans, "total": len(scans)})


@scans_bp.get("/<scan_id>")
@require_auth
def get_scan_detail(scan_id: str):
    uid = g.current_user["uid"]
    scan = get_user_scan_by_id(uid, scan_id)
    if not scan:
        return jsonify({"error": "Scan record not found."}), 404
    return jsonify({"scan": scan})


@scans_bp.delete("/<scan_id>")
@require_auth
def remove_scan(scan_id: str):
    uid = g.current_user["uid"]
    deleted = delete_user_scan(uid, scan_id)
    if not deleted:
        return jsonify({"error": "Scan record not found or unauthorized."}), 404
    return jsonify({"deleted": True, "scanId": scan_id})
