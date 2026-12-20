# CYBERGUARD — Intelligent AI-Powered Phishing, Scam & Digital Threat Detection Platform

> **"Your Digital World. Our Intelligent Protection."**

CYBERGUARD is a full-stack cybersecurity web application built with **React (Vite + Tailwind CSS)**, **Python Flask**, **Google Gemini AI**, and **Firebase (Authentication + Firestore)**. It helps students and everyday internet users detect, understand, and respond to phishing messages, fraudulent emails, suspicious URLs, and social engineering scams—with explainable AI highlights and native multilingual support in **English**, **Tamil (தமிழ்)**, and **Hindi (हिन्दी)**.

---

## Key Features

- **AI Phishing Message Detector**: Paste SMS, WhatsApp, or social messages; inspect severity color-coded phrase highlights, 0–100 risk score, confidence/uncertainty notes, and actionable steps.
- **Smart SSRF-Safe URL Analyzer**: Evaluates domain structure, lookalike brand impersonation (`paypa1`), punycode (`xn--`), URL shorteners, raw IP URLs, HTTPS signal caveats, and optional VirusTotal / Google Safe Browsing checks—without ever opening submitted URLs or allowing SSRF to private networks.
- **AI Scam Email Detector**: Detects fake bank alerts, fraudulent job offers, and risky attachment lures without requiring real email credentials.
- **Multilingual Scam Detection (EN / TA / HI)**: Language-aware analysis and explanations directly in English, Tamil, or Hindi.
- **Explainable AI + "Explain Like I'm a Beginner"**: Dedicated 4-question Fraud Explanation Panel plus a beginner-friendly analogy toggle.
- **Community Threat Reporting**: Submit anonymized scam reports (PII/phones/emails auto-redacted, URLs defanged), view aggregated trends, duplicate-spam protection, and moderation controls.
- **Digital Safety Score & Awareness Quiz**: Interactive 6-category awareness assessment (0–100 with radar chart and comparison) plus an educational quiz with instant tips.
- **AI Cybersecurity Assistant**: Defensive-only chatbot that refuses offensive hacking requests and guides users on OTP safety, fake jobs, and post-click recovery.
- **Scan History, Notifications & Settings**: Search, filter, sort, inspect detailed scan reports, delete personal records (strict per-user isolation), and manage notifications/preferences.

---

## Project Structure

```text
Hackorbit - CYBERATTACK/
├── .env.example
├── firestore.rules
├── firestore.indexes.json
├── README.md
├── docs/
│   └── SAMPLE_TEST_CASES.md
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── requirements.txt
│   ├── routes/
│   ├── services/
│   │   ├── ai_provider.py      # Pluggable AI interface + GeminiProvider
│   │   ├── analyzer.py         # Multilingual explainable analyzer + heuristic demo mode
│   │   ├── url_security.py     # SSRF-safe URL inspector + Threat Intel hooks
│   │   ├── firebase_service.py # Firebase Admin + Demo JSON store
│   │   └── chat_service.py     # Defensive AI assistant
│   ├── utils/
│   └── tests/
│       └── test_api.py
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── config/firebase.js
        ├── context/
        ├── services/api.js
        ├── components/
        └── pages/
```

---

## Step-by-Step Installation & Local Setup

### Prerequisites
- **Node.js** 18+ (`npm`)
- **Python** 3.10+ (`pip` and `venv`)

### 1. Configure Environment Variables

Copy `.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`:

```bash
# Backend
cp .env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

> **Demonstration Mode (Zero-Config Start):**  
> If `GEMINI_API_KEY` or Firebase credentials are left blank, CYBERGUARD automatically runs in **clearly labeled Demonstration Mode** using server-side multilingual heuristics, signed session tokens, and local JSON persistence (`backend/data/demo_store.json`).

### 2. Configure Live API Keys (Optional / Production)

1. **Google Gemini API (`backend/.env`)**:
   - Create an API key in Google AI Studio.
   - Set `GEMINI_API_KEY=your-actual-key` and `CYBERGUARD_DEMO_MODE=false`.
2. **Firebase Authentication & Firestore**:
   - Create a Firebase project and enable **Email/Password** Authentication and **Cloud Firestore**.
   - Deploy `firestore.rules` and `firestore.indexes.json`.
   - Download a Firebase Service Account JSON key for the backend and set `FIREBASE_CREDENTIALS_PATH=...` in `backend/.env`.
   - Copy your Firebase Web App config values into `frontend/.env` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, etc.).
3. **Optional URL Threat Intelligence (`backend/.env`)**:
   - Set `GOOGLE_SAFE_BROWSING_API_KEY` and/or `VIRUSTOTAL_API_KEY` for live blocklist lookups.

### 3. Install & Run Backend (Flask)

```bash
cd backend
python -m venv venv

# Windows PowerShell / CMD:
venv\Scripts\activate
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
python app.py
```

The Flask API runs on `http://127.0.0.1:5000`.

### 4. Install & Run Frontend (React + Vite)

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Automated Tests

### Backend Test Suite (`pytest`)
```bash
backend\venv\Scripts\pytest.exe backend\tests\test_api.py -v
```

### Frontend Production Build Check
```bash
cd frontend
npm run build
```

See [docs/SAMPLE_TEST_CASES.md](docs/SAMPLE_TEST_CASES.md) for manual verification test cases across every feature.
