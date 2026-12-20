import hashlib
import json
import logging
import os
import threading
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from config import Config

logger = logging.getLogger(__name__)

_lock = threading.Lock()
DEMO_DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
DEMO_STORE_PATH = os.path.join(DEMO_DATA_DIR, "demo_store.json")

_firebase_app = None
_firestore_db = None


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _init_firebase() -> bool:
    global _firebase_app, _firestore_db
    if _firestore_db is not None:
        return True
    if not Config.has_firebase():
        return False

    try:
        import firebase_admin
        from firebase_admin import credentials, firestore

        if not firebase_admin._apps:
            if Config.FIREBASE_CREDENTIALS_JSON:
                cred_dict = json.loads(Config.FIREBASE_CREDENTIALS_JSON)
                cred = credentials.Certificate(cred_dict)
            else:
                cred = credentials.Certificate(Config.FIREBASE_CREDENTIALS_PATH)
            options = {"projectId": Config.FIREBASE_PROJECT_ID} if Config.FIREBASE_PROJECT_ID else None
            _firebase_app = firebase_admin.initialize_app(cred, options)
        _firestore_db = firestore.client()
        return True
    except Exception as exc:
        logger.warning("Firebase Admin unavailable, using Demo Store: %s", type(exc).__name__)
        return False


def is_firebase_live() -> bool:
    return _init_firebase()


