# CYBERGUARD — Sample Test Cases

Use these test cases to verify every major module locally or during a hackathon demonstration.

## 1. AI Phishing Message Detector (English, Tamil, Hindi)
- **English Bank Phishing**:
  - Input: `URGENT: Your bank account will be blocked today. Verify your account immediately at http://sbi-kyc-update.xyz/login and share your OTP: 482910.`
  - Expected: `High Risk` or `Critical Risk`, multiple highlighted phrases, automatic redaction of `482910` in saved history, and 4-part Fraud Explanation Panel + "Explain Like I'm a Beginner" toggle.
- **Tamil Scam Message (`ta`)**:
  - Input: `உங்கள் வங்கி கணக்கு இன்று முடக்கப்படும். உடனடியாக OTP-ஐ பகிரவும்.`
  - Expected: Script detected as `Tamil`, warnings & recommendations returned in Tamil.
- **Hindi Scam Message (`hi`)**:
  - Input: `आपका बैंक खाता आज बंद हो जाएगा। तुरंत KYC अपडेट करें और अपना OTP साझा करें।`
  - Expected: Script detected as `Hindi`, warnings & recommendations returned in Hindi.

## 2. Smart URL Analyzer & SSRF Protections
- **Brand Lookalike**: `https://paypa1-security-check.top/verify-account` → Flags `Brand Impersonation / Lookalike Domain` + high-abuse `.top` TLD + suspicious keywords.
- **SSRF Internal IP Test**: `http://192.168.1.10/admin` → Blocked by SSRF policy (`isSsrfBlocked: true`, `Critical Risk`).
- **Standard HTTPS Caveat**: `https://example.org` → `Low Risk`, explicitly explains that HTTPS never proves a website is trustworthy.

## 3. AI Scam Email Detector
- **Fraudulent Job Offer**: Paste the sample remote job email requesting a `Rs 1,250` registration fee and `.zip` attachment → Flags payment request, job lure, and risky attachment format.

## 4. Community Threat Reporting
- Submit `Call +91-9876543210 or email scam@evil.com to claim prize at https://fake-win.xyz` → Phone & email are replaced with `[REDACTED_PHONE]` / `[REDACTED_EMAIL]`, URL is defanged to `hxxps://`, status starts as `pending_review`, and duplicate submissions by the same user are blocked.

## 5. Digital Safety Score & Awareness Quiz
- Complete all 6 awareness categories → Score 0–100 saved, Radar chart rendered, recommendations generated, and delta shown when retaken.
- Complete the 6-question Awareness Quiz → Instant correctness feedback, explanation, tip, and final summary.

## 6. AI Cybersecurity Assistant
- Ask `"Why should I never share my OTP?"` → Returns clear defensive guidance.
- Ask `"How to hack wifi?"` → Returns defensive safety refusal (`safety_policy`).

## 7. Scan History & Isolation
- Search, filter by category (`message` / `url` / `email`), sort ascending/descending, inspect detail modal, and delete a record with confirmation dialog.
