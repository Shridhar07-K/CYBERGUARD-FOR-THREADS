from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from routes.analyze_routes import analyze_bp
from routes.assessment_routes import assessment_bp
from routes.auth_routes import auth_bp
from routes.chat_routes import chat_bp
from routes.community_routes import community_bp
from routes.notification_routes import notifications_bp
from routes.scan_routes import scans_bp
from utils.rate_limiter import limiter


def create_app(test_config: dict = None) -> Flask:
    app = Flask(__name__)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    CORS(
        app,
        resources={r"/api/*": {"origins": [Config.FRONTEND_ORIGIN, "http://localhost:5173", "http://127.0.0.1:5173"]}},
        supports_credentials=True,
    )
    limiter.init_app(app)

    @app.after_request
    def set_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

    @app.get("/api/health")
    def health():
        return jsonify({"status": "healthy", "service": "CYBERGUARD API"})

    @app.errorhandler(413)
    def request_too_large(_err):
        return jsonify({"error": "Request payload exceeds maximum allowed size."}), 413

    @app.errorhandler(429)
    def rate_limit_exceeded(_err):
        return jsonify({"error": "Rate limit exceeded. Please wait a moment and try again."}), 429

    @app.errorhandler(500)
    def internal_error(_err):
        return jsonify({"error": "An internal server error occurred."}), 500

    app.register_blueprint(auth_bp)
    app.register_blueprint(analyze_bp)
    app.register_blueprint(community_bp)
    app.register_blueprint(scans_bp)
    app.register_blueprint(assessment_bp)
    app.register_blueprint(notifications_bp)
    app.register_blueprint(chat_bp)

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=Config.PORT, debug=False)
