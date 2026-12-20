from flask import Blueprint, g, jsonify, request

from config import Config
from services.firebase_service import (
    authenticate_demo_user,
    get_or_create_user_profile,
    is_firebase_live,
    register_demo_user,
    update_user_profile,
    upsert_demo_oauth_user,
)
from utils.auth_middleware import create_demo_token, require_auth
from utils.rate_limiter import limiter
from utils.validators import sanitize_text, validate_language

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.get("/status")
def system_status():
    return jsonify({
        "status": "ok",
        "firebaseLive": is_firebase_live(),
        "geminiLive": Config.has_gemini(),
        "demoMode": not (is_firebase_live() and Config.has_gemini()),
        "supportedLanguages": sorted(Config.SUPPORTED_LANGUAGES),
    })


@auth_bp.post("/demo-login")
@limiter.limit("20 per minute")
def demo_quick_login():
    """Allows one-click demo access when Firebase credentials are not configured."""
    profile = get_or_create_user_profile(
        "demo-user-001",
        name="Alex Rivera (Demo)",
        email="alex.demo@cyberguard.local",
        preferred_language="en",
    )
    token = create_demo_token(profile)
    return jsonify({"token": token, "user": profile, "mode": "demo"})


@auth_bp.post("/google-demo")
@limiter.limit("20 per minute")
def google_demo_login():
    """Simulated Google Sign-In when Firebase Auth client credentials are not configured."""
    body = request.get_json(silent=True) or {}
    name = sanitize_text(body.get("name", "Priya Sharma"), 80)
    email = sanitize_text(body.get("email", "priya.google.demo@gmail.com"), 120)

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({"error": "Please enter a valid Google email address."}), 400

    profile = upsert_demo_oauth_user(name=name, email=email, provider="google")
    token = create_demo_token(profile)
    return jsonify({"token": token, "user": profile, "mode": "demo"})


@auth_bp.post("/register")
@limiter.limit("10 per minute")
def demo_register():
    body = request.get_json(silent=True) or {}
    name = sanitize_text(body.get("name", ""), 80)
    email = sanitize_text(body.get("email", ""), 120)
    password = str(body.get("password", ""))
    preferred_lang = validate_language(body.get("preferredLanguage", "en"))

    if len(name) < 2 or "@" not in email or len(password) < 6:
        return jsonify({"error": "Provide a valid name (2+ chars), email, and password (6+ chars)."}), 400

    res = register_demo_user(name, email, password, preferred_lang)
    if "error" in res:
        return jsonify(res), 409

    token = create_demo_token(res)
    return jsonify({"token": token, "user": res, "mode": "demo"}), 201


@auth_bp.post("/login")
@limiter.limit("15 per minute")
def demo_login():
    body = request.get_json(silent=True) or {}
    email = sanitize_text(body.get("email", ""), 120)
    password = str(body.get("password", ""))

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user = authenticate_demo_user(email, password)
    if not user:
        return jsonify({"error": "Invalid email or password."}), 401

    token = create_demo_token(user)
    return jsonify({"token": token, "user": user, "mode": "demo"})


@auth_bp.post("/forgot-password")
@limiter.limit("6 per minute")
def forgot_password():
    body = request.get_json(silent=True) or {}
    email = sanitize_text(body.get("email", ""), 120)
    if "@" not in email:
        return jsonify({"error": "Please enter a valid email address."}), 400
    # Never confirm whether an email exists in production
    return jsonify({
        "message": "If an account matches this email, password reset instructions have been prepared (Demo Mode: use Demo Quick Sign-In or register a new demo account)."
    })


@auth_bp.get("/profile")
@require_auth
def get_profile():
    uid = g.current_user["uid"]
    profile = get_or_create_user_profile(
        uid,
        name=g.current_user.get("name", ""),
        email=g.current_user.get("email", ""),
    )
    return jsonify({"user": profile})


@auth_bp.patch("/profile")
@require_auth
def patch_profile():
    uid = g.current_user["uid"]
    body = request.get_json(silent=True) or {}
    updated = update_user_profile(uid, body)
    return jsonify({"user": updated})