def _seed_demo_store() -> Dict[str, Any]:
    now = datetime.now(timezone.utc)
    demo_uid = "demo-user-001"
    return {
        "users": {
            demo_uid: {
                "userId": demo_uid,
                "name": "Alex Rivera (Demo)",
                "email": "alex.demo@cyberguard.local",
                "passwordHash": hashlib.sha256("CyberGuard#2026".encode()).hexdigest(),
                "preferredLanguage": "en",
                "role": "moderator",
                "createdAt": (now - timedelta(days=12)).isoformat(),
            }
        },
        "scanHistory": [
            {
                "scanId": "scan-demo-101",
                "userId": demo_uid,
                "scanType": "message",
                "contentSummary": "URGENT: Your bank account will be blocked today. Verify your KYC immediately at http://sbi-kyc-update.xyz/login",
                "riskScore": 91,
                "riskLevel": "Critical Risk",
                "findings": [
                    {
                        "highlightedText": "Your bank account will be blocked today",
                        "threatCategory": "Artificial Urgency / Pressure",
                        "severity": "High",
                        "explanation": "Creates fear or time pressure so you act quickly without verifying the sender.",
                        "riskContribution": 22,
                        "suggestedAction": "Verify independently via your bank's official app.",
                    },
                    {
                        "highlightedText": "http://sbi-kyc-update.xyz/login",
                        "threatCategory": "Embedded Suspicious Link",
                        "severity": "Critical",
                        "explanation": "Impersonates a bank domain on a high-abuse .xyz TLD over unencrypted HTTP.",
                        "riskContribution": 30,
                        "suggestedAction": "Never click unverified KYC links.",
                    },
                ],
                "explanation": "This message combines artificial urgency, bank impersonation, and a lookalike HTTP phishing URL.",
                "analysisMode": "demo",
                "isSimulated": True,
                "createdAt": (now - timedelta(hours=3)).isoformat(),
            },
            {
                "scanId": "scan-demo-102",
                "userId": demo_uid,
                "scanType": "url",
                "contentSummary": "https://paypa1-security-check.top/verify-account",
                "riskScore": 82,
                "riskLevel": "Critical Risk",
                "findings": [
                    {
                        "highlightedText": "paypa1-security-check.top",
                        "threatCategory": "Brand Impersonation / Lookalike Domain",
                        "severity": "Critical",
                        "explanation": "Substitutes '1' for 'l' to impersonate PayPal on a disposable .top domain.",
                        "riskContribution": 38,
                        "suggestedAction": "Navigate to paypal.com manually.",
                    }
                ],
                "explanation": "Detected lookalike homoglyph domain impersonation and suspicious login path keywords.",
                "analysisMode": "demo",
                "isSimulated": True,
                "createdAt": (now - timedelta(days=1)).isoformat(),
            },
            {
                "scanId": "scan-demo-103",
                "userId": demo_uid,
                "scanType": "email",
                "contentSummary": "Congratulations! Remote Data Entry Job - Earn 4500 daily. Pay 499 registration fee to confirm onboarding.",
                "riskScore": 66,
                "riskLevel": "High Risk",
                "findings": [
                    {
                        "highlightedText": "Pay 499 registration fee",
                        "threatCategory": "Suspicious Payment / UPI Request",
                        "severity": "High",
                        "explanation": "Legitimate employers never ask candidates to pay registration fees.",
                        "riskContribution": 24,
                        "suggestedAction": "Verify recruiters via official company career portals.",
                    }
                ],
                "explanation": "Exhibits classic fraudulent job offer indicators including advance fee requests.",
                "analysisMode": "demo",
                "isSimulated": True,
                "createdAt": (now - timedelta(days=2)).isoformat(),
            },
            {
                "scanId": "scan-demo-104",
                "userId": demo_uid,
                "scanType": "message",
                "contentSummary": "Hi team, reminder that our project sync starts at 4 PM IST today. See you on the call.",
                "riskScore": 14,
                "riskLevel": "Low Risk",
                "findings": [],
                "explanation": "No obvious high-risk phishing phrases were detected, though absence of indicators never guarantees legitimacy.",
                "analysisMode": "demo",
                "isSimulated": True,
                "createdAt": (now - timedelta(days=3)).isoformat(),
            },
        ],
        "communityReports": [
            {
                "reportId": "rep-demo-201",
                "userId": demo_uid,
                "reportType": "suspicious_url",
                "anonymizedContent": "hxxps://hdfc-kyc-reward[.]xyz/verify",
                "contentHash": hashlib.sha256(b"suspicious_url:hxxps://hdfc-kyc-reward[.]xyz/verify").hexdigest(),
                "description": "Received via SMS claiming reward points expire tonight.",
                "status": "community_flagged_unverified",
                "reportCount": 7,
                "isSampleDemo": True,
                "createdAt": (now - timedelta(hours=6)).isoformat(),
            },
            {
                "reportId": "rep-demo-202",
                "userId": demo_uid,
                "reportType": "fraud_job",
                "anonymizedContent": "Telegram HR offering Rs 3,500/day for liking YouTube videos after Rs 1,000 security deposit.",
                "contentHash": hashlib.sha256(b"fraud_job:telegram hr task scam").hexdigest(),
                "description": "Task-scam pattern targeting college students.",
                "status": "reviewed_warning",
                "reportCount": 14,
                "isSampleDemo": True,
                "createdAt": (now - timedelta(days=1, hours=4)).isoformat(),
            },
            {
                "reportId": "rep-demo-203",
                "userId": demo_uid,
                "reportType": "fake_payment",
                "anonymizedContent": "Fake UPI refund QR code sent on OLX marketplace listing claiming buyer already paid.",
                "contentHash": hashlib.sha256(b"fake_payment:upi qr refund scam").hexdigest(),
                "description": "Tried to trick seller into entering UPI PIN to 'receive' money.",
                "status": "reviewed_warning",
                "reportCount": 9,
                "isSampleDemo": True,
                "createdAt": (now - timedelta(days=2)).isoformat(),
            },
            {
                "reportId": "rep-demo-204",
                "userId": demo_uid,
                "reportType": "impersonation",
                "anonymizedContent": "Caller pretending to be FedEx customs officer demanding parcel clearance fee via [REDACTED_PHONE].",
                "contentHash": hashlib.sha256(b"impersonation:fedex customs parcel").hexdigest(),
                "description": "Fake courier customs arrest threat scam.",
                "status": "pending_review",
                "reportCount": 4,
                "isSampleDemo": True,
                "createdAt": (now - timedelta(days=3)).isoformat(),
            },
        ],
        "safetyAssessments": [
            {
                "assessmentId": "assess-demo-301",
                "userId": demo_uid,
                "score": 68,
                "categoryScores": {
                    "phishingAwareness": 75,
                    "passwordSafety": 60,
                    "otpSecurity": 85,
                    "linkIdentification": 65,
                    "accountPractices": 60,
                    "mfaAwareness": 63,
                },
                "recommendations": [
                    "Switch from reused passwords to a password manager with unique passphrases.",
                    "Enable authenticator-app MFA on your primary email and banking logins.",
                ],
                "completedAt": (now - timedelta(days=5)).isoformat(),
            },
            {
                "assessmentId": "assess-demo-302",
                "userId": demo_uid,
                "score": 82,
                "categoryScores": {
                    "phishingAwareness": 88,
                    "passwordSafety": 80,
                    "otpSecurity": 95,
                    "linkIdentification": 78,
                    "accountPractices": 75,
                    "mfaAwareness": 76,
                },
                "recommendations": [
                    "Practice inspecting lookalike domains and shortened URLs before clicking.",
                ],
                "completedAt": (now - timedelta(days=1)).isoformat(),
            },
        ],
        "notifications": [
            {
                "notificationId": "notif-demo-401",
                "userId": demo_uid,
                "category": "security_alert",
                "title": "Demo Mode Active",
                "message": "CYBERGUARD is running in Demonstration Mode with sample telemetry. Connect Firebase & Gemini keys in .env for live cloud mode.",
                "read": False,
                "createdAt": (now - timedelta(hours=2)).isoformat(),
            },
            {
                "notificationId": "notif-demo-402",
                "userId": demo_uid,
                "category": "community_update",
                "title": "Rising Threat: Fake KYC SMS Links",
                "message": "Community members flagged 7+ lookalike banking KYC domains in the past 24 hours. Never share OTPs.",
                "read": False,
                "createdAt": (now - timedelta(hours=5)).isoformat(),
            },
            {
                "notificationId": "notif-demo-403",
                "userId": demo_uid,
                "category": "scan_complete",
                "title": "Critical Risk Scan Logged",
                "message": "A recent message scan scored 91/100 (Critical Risk) due to bank impersonation & suspicious URL.",
                "read": True,
                "createdAt": (now - timedelta(days=1)).isoformat(),
            },
        ],
    }


