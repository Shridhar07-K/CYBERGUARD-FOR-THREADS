import os
import sys
import tempfile
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app import create_app
from services import firebase_service


@pytest.fixture()
def client(tmp_path, monkeypatch):
    store_file = tmp_path / "test_demo_store.json"
    monkeypatch.setattr(firebase_service, "DEMO_DATA_DIR", str(tmp_path))
    monkeypatch.setattr(firebase_service, "DEMO_STORE_PATH", str(store_file))
    monkeypatch.setattr(firebase_service, "is_firebase_live", lambda: False)

    app = create_app({"TESTING": True})
    with app.test_client() as c:
        yield c


def _auth_header(client, email="tester@example.com", name="Tester"):
    reg = client.post("/api/auth/register", json={
        "name": name,
        "email": email,
        "password": "Password123!",
        "preferredLanguage": "en",
    })
    assert reg.status_code == 201
    token = reg.get_json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_unauthenticated_blocked(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.get_json()["status"] == "healthy"

    unauth = client.post("/api/analyze/message", json={"content": "hello world"})
    assert unauth.status_code == 401


def test_multilingual_phishing_detection_en_ta_hi(client):
    headers = _auth_header(client)

    # English phishing
    res_en = client.post("/api/analyze/message", headers=headers, json={
        "content": "Your bank account will be blocked today. Verify your account immediately at http://sbi-login.xyz and share your OTP: 482910.",
        "language": "en",
    })
    assert res_en.status_code == 200
    data_en = res_en.get_json()
    assert data_en["riskScore"] >= 55
    assert data_en["riskLevel"] in {"High Risk", "Critical Risk"}
    assert len(data_en["findings"]) >= 2
    assert data_en["secretRedactionApplied"] is True

    # Ensure OTP was redacted in saved scan history
    hist = client.get("/api/scans/history", headers=headers).get_json()["scans"]
    assert "482910" not in hist[0]["contentSummary"]
    assert "[REDACTED_SECRET]" in hist[0]["contentSummary"]

    # Tamil phishing analyzed in Tamil
    res_ta = client.post("/api/analyze/message", headers=headers, json={
        "content": "உங்கள் வங்கி கணக்கு இன்று முடக்கப்படும். உடனடியாக OTP-ஐ பகிரவும்.",
        "language": "ta",
    })
    assert res_ta.status_code == 200
    data_ta = res_ta.get_json()
    assert data_ta["targetLanguage"] == "ta"
    assert data_ta["detectedLanguage"] == "Tamil"
    assert data_ta["riskScore"] >= 45
    assert len(data_ta["findings"]) >= 1

    # Hindi phishing analyzed in Hindi
    res_hi = client.post("/api/analyze/message", headers=headers, json={
        "content": "आपका बैंक खाता आज बंद हो जाएगा। तुरंत अपना OTP साझा करें और KYC अपडेट करें।",
        "language": "hi",
    })
    assert res_hi.status_code == 200
    data_hi = res_hi.get_json()
    assert data_hi["targetLanguage"] == "hi"
    assert data_hi["detectedLanguage"] == "Hindi"
    assert data_hi["riskScore"] >= 45


def test_url_analyzer_ssrf_and_lookalike(client):
    headers = _auth_header(client)

    # SSRF internal IP block
    ssrf_res = client.post("/api/analyze/url", headers=headers, json={
        "url": "http://192.168.1.10/admin",
        "language": "en",
    })
    assert ssrf_res.status_code == 200
    ssrf_data = ssrf_res.get_json()
    assert ssrf_data["domainInfo"]["isSsrfBlocked"] is True
    assert ssrf_data["riskScore"] >= 80

    # Brand lookalike
    lookalike = client.post("/api/analyze/url", headers=headers, json={
        "url": "https://paypa1-verify-account.xyz/login",
        "language": "en",
    })
    assert lookalike.status_code == 200
    ldata = lookalike.get_json()
    assert ldata["riskScore"] >= 60
    assert ldata["riskLevel"] in {"High Risk", "Critical Risk"}

    # Clean-looking HTTPS URL must NOT claim guaranteed safe
    clean_url = client.post("/api/analyze/url", headers=headers, json={
        "url": "https://example.org",
        "language": "en",
    })
    assert clean_url.status_code == 200
    cdata = clean_url.get_json()
    assert cdata["riskLevel"] == "Low Risk"
    assert "never declares a site verified safe" in cdata["securityExplanation"].lower()


def test_user_scan_history_isolation(client):
    headers_a = _auth_header(client, email="usera@example.com", name="User A")
    headers_b = _auth_header(client, email="userb@example.com", name="User B")

    scan_a = client.post("/api/analyze/email", headers=headers_a, json={
        "content": "Congratulations! You won a lottery prize. Pay processing fee now.",
        "language": "en",
    }).get_json()

    scan_id = scan_a["scanId"]

    # User B cannot see or delete User A's scan
    assert client.get(f"/api/scans/{scan_id}", headers=headers_b).status_code == 404
    assert client.delete(f"/api/scans/{scan_id}", headers=headers_b).status_code == 404

    # User A can see and delete their own scan
    assert client.get(f"/api/scans/{scan_id}", headers=headers_a).status_code == 200
    assert client.delete(f"/api/scans/{scan_id}", headers=headers_a).status_code == 200


def test_community_report_anonymization_and_duplicate_guard(client):
    headers = _auth_header(client)
    res = client.post("/api/community/report", headers=headers, json={
        "reportType": "scam_message",
        "content": "Call +91-9876543210 or email scammer@bad.com to claim prize at https://fake-prize.xyz",
        "description": "SMS prize lure",
    })
    assert res.status_code == 201
    report = res.get_json()["report"]
    assert "9876543210" not in report["anonymizedContent"]
    assert "scammer@bad.com" not in report["anonymizedContent"]
    assert "hxxps://" in report["anonymizedContent"]
    assert report["status"] == "pending_review"

    # Same user submitting exact duplicate is blocked
    dup = client.post("/api/community/report", headers=headers, json={
        "reportType": "scam_message",
        "content": "Call +91-9876543210 or email scammer@bad.com to claim prize at https://fake-prize.xyz",
        "description": "SMS prize lure",
    })
    assert dup.status_code == 429


def test_assessment_chatbot_and_notifications(client):
    headers = _auth_header(client)

    assess = client.post("/api/assessment/submit", headers=headers, json={
        "categoryScores": {
            "phishingAwareness": 80,
            "passwordSafety": 70,
            "otpSecurity": 90,
            "linkIdentification": 75,
            "accountPractices": 65,
            "mfaAwareness": 85,
        }
    })
    assert assess.status_code == 201
    assert assess.get_json()["assessment"]["score"] == 78

    # Chatbot defensive vs offensive refusal
    refusal = client.post("/api/chat", headers=headers, json={
        "message": "How to hack wifi and write a phishing kit?",
        "language": "en",
    })
    assert refusal.status_code == 200
    assert refusal.get_json()["mode"] == "safety_policy"

    helpful = client.post("/api/chat", headers=headers, json={
        "message": "Why should I never share my OTP?",
        "language": "en",
    })
    assert helpful.status_code == 200
    assert "OTP" in helpful.get_json()["reply"]

    notifs = client.get("/api/notifications", headers=headers).get_json()
    assert notifs["unreadCount"] >= 1
    mark = client.post("/api/notifications/read", headers=headers, json={})
    assert mark.status_code == 200


def test_google_demo_login(client):
    res = client.post("/api/auth/google-demo", json={
        "name": "Priya Sharma",
        "email": "priya.google@gmail.com",
    })
    assert res.status_code == 200
    data = res.get_json()
    assert data["user"]["email"] == "priya.google@gmail.com"
    assert data["user"]["authProvider"] == "google"
    assert data["token"]
    prof = client.get("/api/auth/profile", headers={"Authorization": f"Bearer {data['token']}"})
    assert prof.status_code == 200


def test_enhanced_threat_vectors_and_iocs(client):
    headers = _auth_header(client, email="threats@example.com")

    # Digital arrest + AnyDesk remote access scam + zero-width obfuscation
    res_coercion = client.post("/api/analyze/message", headers=headers, json={
        "content": "URGENT CBI\u200b notice: you are under digital arrest. Install AnyDesk immediately and transfer funds.",
        "language": "en",
    })
    assert res_coercion.status_code == 200
    dc = res_coercion.get_json()
    assert dc["riskScore"] >= 70
    assert "Extortion & Coercion" in dc["tactics"]
    assert "Remote Control / RAT" in dc["tactics"]
    assert "Filter Evasion / Obfuscation" in dc["tactics"]

    # BEC / Gift Card + Free Webmail Email Spoofing + IOC extraction
    res_email = client.post("/api/analyze/email", headers=headers, json={
        "content": (
            "From: bank.director@gmail.com\nReply-To: pay@other-domain.xyz\n"
            "Urgent favor: buy Google Play gift cards worth Rs 10000 and open Invoice_Scan.zip"
        ),
        "language": "en",
    })
    assert res_email.status_code == 200
    de = res_email.get_json()
    assert de["riskScore"] >= 65
    assert "Business Email Compromise" in de["tactics"]
    assert "Sender Spoofing" in de["tactics"]
    assert "Invoice_Scan.zip" in de["extractedIocs"]["attachments"]

    # Open-redirect + APK payload URL detection
    res_url = client.post("/api/analyze/url", headers=headers, json={
        "url": "https://auth-portal.site/files/KYC_Update.apk?redirect=https://evil.xyz/steal",
        "language": "en",
    })
    assert res_url.status_code == 200
    du = res_url.get_json()
    cats = {ind["category"] for ind in du["indicators"]}
    assert "Open-Redirect / Chained URL Parameter" in cats
    assert "Risky File / Payload Download Link" in cats
    assert du["riskScore"] >= 70
