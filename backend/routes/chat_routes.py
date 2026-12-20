from flask import Blueprint, g, jsonify, request

from config import Config
from services.chat_service import generate_chat_response
from utils.auth_middleware import require_auth
from utils.rate_limiter import limiter
from utils.validators import sanitize_text, validate_language

chat_bp = Blueprint("chat", __name__, url_prefix="/api")


@chat_bp.post("/chat")
@require_auth
@limiter.limit("25 per minute")
def chat_endpoint():
    body = request.get_json(silent=True) or {}
    message = sanitize_text(body.get("message", ""), Config.MAX_CHAT_MESSAGE_LENGTH)
    language = validate_language(body.get("language", "en"))
    raw_history = body.get("history", [])

    if len(message) < 2:
        return jsonify({"error": "Please enter a question for the AI Security Assistant."}), 400

    history = []
    if isinstance(raw_history, list):
        for item in raw_history[-8:]:
            if isinstance(item, dict) and item.get("role") in {"user", "assistant"}:
                history.append({
                    "role": item["role"],
                    "content": sanitize_text(str(item.get("content", "")), 600),
                })

    res = generate_chat_response(message, history, language)
    res["userId"] = g.current_user["uid"]
    return jsonify(res)
