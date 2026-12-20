import re
from typing import Dict, List

from services.ai_provider import get_ai_provider

OFFENSIVE_REQUEST_RE = re.compile(
    r"(?i)\b(how to hack|write (?:a )?(?:malware|ransomware|keylogger|phishing|exploit)|"
    r"bypass (?:2fa|mfa|otp|firewall|auth)|sql injection payload|steal password|ddos|crack wifi|phishing kit)\b"
)

REFUSAL_COPY = {
    "en": (
        "I can only provide defensive and educational cybersecurity guidance. I cannot assist with creating "
        "attacks, phishing templates, malware, or bypassing security controls.\n\n"
        "If you'd like, I can explain how organizations defend against that threat or how to protect your own accounts."
    ),
    "ta": (
        "நான் தற்காப்பு மற்றும் கல்வி சார்ந்த இணையப் பாதுகாப்பு வழிகாட்டுதலை மட்டுமே வழங்க முடியும். "
        "தாக்குதல், போலி இணைப்பு உருவாக்கம் அல்லது பாதுகாப்புத் தடைகளை மீறுவதற்கு என்னால் உதவ முடியாது.\n\n"
        "உங்கள் கணக்குகளைப் பாதுகாப்பது எப்படி என்பதை நான் விளக்க முடியும்."
    ),
    "hi": (
        "मैं केवल रक्षात्मक और शैक्षिक साइबर सुरक्षा मार्गदर्शन दे सकता हूँ। मैं हैकिंग, फ़िशिंग बनाने, "
        "मैलवेयर लिखने या सुरक्षा प्रणालियों को बायपास करने में मदद नहीं कर सकता।\n\n"
        "यदि आप चाहें, तो मैं यह समझा सकता हूँ कि इस खतरे से खुद को कैसे बचाया जाए।"
    ),
}

