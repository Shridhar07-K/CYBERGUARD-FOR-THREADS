from flask import Blueprint, g, jsonify, request

from services.firebase_service import list_user_notifications, mark_notification_read
from utils.auth_middleware import require_auth

notifications_bp = Blueprint("notifications", __name__, url_prefix="/api/notifications")


@notifications_bp.get("")
@require_auth
def get_notifications():
    uid = g.current_user["uid"]
    items = list_user_notifications(uid)
    unread_count = sum(1 for n in items if not n.get("read"))
    return jsonify({"notifications": items, "unreadCount": unread_count})


@notifications_bp.post("/read")
@require_auth
def read_notifications():
    uid = g.current_user["uid"]
    body = request.get_json(silent=True) or {}
    notif_id = body.get("notificationId")
    updated = mark_notification_read(uid, notification_id=notif_id)
    return jsonify({"markedRead": updated})
