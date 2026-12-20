from datetime import datetime, timedelta, timezone
from functools import wraps
from typing import Any, Callable, Dict, Optional

import jwt
from flask import g, jsonify, request

from config import Config
from services.firebase_service import is_firebase_live


def create_demo_token(user: Dict[str, Any]) -> str:
    payload = {
        "uid": user["userId"],
        "email": user.get("email", ""),
        "name": user.get("name", "CYBERGUARD User"),
        "role": user.get("role", "user"),
        "mode": "demo",
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")


def verify_bearer_token(token: str) -> Optional[Dict[str, Any]]:
    if not token:
        return None

    # 1. Try Firebase ID Token when Firebase Admin is active
    if is_firebase_live():
        try:
            from firebase_admin import auth as fb_auth

            decoded = fb_auth.verify_id_token(token)
            return {
                "uid": decoded["uid"],
                "email": decoded.get("email", ""),
                "name": decoded.get("name", ""),
                "role": "moderator" if decoded.get("admin") else "user",
                "mode": "firebase",
            }
        except Exception:
            pass

    # 2. Verify Demo Mode HMAC JWT signed with backend SECRET_KEY
    try:
        decoded = jwt.decode(token, Config.SECRET_KEY, algorithms=["HS256"])
        if decoded.get("uid"):
            return {
                "uid": decoded["uid"],
                "email": decoded.get("email", ""),
                "name": decoded.get("name", ""),
                "role": decoded.get("role", "user"),
                "mode": decoded.get("mode", "demo"),
            }
    except jwt.PyJWTError:
        return None

    return None


def require_auth(fn: Callable[..., Any]) -> Callable[..., Any]:
    @wraps(fn)
    def wrapper(*args: Any, **kwargs: Any):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Authentication required. Missing Bearer token."}), 401
        token = auth_header[7:].strip()
        user = verify_bearer_token(token)
        if not user:
            return jsonify({"error": "Invalid or expired authentication token."}), 401
        g.current_user = user
        return fn(*args, **kwargs)

    return wrapper
