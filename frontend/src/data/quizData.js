export const QUIZ_QUESTIONS = [
  {
    id: 1,
    category: "Phishing Identification",
    question:
      'You receive an SMS: "Dear Customer, your SBI KYC expires in 2 hours. Update now at http://sbi-kyc-fast.xyz to avoid account freeze." What is the biggest red flag?',
    options: [
      "The message uses a polite greeting",
      "Artificial urgency combined with an unofficial .xyz lookalike domain",
      "It mentions KYC regulations",
      "It was sent during business hours",
    ],
    correctIndex: 1,
    explanation:
      "Scammers create a 2-hour panic deadline and use a lookalike domain (sbi-kyc-fast.xyz) instead of the bank's official domain.",
    tip: "Never click KYC links in SMS/WhatsApp. Open your official banking app directly.",
  },
  {
    id: 2,
    category: "Suspicious URL Awareness",
    question:
      "A login page URL starts with 'https://' and displays a browser padlock icon at 'https://paypa1-secure-login.top'. Does HTTPS mean the website is legitimate?",
    options: [
      "Yes, HTTPS guarantees the website belongs to PayPal",
      "Yes, only verified companies can get SSL certificates",
      "No—HTTPS only encrypts traffic; phishing sites also use HTTPS, and 'paypa1' uses '1' instead of 'l'",
      "Only if the page loads fast",
    ],
    correctIndex: 2,
    explanation:
      "Anyone—including attackers—can obtain a free HTTPS certificate for a deceptive lookalike domain like paypa1-secure-login.top.",
    tip: "Always verify the exact spelling of the domain name, not just the padlock icon.",
  },
  {
    id: 3,
    category: "OTP Safety",
    question:
      "Someone calls claiming they mistakenly sent you ₹5,000 and asks you to read back the 6-digit OTP you just received so they can 'cancel' the transfer. What should you do?",
    options: [
      "Read the OTP so they can reverse the mistake",
      "Ask for their employee ID first, then share it",
      "Refuse and hang up—they may be trying to reset your password or authorize a payment",
      "Forward the SMS to them instead of reading it aloud",
    ],
    correctIndex: 2,
    explanation:
      "Attackers trigger a login, UPI registration, or password reset on your account and trick you into reading the OTP to hijack it.",
    tip: "Never share any OTP with anyone under any circumstance.",
  },
  {
    id: 4,
    category: "Fake Job Offers",
    question:
      "A recruiter on Telegram offers a remote internship paying ₹3,500/day with no interview, asking only for a ₹750 'verification deposit' first. What is this?",
    options: [
      "A standard startup onboarding policy",
      "A high-probability fake job / advance-fee scam",
      "A legitimate freelance trial",
      "A tax deduction requirement",
    ],
    correctIndex: 1,
    explanation:
      "Legitimate employers pay you—they never ask candidates to pay registration, laptop, or verification fees upfront.",
    tip: "Verify job listings on the company's official careers page before sharing documents or money.",
  },
  {
    id: 5,
    category: "Password & MFA Safety",
    question:
      "Which practice gives your primary email account the strongest protection against credential stuffing and phishing?",
    options: [
      "Using your birthdate followed by '@123'",
      "Using the same complex password on 10 websites so you don't forget it",
      "A unique 14-character passphrase plus app-based Multi-Factor Authentication (MFA)",
      "Writing your password in a public cloud note",
    ],
    correctIndex: 2,
    explanation:
      "Unique passphrases prevent one site's data breach from compromising other accounts, and app-based MFA blocks unauthorized logins even if a password leaks.",
    tip: "Protect your primary email first—it controls password resets for almost every other account.",
  },
  {
    id: 6,
    category: "UPI & Payment Scams",
    question:
      "A buyer on a classifieds site sends a QR code and says 'Scan this QR and enter your UPI PIN to receive your ₹8,000 payment.' What happens if you enter your UPI PIN?",
    options: [
      "You receive ₹8,000 into your bank account",
      "Nothing happens because QR codes are read-only",
      "Money is DEBITED from your account—you never need a UPI PIN or QR scan to receive money",
      "The bank holds the money in escrow",
    ],
    correctIndex: 2,
    explanation:
      "Entering a UPI PIN ALWAYS authorizes money leaving your account—never receiving it.",
    tip: "Receiving money on UPI never requires scanning a QR code or entering your PIN.",
  },
];