def _load_demo_store() -> Dict[str, Any]:
    os.makedirs(DEMO_DATA_DIR, exist_ok=True)
    if not os.path.exists(DEMO_STORE_PATH):
        seeded = _seed_demo_store()
        with open(DEMO_STORE_PATH, "w", encoding="utf-8") as f:
            json.dump(seeded, f, indent=2, ensure_ascii=False)
        return seeded
    try:
        with open(DEMO_STORE_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        seeded = _seed_demo_store()
        return seeded


def _save_demo_store(data: Dict[str, Any]) -> None:
    os.makedirs(DEMO_DATA_DIR, exist_ok=True)
    with open(DEMO_STORE_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


# ---------------------------------------------------------------------------
# User Operations
# ---------------------------------------------------------------------------

def get_or_create_user_profile(user_id: str, name: str = "", email: str = "", preferred_language: str = "en") -> Dict[str, Any]:
    if is_firebase_live():
        doc_ref = _firestore_db.collection("users").document(user_id)
        doc = doc_ref.get()
        if doc.exists:
            return doc.to_dict()
        profile = {
            "userId": user_id,
            "name": name or (email.split("@")[0] if email else "CYBERGUARD User"),
            "email": email,
            "preferredLanguage": preferred_language if preferred_language in {"en", "ta", "hi"} else "en",
            "createdAt": _utc_now_iso(),
        }
        doc_ref.set(profile)
        return profile

    with _lock:
        store = _load_demo_store()
        user = store["users"].get(user_id)
        if not user:
            user = {
                "userId": user_id,
                "name": name or (email.split("@")[0] if email else "CYBERGUARD User"),
                "email": email,
                "preferredLanguage": preferred_language if preferred_language in {"en", "ta", "hi"} else "en",
                "role": "user",
                "createdAt": _utc_now_iso(),
            }
            store["users"][user_id] = user
            _save_demo_store(store)
        return {k: v for k, v in user.items() if k != "passwordHash"}


def update_user_profile(user_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
    allowed = {}
    if "name" in updates and isinstance(updates["name"], str) and updates["name"].strip():
        allowed["name"] = updates["name"].strip()[:80]
    if "preferredLanguage" in updates and updates["preferredLanguage"] in {"en", "ta", "hi"}:
        allowed["preferredLanguage"] = updates["preferredLanguage"]

    if is_firebase_live():
        doc_ref = _firestore_db.collection("users").document(user_id)
        if allowed:
            doc_ref.set(allowed, merge=True)
        doc = doc_ref.get()
        return doc.to_dict() or {"userId": user_id, **allowed}

    with _lock:
        store = _load_demo_store()
        user = store["users"].get(user_id) or {"userId": user_id, "createdAt": _utc_now_iso()}
        user.update(allowed)
        store["users"][user_id] = user
        _save_demo_store(store)
        return {k: v for k, v in user.items() if k != "passwordHash"}


def register_demo_user(name: str, email: str, password: str, preferred_language: str = "en") -> Dict[str, Any]:
    email_norm = email.strip().lower()
    with _lock:
        store = _load_demo_store()
        for existing in store["users"].values():
            if existing.get("email", "").lower() == email_norm:
                return {"error": "An account with this email already exists."}
        uid = f"user-{uuid.uuid4().hex[:12]}"
        user = {
            "userId": uid,
            "name": name.strip()[:80],
            "email": email_norm,
            "passwordHash": hashlib.sha256(password.encode("utf-8")).hexdigest(),
            "preferredLanguage": preferred_language if preferred_language in {"en", "ta", "hi"} else "en",
            "role": "user",
            "createdAt": _utc_now_iso(),
        }
        store["users"][uid] = user
        # Create welcome notification
        store["notifications"].insert(0, {
            "notificationId": f"notif-{uuid.uuid4().hex[:10]}",
            "userId": uid,
            "category": "account_security",
            "title": "Welcome to CYBERGUARD",
            "message": "Your security workspace is ready. Take the Digital Safety Score assessment to establish your baseline.",
            "read": False,
            "createdAt": _utc_now_iso(),
        })
        _save_demo_store(store)
        return {k: v for k, v in user.items() if k != "passwordHash"}


def authenticate_demo_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    email_norm = email.strip().lower()
    pw_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
    with _lock:
        store = _load_demo_store()
        for user in store["users"].values():
            if user.get("email", "").lower() == email_norm and user.get("passwordHash") == pw_hash:
                return {k: v for k, v in user.items() if k != "passwordHash"}
    return None


def upsert_demo_oauth_user(name: str, email: str, provider: str = "google") -> Dict[str, Any]:
    email_norm = email.strip().lower()
    with _lock:
        store = _load_demo_store()
        for existing in store["users"].values():
            if existing.get("email", "").lower() == email_norm:
                if name.strip() and not existing.get("name"):
                    existing["name"] = name.strip()[:80]
                existing["authProvider"] = provider
                _save_demo_store(store)
                return {k: v for k, v in existing.items() if k != "passwordHash"}

        uid = f"google-{uuid.uuid4().hex[:12]}"
        user = {
            "userId": uid,
            "name": name.strip()[:80] or email_norm.split("@")[0],
            "email": email_norm,
            "authProvider": provider,
            "preferredLanguage": "en",
            "role": "user",
            "createdAt": _utc_now_iso(),
        }
        store["users"][uid] = user
        store["notifications"].insert(0, {
            "notificationId": f"notif-{uuid.uuid4().hex[:10]}",
            "userId": uid,
            "category": "account_security",
            "title": "Signed In with Google (Demo)",
            "message": "Your Google demo profile is connected. Scan messages, emails, and links safely.",
            "read": False,
            "createdAt": _utc_now_iso(),
        })
        _save_demo_store(store)
        return user


# ---------------------------------------------------------------------------
# Scan History Operations (Strict Per-User Isolation)
# ---------------------------------------------------------------------------

def save_scan_record(user_id: str, record: Dict[str, Any]) -> Dict[str, Any]:
    scan_id = f"scan-{uuid.uuid4().hex[:12]}"
    doc_data = {
        "scanId": scan_id,
        "userId": user_id,
        "scanType": record["scanType"],
        "contentSummary": record["contentSummary"],
        "riskScore": int(record["riskScore"]),
        "riskLevel": record["riskLevel"],
        "findings": record.get("findings", []),
        "explanation": record.get("explanation", ""),
        "analysisMode": record.get("analysisMode", "demo"),
        "isSimulated": bool(record.get("isSimulated", True)),
        "details": record.get("details", {}),
        "createdAt": _utc_now_iso(),
    }

    if is_firebase_live():
        _firestore_db.collection("scanHistory").document(scan_id).set(doc_data)
        return doc_data

    with _lock:
        store = _load_demo_store()
        store["scanHistory"].insert(0, doc_data)
        _save_demo_store(store)
    return doc_data


def list_user_scans(
    user_id: str,
    scan_type: Optional[str] = None,
    search: Optional[str] = None,
    sort_order: str = "desc",
) -> List[Dict[str, Any]]:
    if is_firebase_live():
        query = _firestore_db.collection("scanHistory").where("userId", "==", user_id)
        docs = [d.to_dict() for d in query.stream()]
    else:
        with _lock:
            store = _load_demo_store()
            docs = [s for s in store["scanHistory"] if s.get("userId") == user_id]

    if scan_type and scan_type in {"message", "url", "email"}:
        docs = [d for d in docs if d.get("scanType") == scan_type]

    if search:
        q = search.strip().lower()
        docs = [
            d for d in docs
            if q in d.get("contentSummary", "").lower()
            or q in d.get("riskLevel", "").lower()
            or q in d.get("explanation", "").lower()
        ]

    docs.sort(key=lambda x: x.get("createdAt", ""), reverse=(sort_order != "asc"))
    return docs


def get_user_scan_by_id(user_id: str, scan_id: str) -> Optional[Dict[str, Any]]:
    if is_firebase_live():
        doc = _firestore_db.collection("scanHistory").document(scan_id).get()
        if not doc.exists:
            return None
        data = doc.to_dict()
        return data if data.get("userId") == user_id else None

    with _lock:
        store = _load_demo_store()
        for item in store["scanHistory"]:
            if item.get("scanId") == scan_id and item.get("userId") == user_id:
                return item
    return None


def delete_user_scan(user_id: str, scan_id: str) -> bool:
    if is_firebase_live():
        doc_ref = _firestore_db.collection("scanHistory").document(scan_id)
        doc = doc_ref.get()
        if not doc.exists:
            return False
        if doc.to_dict().get("userId") != user_id:
            return False
        doc_ref.delete()
        return True

    with _lock:
        store = _load_demo_store()
        before = len(store["scanHistory"])
        store["scanHistory"] = [
            s for s in store["scanHistory"]
            if not (s.get("scanId") == scan_id and s.get("userId") == user_id)
        ]
        deleted = len(store["scanHistory"]) < before
        if deleted:
            _save_demo_store(store)
        return deleted


# ---------------------------------------------------------------------------
# Community Reports (Anonymized, Duplicate-Spam Guard, Moderation)
# ---------------------------------------------------------------------------

def create_community_report(
    user_id: str,
    report_type: str,
    anonymized_content: str,
    description: str,
) -> Dict[str, Any]:
    norm_key = f"{report_type}:{anonymized_content.strip().lower()}"
    content_hash = hashlib.sha256(norm_key.encode("utf-8")).hexdigest()

    if is_firebase_live():
        existing = (
            _firestore_db.collection("communityReports")
            .where("contentHash", "==", content_hash)
            .limit(1)
            .stream()
        )
        for doc in existing:
            data = doc.to_dict()
            # Duplicate protection: increment aggregate count instead of creating spam row
            new_count = int(data.get("reportCount", 1)) + 1
            doc.reference.update({"reportCount": new_count})
            data["reportCount"] = new_count
            data["duplicateMerged"] = True
            return data

        report_id = f"rep-{uuid.uuid4().hex[:12]}"
        report = {
            "reportId": report_id,
            "userId": user_id,
            "reportType": report_type,
            "anonymizedContent": anonymized_content,
            "contentHash": content_hash,
            "description": description,
            "status": "pending_review",
            "reportCount": 1,
            "isSampleDemo": False,
            "createdAt": _utc_now_iso(),
        }
        _firestore_db.collection("communityReports").document(report_id).set(report)
        return _public_report_view(report)

    with _lock:
        store = _load_demo_store()
        for existing in store["communityReports"]:
            if existing.get("contentHash") == content_hash:
                # Prevent duplicate spam from same user in rapid succession
                if existing.get("lastReporterId") == user_id:
                    return {**_public_report_view(existing), "duplicateBlocked": True}
                existing["reportCount"] = int(existing.get("reportCount", 1)) + 1
                existing["lastReporterId"] = user_id
                _save_demo_store(store)
                return {**_public_report_view(existing), "duplicateMerged": True}

        report_id = f"rep-{uuid.uuid4().hex[:12]}"
        report = {
            "reportId": report_id,
            "userId": user_id,
            "lastReporterId": user_id,
            "reportType": report_type,
            "anonymizedContent": anonymized_content,
            "contentHash": content_hash,
            "description": description,
            "status": "pending_review",
            "reportCount": 1,
            "isSampleDemo": False,
            "createdAt": _utc_now_iso(),
        }
        store["communityReports"].insert(0, report)
        _save_demo_store(store)
        return _public_report_view(report)


def _public_report_view(report: Dict[str, Any]) -> Dict[str, Any]:
    """Never publish reporter userId or PII in public community feed."""
    return {
        "reportId": report["reportId"],
        "reportType": report["reportType"],
        "anonymizedContent": report["anonymizedContent"],
        "description": report.get("description", ""),
        "status": report.get("status", "pending_review"),
        "reportCount": int(report.get("reportCount", 1)),
        "isSampleDemo": bool(report.get("isSampleDemo", False)),
        "createdAt": report["createdAt"],
    }


def list_community_reports(report_type: Optional[str] = None, status: Optional[str] = None) -> Dict[str, Any]:
    if is_firebase_live():
        docs = [d.to_dict() for d in _firestore_db.collection("communityReports").stream()]
    else:
        with _lock:
            store = _load_demo_store()
            docs = list(store["communityReports"])

    # Aggregate stats across all reports before filtering
    category_counts: Dict[str, int] = {}
    status_counts: Dict[str, int] = {}
    total_submissions = 0
    for r in docs:
        rt = r.get("reportType", "other")
        st = r.get("status", "pending_review")
        cnt = int(r.get("reportCount", 1))
        category_counts[rt] = category_counts.get(rt, 0) + cnt
        status_counts[st] = status_counts.get(st, 0) + 1
        total_submissions += cnt

    filtered = docs
    if report_type and report_type != "all":
        filtered = [r for r in filtered if r.get("reportType") == report_type]
    if status and status != "all":
        filtered = [r for r in filtered if r.get("status") == status]

    filtered.sort(key=lambda x: x.get("createdAt", ""), reverse=True)

    return {
        "reports": [_public_report_view(r) for r in filtered],
        "stats": {
            "uniqueReports": len(docs),
            "totalSubmissions": total_submissions,
            "byCategory": category_counts,
            "byStatus": status_counts,
        },
        "disclaimer": "Community reports reflect unverified user submissions until reviewed and never automatically prove a URL or sender is malicious.",
    }


def moderate_community_report(report_id: str, new_status: str) -> Optional[Dict[str, Any]]:
    valid_statuses = {"pending_review", "community_flagged_unverified", "reviewed_warning", "dismissed"}
    if new_status not in valid_statuses:
        return None

    if is_firebase_live():
        doc_ref = _firestore_db.collection("communityReports").document(report_id)
        doc = doc_ref.get()
        if not doc.exists:
            return None
        doc_ref.update({"status": new_status})
        updated = doc_ref.get().to_dict()
        return _public_report_view(updated)

    with _lock:
        store = _load_demo_store()
        for r in store["communityReports"]:
            if r.get("reportId") == report_id:
                r["status"] = new_status
                _save_demo_store(store)
                return _public_report_view(r)
    return None


# ---------------------------------------------------------------------------
# Digital Safety Assessments
# ---------------------------------------------------------------------------

def save_safety_assessment(
    user_id: str,
    score: int,
    category_scores: Dict[str, int],
    recommendations: List[str],
) -> Dict[str, Any]:
    assessment_id = f"assess-{uuid.uuid4().hex[:12]}"
    entry = {
        "assessmentId": assessment_id,
        "userId": user_id,
        "score": int(score),
        "categoryScores": category_scores,
        "recommendations": recommendations,
        "completedAt": _utc_now_iso(),
    }
    if is_firebase_live():
        _firestore_db.collection("safetyAssessments").document(assessment_id).set(entry)
        return entry

    with _lock:
        store = _load_demo_store()
        store["safetyAssessments"].insert(0, entry)
        _save_demo_store(store)
    return entry


def list_user_assessments(user_id: str) -> List[Dict[str, Any]]:
    if is_firebase_live():
        docs = [
            d.to_dict()
            for d in _firestore_db.collection("safetyAssessments")
            .where("userId", "==", user_id)
            .stream()
        ]
    else:
        with _lock:
            store = _load_demo_store()
            docs = [a for a in store["safetyAssessments"] if a.get("userId") == user_id]

    docs.sort(key=lambda x: x.get("completedAt", ""), reverse=True)
    return docs


# ---------------------------------------------------------------------------
# Notifications
# ---------------------------------------------------------------------------

def create_notification(user_id: str, category: str, title: str, message: str) -> Dict[str, Any]:
    notif = {
        "notificationId": f"notif-{uuid.uuid4().hex[:12]}",
        "userId": user_id,
        "category": category,
        "title": title[:120],
        "message": message[:320],
        "read": False,
        "createdAt": _utc_now_iso(),
    }
    if is_firebase_live():
        _firestore_db.collection("notifications").document(notif["notificationId"]).set(notif)
        return notif

    with _lock:
        store = _load_demo_store()
        store["notifications"].insert(0, notif)
        store["notifications"] = store["notifications"][:100]
        _save_demo_store(store)
    return notif


def list_user_notifications(user_id: str) -> List[Dict[str, Any]]:
    if is_firebase_live():
        docs = [
            d.to_dict()
            for d in _firestore_db.collection("notifications")
            .where("userId", "==", user_id)
            .stream()
        ]
    else:
        with _lock:
            store = _load_demo_store()
            docs = [n for n in store["notifications"] if n.get("userId") == user_id]

    docs.sort(key=lambda x: x.get("createdAt", ""), reverse=True)
    return docs


def mark_notification_read(user_id: str, notification_id: Optional[str] = None) -> int:
    if is_firebase_live():
        query = _firestore_db.collection("notifications").where("userId", "==", user_id)
        updated = 0
        for doc in query.stream():
            data = doc.to_dict()
            if notification_id is None or data.get("notificationId") == notification_id:
                if not data.get("read"):
                    doc.reference.update({"read": True})
                    updated += 1
        return updated

    with _lock:
        store = _load_demo_store()
        updated = 0
        for n in store["notifications"]:
            if n.get("userId") == user_id and (
                notification_id is None or n.get("notificationId") == notification_id
            ):
                if not n.get("read"):
                    n["read"] = True
                    updated += 1
        if updated:
            _save_demo_store(store)
        return updated