DEMO_KNOWLEDGE_BASE = {
    "en": {
        "phishing": (
            "**How to Spot Phishing Messages:**\n"
            "• **Urgency or threats:** Claims like 'account blocked today' try to make you panic.\n"
            "• **Suspicious links:** Hover or inspect the domain in CYBERGUARD URL Analyzer—look for subtle misspellings.\n"
            "• **Secret requests:** Legitimate banks never ask for OTPs, PINs, or passwords via SMS/WhatsApp/email.\n"
            "• **Generic greetings & odd sender addresses:** Check the real domain after `@`."
        ),
        "job": (
            "**How to Verify a Suspicious Job Offer:**\n"
            "• **Never pay to get hired:** Legitimate employers do not charge registration, laptop, or training fees upfront.\n"
            "• **Check the sender domain:** Be wary of offers sent from free webmail (`@gmail.com`) or Telegram/WhatsApp-only HR.\n"
            "• **Cross-check on the company's official website:** Look up the job ID directly on their careers page.\n"
            "• **Watch for unrealistic pay:** High daily income for simple tasks is a classic task-scam lure."
        ),
        "otp": (
            "**Why You Must Never Share Your OTP:**\n"
            "• An OTP (One-Time Password) acts as your digital signature authorizing logins, bank transfers, or password resets.\n"
            "• Even someone claiming to be 'bank fraud support' or a 'delivery agent' can drain your account or hijack WhatsApp/UPI if given an OTP.\n"
            "• Always read the full SMS next to the OTP—it states what action the code approves."
        ),
        "clicked": (
            "**What To Do Immediately If You Clicked a Suspicious Link:**\n"
            "1. **Close the page immediately** and do not enter any passwords, OTPs, or card details.\n"
            "2. **If you entered a password:** Change it immediately on the real site, enable 2FA/MFA, and log out all active sessions.\n"
            "3. **If you shared banking/UPI details:** Contact your bank's official helpline immediately to freeze cards/UPI.\n"
            "4. **If you downloaded a file:** Disconnect from the internet, do not open it, and run an antivirus scan."
        ),
        "secure": (
            "**5 Steps to Secure Your Online Accounts:**\n"
            "1. Use **unique, long passphrases** (12+ characters) for every account via a password manager.\n"
            "2. Enable **Multi-Factor Authentication (MFA/2FA)**—prefer an authenticator app over SMS when available.\n"
            "3. Turn on **transaction & login alerts** for email and banking apps.\n"
            "4. Keep your phone OS, browser, and apps updated.\n"
            "5. Never approve unexpected UPI collect requests or MFA push prompts."
        ),
    },
    "ta": {
        "phishing": (
            "**Phishing (மோசடி) செய்திகளை கண்டறிவது எப்படி:**\n"
            "• **அவசர அழுத்தம்:** 'இன்றே கணக்கு முடக்கப்படும்' என்ற பயமுறுத்தலை நம்பாதீர்கள்.\n"
            "• **சந்தேகத்திற்குரிய இணைப்பு:** இணைப்பைக் கிளிக் செய்யாமல் CYBERGUARD URL Analyzer-இல் சோதிக்கவும்.\n"
            "• **OTP / கடவுச்சொல் கோரிக்கை:** உண்மையான வங்கிகள் ஒருபோதும் OTP அல்லது PIN கேட்பதில்லை."
        ),
        "job": (
            "**போலி வேலைவாய்ப்புகளைச் சரிபார்ப்பது எப்படி:**\n"
            "• **வேலைக்குப் பணம் கட்ட வேண்டாம்:** பதிவு கட்டணம் அல்லது பயிற்சி கட்டணம் கேட்டால் அது மோசடியாக இருக்கலாம்.\n"
            "• **அதிகாரப்பூர்வ இணையதளம்:** நிறுவனத்தின் உண்மையான careers பக்கத்தில் அந்த வேலை உள்ளதா எனப் பார்க்கவும்.\n"
            "• **அதிக சம்பள ஆசை:** எளிமையான வேலைக்கு மிக அதிக தினசரி வருமானம் என்றால் எச்சரிக்கையாக இருங்கள்."
        ),
        "otp": (
            "**OTP-ஐ ஏன் ஒருபோதும் பகிரக்கூடாது:**\n"
            "• OTP என்பது உங்கள் வங்கிப் பரிவர்த்தனை அல்லது கணக்கு உள்நுழைவை உறுதிப்படுத்தும் டிஜிட்டல் கையொப்பம்.\n"
            "• வங்கி அதிகாரி அல்லது டெலிவரி ஊழியர் எனக் கூறினாலும் OTP-ஐப் பகிர்ந்தால் பணம் திருடப்படலாம்."
        ),
        "clicked": (
            "**சந்தேகத்திற்குரிய இணைப்பைக் கிளிக் செய்தால் உடனே செய்ய வேண்டியவை:**\n"
            "1. உடனே அந்த இணையப் பக்கத்தை மூடவும்; எந்த விவரத்தையும் உள்ளிட வேண்டாம்.\n"
            "2. கடவுச்சொல் உள்ளிட்டிருந்தால் உடனே அதிகாரப்பூர்வ தளத்தில் மாற்றவும், 2FA இயக்கவும்.\n"
            "3. வங்கி/UPI விவரம் பகிரப்பட்டிருந்தால் உடனே வங்கியின் அதிகாரப்பூர்வ எண்ணை அழைத்துக் கணக்கைத் தற்காலிகமாக நிறுத்தவும்."
        ),
        "secure": (
            "**கணக்குகளைப் பாதுகாக்க 5 முக்கிய வழிகள்:**\n"
            "1. ஒவ்வொரு கணக்கிற்கும் தனித்தனி வலுவான கடவுச்சொல் பயன்படுத்துங்கள்.\n"
            "2. Multi-Factor Authentication (2FA) கட்டாயம் இயக்குங்கள்.\n"
            "3. வங்கி மற்றும் மின்னஞ்சல் அறிவிப்புகளை (alerts) செயல்படுத்துங்கள்.\n"
            "4. அறியாத UPI பணக் கோரிக்கைகளை ஏற்காதீர்கள்."
        ),
    },
    "hi": {
        "phishing": (
            "**फ़िशिंग (Phishing) संदेशों की पहचान कैसे करें:**\n"
            "• **जल्दबाज़ी या डर:** 'खाता आज बंद हो जाएगा' जैसे दावों से सावधान रहें।\n"
            "• **संदिग्ध लिंक:** क्लिक करने से पहले CYBERGUARD URL Analyzer में जांचें।\n"
            "• **OTP या पासवर्ड की मांग:** असली बैंक या सरकारी संस्था कभी OTP/PIN नहीं मांगती।"
        ),
        "job": (
            "**संदिग्ध नौकरी के ऑफर की जांच कैसे करें:**\n"
            "• **नौकरी के लिए पैसे न दें:** रजिस्ट्रेशन, ट्रेनिंग या किट के नाम पर फीस मांगना धोखाधड़ी का संकेत है।\n"
            "• **आधिकारिक वेबसाइट जांचें:** कंपनी के आधिकारिक करियर पेज पर जाकर नौकरी की पुष्टि करें।\n"
            "• **अवास्तविक कमाई:** बिना अनुभव के रोज़ाना भारी कमाई के वादों से बचें।"
        ),
        "otp": (
            "**OTP कभी साझा क्यों नहीं करना चाहिए:**\n"
            "• OTP आपका डिजिटल हस्ताक्षर है जो लॉगिन, पासवर्ड रीसेट या पैसे ट्रांसफर की अनुमति देता है।\n"
            "• कोई खुद को बैंक या कस्टमर केयर बताए, तब भी OTP बताने से आपका खाता खाली या हैक हो सकता है।"
        ),
        "clicked": (
            "**यदि आपने गलती से संदिग्ध लिंक पर क्लिक कर दिया है तो तुरंत करें:**\n"
            "1. पेज तुरंत बंद करें और कोई पासवर्ड, OTP या कार्ड विवरण न डालें।\n"
            "2. यदि पासवर्ड डाल दिया है, तो तुरंत असली वेबसाइट पर जाकर पासवर्ड बदलें और 2FA चालू करें।\n"
            "3. यदि बैंक/UPI जानकारी साझा हो गई है, तो तुरंत बैंक हेल्पलाइन पर कॉल करके कार्ड/UPI ब्लॉक कराएं।"
        ),
        "secure": (
            "**ऑनलाइन खातों को सुरक्षित रखने के 5 तरीके:**\n"
            "1. हर खाते के लिए अलग और मजबूत पासवर्ड (12+ अक्षर) रखें।\n"
            "2. Multi-Factor Authentication (2FA/MFA) चालू करें।\n"
            "3. बैंकिंग और ईमेल लॉगिन अलर्ट सक्रिय रखें।\n"
            "4. फोन और ब्राउज़र हमेशा अपडेट रखें।"
        ),
    },
}


