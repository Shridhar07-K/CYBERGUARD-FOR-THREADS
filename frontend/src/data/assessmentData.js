export const ASSESSMENT_CATEGORIES = [
  {
    key: "phishingAwareness",
    label: "Phishing Awareness",
    question: "When you receive an urgent SMS saying your bank account will be closed today, what is your usual reaction?",
    options: [
      { label: "Click the link quickly to check what happened", score: 20 },
      { label: "Reply to ask if the message is genuine", score: 45 },
      { label: "Ignore the link and check directly inside the official bank app", score: 100 },
    ],
  },
  {
    key: "passwordSafety",
    label: "Password Safety",
    question: "How do you manage passwords across your email, college, shopping, and banking accounts?",
    options: [
      { label: "Reuse the same 1-2 memorable passwords everywhere", score: 20 },
      { label: "Slightly modify a base password for different sites", score: 55 },
      { label: "Use unique 12+ character passphrases via a password manager", score: 100 },
    ],
  },
  {
    key: "otpSecurity",
    label: "OTP & UPI Security",
    question: "If a caller claiming to be a delivery agent or bank officer asks for an OTP or asks you to scan a QR code to 'receive' a refund:",
    options: [
      { label: "Share the OTP if they already know my name and phone number", score: 15 },
      { label: "Ask them why they need it before deciding", score: 50 },
      { label: "Refuse immediately—OTPs and UPI PINs are only for authorizing outgoing actions", score: 100 },
    ],
  },
  {
    key: "linkIdentification",
    label: "Suspicious Link Identification",
    question: "Before logging in after clicking a link (e.g., https://paypa1-support.xyz/login), what do you verify?",
    options: [
      { label: "If the page shows the padlock (HTTPS), I assume it is genuine", score: 30 },
      { label: "I glance at the page logo and design", score: 45 },
      { label: "I inspect the exact registrable domain name and avoid shortened/lookalike URLs", score: 100 },
    ],
  },
  {
    key: "accountPractices",
    label: "Account Security Practices",
    question: "How frequently do you check active login sessions, transaction alerts, and browser/OS updates?",
    options: [
      { label: "Almost never unless something breaks", score: 30 },
      { label: "Occasionally when prompted", score: 65 },
      { label: "Alerts are enabled and I keep devices updated & review sessions regularly", score: 100 },
    ],
  },
  {
    key: "mfaAwareness",
    label: "Multi-Factor Authentication (MFA)",
    question: "Which accounts do you protect with 2FA / Multi-Factor Authentication?",
    options: [
      { label: "None—passwords alone are enough", score: 15 },
      { label: "Only banking apps because they enforce it", score: 60 },
      { label: "Primary email, banking, social media, and developer accounts using an authenticator app", score: 100 },
    ],
  },
];
