export const LANGUAGE_OPTIONS = [
  { code: "en", label: "English", native: "English" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
];

export const SAMPLE_MESSAGES = [
  {
    id: "en-bank",
    label: "English — Bank KYC Phishing",
    language: "en",
    text: "URGENT: Dear customer, your bank account will be blocked today due to pending KYC. Verify your account immediately at http://sbi-kyc-update.xyz/login and share your OTP to avoid suspension.",
  },
  {
    id: "ta-bank",
    label: "Tamil — வங்கி KYC மோசடி (Bank Scam)",
    language: "ta",
    text: "அவசர அறிவிப்பு: உங்கள் வங்கி கணக்கு இன்று முடக்கப்படும். உங்கள் கணக்கை சரிபார்க்க உடனடியாக http://hdfc-kyc-verify.top இணைப்பை திறந்து OTP-ஐ பகிரவும்.",
  },
  {
    id: "hi-bank",
    label: "Hindi — बैंक KYC घोटाला (Bank Scam)",
    language: "hi",
    text: "अति आवश्यक सूचना: आपका बैंक खाता आज बंद हो जाएगा। कृपया तुरंत KYC अपडेट करें और अपना OTP साझा करें: http://rbi-kyc-check.xyz/verify",
  },
  {
    id: "en-job",
    label: "English — Fake Remote Job Lure",
    language: "en",
    text: "Congratulations! You are shortlisted for a work from home part-time job. Earn Rs 4500 daily with no interview. Contact Telegram HR and pay a Rs 499 registration fee to start today.",
  },
  {
    id: "en-arrest",
    label: "English — Digital Arrest / Police Coercion",
    language: "en",
    text: "URGENT CBI NOTICE: A narcotics parcel in your name was seized. You are under digital arrest. Stay on video call for Skype interrogation and install AnyDesk to verify your bank funds immediately.",
  },
  {
    id: "en-crypto",
    label: "English — Crypto Airdrop & Seed Drainer",
    language: "en",
    text: "Claim your airdrop reward now! Connect your wallet and enter your 12-word seed phrase at https://metamask-claim-airdrop.xyz/wallet-connect to double your ETH.",
  },
];

export const SAMPLE_URLS = [
  {
    label: "Lookalike Brand Domain",
    url: "https://paypa1-security-check.top/verify-account",
  },
  {
    label: "Open-Redirect Phishing",
    url: "https://portal-auth.site/login?redirect=https://steal-creds.xyz/bank",
  },
  {
    label: "Malicious APK Payload",
    url: "https://bank-support-update.online/files/KYC_Verify_App.apk",
  },
  {
    label: "URL Shortener",
    url: "https://bit.ly/3xClaimBankReward",
  },
  {
    label: "Raw IP Address Login",
    url: "http://198.51.100.24:8080/banking/login",
  },
  {
    label: "SSRF Test (Blocked Internal IP)",
    url: "http://192.168.1.10/admin",
  },
  {
    label: "Standard HTTPS Example",
    url: "https://example.org",
  },
];

export const SAMPLE_EMAILS = [
  {
    label: "Fake Bank Suspension Email",
    text: `From: security-alert@hdfc-verify-support.xyz
Subject: URGENT: Your account access has been restricted

Dear Customer,
We detected unusual login activity. Your bank account will be blocked today within 24 hours unless you verify your identity.
Please click here to verify: https://hdfc-verify-support.xyz/confirm-otp
Enter your password, debit PIN, and the OTP sent to your mobile.`,
  },
  {
    label: "BEC / Gift Card Impersonation",
    text: `From: director.office.urgent@gmail.com
Reply-To: quick.pay@yahoo.com
Subject: Are you at your desk? Urgent favor

Hi, I am in a confidential meeting and need you to buy Google Play gift cards worth Rs 25,000 immediately for a client. Send the gift card codes right away and do not call me.`,
  },
  {
    label: "Fraudulent Internship / Job Offer",
    text: `From: hr.careers.global@gmail.com
Subject: Official Offer Letter - Remote Software Intern (Earn 3500 daily)

Congratulations! You have been selected with no interview required.
To receive your company laptop and onboarding kit, please pay a refundable registration fee of Rs 1,250 via UPI and open the attached Offer_Details.zip file.`,
  },
  {
    label: "Fake Prize Notification",
    text: `From: claims@lucky-winner-awards.icu
Subject: Congratulations you have won $50,000 Cash Prize!

You have been selected in our international lucky draw. To claim your cash prize, send your bank account number and pay a small processing fee before this offer expires today.`,
  },
];