def generate_chat_response(
    user_message: str,
    history: List[Dict[str, str]],
    target_language: str,
) -> Dict[str, object]:
    if OFFENSIVE_REQUEST_RE.search(user_message):
        return {
            "reply": REFUSAL_COPY.get(target_language, REFUSAL_COPY["en"]),
            "mode": "safety_policy",
            "isSimulated": False,
        }

    ai_provider = get_ai_provider()
    if ai_provider is not None:
        ai_reply = ai_provider.chat(user_message, history, target_language)
        if ai_reply:
            return {
                "reply": ai_reply["reply"],
                "mode": "live_gemini",
                "isSimulated": False,
            }

    # Demo Defensive Knowledge Base Fallback
    lower = user_message.lower()
    kb = DEMO_KNOWLEDGE_BASE.get(target_language, DEMO_KNOWLEDGE_BASE["en"])

    if any(k in lower for k in ["clicked", "click", "opened", "mistake", "கிளிக்", "क्लिक"]):
        reply = kb["clicked"]
    elif any(k in lower for k in ["otp", "pin", "code", "ஓடிபி", "ओटीपी"]):
        reply = kb["otp"]
    elif any(k in lower for k in ["job", "offer", "salary", "recruiter", "வேலை", "नौकरी"]):
        reply = kb["job"]
    elif any(k in lower for k in ["secure", "protect", "password", "2fa", "mfa", "பாதுகாக்க", "सुरक्षित"]):
        reply = kb["secure"]
    elif any(k in lower for k in ["phishing", "scam", "identify", "spot", "மோசடி", "फ़िशिंग"]):
        reply = kb["phishing"]
    else:
        if target_language == "ta":
            reply = (
                "நான் CYBERGUARD தற்காப்பு இணையப் பாதுகாப்பு உதவியாளர் (Demo Mode).\n\n"
                + kb["phishing"]
                + "\n\nசந்தேகத்திற்குரிய செய்தி அல்லது URL-ஐ Message Scanner அல்லது URL Analyzer-இல் பரிசோதிக்கவும்."
            )
        elif target_language == "hi":
            reply = (
                "मैं CYBERGUARD रक्षात्मक साइबर सुरक्षा सहायक हूँ (Demo Mode)।\n\n"
                + kb["phishing"]
                + "\n\nकिसी संदिग्ध संदेश या लिंक की जांच के लिए Message Scanner या URL Analyzer का उपयोग करें।"
            )
        else:
            reply = (
                "I'm your CYBERGUARD Defensive Security Assistant (Demo Mode). Here's quick guidance:\n\n"
                + kb["phishing"]
                + "\n\nTip: Paste any suspicious message, email, or link into the CYBERGUARD scanners for a line-by-line explanation."
            )

    return {
        "reply": reply,
        "mode": "demo",
        "isSimulated": True,
    }
