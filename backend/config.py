import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"))


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "cyberguard-dev-secret-change-in-prod")
    PORT = int(os.environ.get("PORT", 5000))
    FRONTEND_ORIGIN = os.environ.get("FRONTEND_ORIGIN", "http://localhost:5173")

    # AI Provider Settings
    AI_PROVIDER = os.environ.get("AI_PROVIDER", "gemini").lower()
    GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash").strip()

    # Threat Intelligence APIs
    VIRUSTOTAL_API_KEY = os.environ.get("VIRUSTOTAL_API_KEY", "").strip()
    GOOGLE_SAFE_BROWSING_API_KEY = os.environ.get("GOOGLE_SAFE_BROWSING_API_KEY", "").strip()

    # Firebase Admin Settings
    FIREBASE_CREDENTIALS_PATH = os.environ.get("FIREBASE_CREDENTIALS_PATH", "").strip()
    FIREBASE_CREDENTIALS_JSON = os.environ.get("FIREBASE_CREDENTIALS_JSON", "").strip()
    FIREBASE_PROJECT_ID = os.environ.get("FIREBASE_PROJECT_ID", "").strip()

    # Request size & input limits
    MAX_CONTENT_LENGTH = 256 * 1024  # 256 KB max HTTP body
    MAX_TEXT_INPUT_LENGTH = 8000
    MAX_URL_LENGTH = 2048
    MAX_CHAT_MESSAGE_LENGTH = 1500
    MAX_REPORT_DESCRIPTION_LENGTH = 600

    # Supported languages
    SUPPORTED_LANGUAGES = {"en", "ta", "hi"}

    # Demo mode flag
    EXPLICIT_DEMO_MODE = os.environ.get("CYBERGUARD_DEMO_MODE", "").lower() == "true"

    @classmethod
    def has_gemini(cls) -> bool:
        return bool(cls.GEMINI_API_KEY and not cls.GEMINI_API_KEY.startswith("your-"))

    @classmethod
    def has_firebase(cls) -> bool:
        return bool(cls.FIREBASE_CREDENTIALS_PATH or cls.FIREBASE_CREDENTIALS_JSON)
