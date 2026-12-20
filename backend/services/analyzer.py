import re
from typing import Any, Dict, List, Optional, Tuple

from services.ai_provider import get_ai_provider, score_to_risk_level
from services.url_security import inspect_url_safely

URL_EXTRACT_RE = re.compile(r"https?://[^\s<>\"')]+|www\.[^\s<>\"')]+", re.IGNORECASE)
EMAIL_EXTRACT_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
CRYPTO_WALLET_RE = re.compile(r"\b(?:0x[a-fA-F0-9]{40}|[13][a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[ac-hj-np-z02-9]{11,71})\b")
ATTACHMENT_EXTRACT_RE = re.compile(r"\b[A-Za-z0-9_.-]+\.(?:zip|exe|scr|html|xlsm|docm|apk|bat|ps1|iso)\b", re.IGNORECASE)
ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\ufeff]")
CYRILLIC_MIX_RE = re.compile(r"(?=.*[A-Za-z])(?=.*[\u0400-\u04FF])")
FROM_HEADER_RE = re.compile(r"(?im)^from:\s*([^\n]+)")
REPLY_TO_HEADER_RE = re.compile(r"(?im)^reply-to:\s*([^\n]+)")
FREE_WEBMAIL_DOMAINS = {"gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "proton.me", "icloud.com"}

# Multilingual localized UI/explanation strings for Heuristic Demo Mode
LOCALIZED_COPY: Dict[str, Dict[str, Any]] = {
    "en": {
        "disclaimer": "AI analysis and reputation checks assist decision-making and are not guaranteed to detect every scam.",
        "demo_note": "Simulated Heuristic Demo Mode: Add GEMINI_API_KEY in backend/.env for live Gemini AI verification.",
        "live_note": "Live Gemini AI analysis combined with server-side cybersecurity heuristics.",
        "low_risk_uncertainty": "No strong scam indicators were detected in this text, but absence of known patterns does NOT guarantee the sender is legitimate. Always verify independently.",
        "high_risk_uncertainty": "Multiple high-confidence scam indicators were detected. Treat this communication as suspicious until verified through an official channel.",
        "url_low_uncertainty": "Clean syntax or HTTPS does not verify that a website is safe. Newly registered phishing domains may not yet appear on blocklists.",
        "cats": {
            "urgency": "Artificial Urgency / Pressure",
            "credential": "Sensitive Credential / OTP Request",
            "impersonation": "Authority / Bank Impersonation",
            "payment": "Suspicious Payment / UPI Request",
            "prize": "Fake Prize / Lottery Lure",
            "job": "Fraudulent Job Offer Indicator",
            "link": "Embedded Suspicious Link",
            "attachment": "Risky Email Attachment Mention",
            "coercion": "Digital Arrest / Extortion Coercion",
            "crypto": "Crypto / Wallet Drainer Lure",
            "remote_access": "Remote Access Tool (RAT) Lure",
            "delivery": "Fake Parcel / Customs Fee Scam",
            "bec_giftcard": "Gift Card / Executive Impersonation",
            "obfuscation": "Hidden Unicode / Homoglyph Obfuscation",
            "email_spoof": "Sender Domain / Free Webmail Anomaly",
        },
        "explanations": {
            "urgency": "Creates fear or time pressure so you act quickly without verifying the sender.",
            "credential": "Asks for passwords, OTPs, PINs, or KYC details. Legitimate banks and services never ask for OTPs or passwords.",
            "impersonation": "Claims to represent a bank, government body, or trusted brand to gain immediate trust.",
            "payment": "Requests urgent fee payment, UPI approval, or fund transfer under questionable terms.",
            "prize": "Promises unexpected money, rewards, or lottery winnings—a classic advance-fee scam lure.",
            "job": "Offers unrealistic pay, work-from-home income, or asks for a registration fee—common in job scams.",
            "link": "Directs you to an unverified external link where credentials or malware may be hosted.",
            "attachment": "References an unexpected or potentially dangerous attachment format commonly used to deliver malware.",
            "coercion": "Uses fake police, CBI, customs, or blackmail threats ('digital arrest') to intimidate victims into paying.",
            "crypto": "Asks for wallet seed phrases or promises guaranteed crypto returns—a classic drainer/investment scam.",
            "remote_access": "Asks you to install remote-control apps (AnyDesk, TeamViewer, QuickSupport) that let scammers control your phone/PC.",
            "delivery": "Claims a parcel is stuck at customs or needs a small redelivery payment to harvest card details.",
            "bec_giftcard": "Requests urgent gift card codes or confidential wire transfers—common in Business Email Compromise.",
            "obfuscation": "Contains invisible zero-width characters or mixed-script lookalikes used to bypass spam filters.",
            "email_spoof": "Sender uses a free webmail address or mismatched Reply-To while claiming to represent an official institution.",
        },
        "actions": {
            "urgency": "Pause and verify independently using the organization's official app or phone number.",
            "credential": "Never share OTPs, PINs, passwords, or CVVs with anyone, even if they claim to be support.",
            "impersonation": "Check the sender's official domain or contact the institution directly—do not reply to this message.",
            "payment": "Do not approve unknown UPI collect requests or pay fees for refunds or prizes.",
            "prize": "Ignore unsolicited prize claims; legitimate contests do not ask for processing fees.",
            "job": "Verify the recruiter on the company's official careers page and never pay to get hired.",
            "link": "Do not click the embedded link. Inspect it separately in CYBERGUARD URL Analyzer.",
            "attachment": "Do not download or open unexpected attachments (.zip, .exe, .html, macro docs).",
            "coercion": "Police and government agencies never conduct 'digital arrests' or demand money over video calls.",
            "crypto": "Never enter your 12/24-word seed phrase on any website or share it with support.",
            "remote_access": "Never install AnyDesk, TeamViewer, or unknown APKs for strangers claiming to fix an account or refund.",
            "delivery": "Track packages only on the courier's official website typed manually by you.",
            "bec_giftcard": "Verify any urgent payment or gift card request by calling the colleague or sender on a known number.",
            "obfuscation": "Treat messages using invisible characters or lookalike letters as deliberate evasion attempts.",
            "email_spoof": "Inspect the full email address after '@'—official banks and HR teams do not email from public Gmail/Yahoo accounts.",
        },
        "default_actions": [
            "Verify the sender through an official website, app, or customer care number you find yourself.",
            "Never enter passwords, OTPs, or banking details from links inside messages or emails.",
            "Block and report suspicious senders using CYBERGUARD Community Reports.",
        ],
        "beginner_high": "Think of this like a stranger knocking on your door claiming your bank will lock your money unless you hand over your key right now. Real banks never rush you or ask for secret codes (OTPs) over messages.",
        "beginner_medium": "Some parts of this message use persuasion tricks or ask you to take quick action. Double-check who really sent it before clicking anything or replying.",
        "beginner_low": "We didn't spot obvious scam phrases, but scammers constantly invent new wording. Still double-check who sent it before sharing any personal info.",
    },
    "ta": {
        "disclaimer": "AI மற்றும் பாதுகாப்பு சோதனைகள் முடிவு எடுக்க உதவும்; ஆனால் எல்லா மோசடிகளையும் 100% கண்டறியும் என உறுதியளிக்க முடியாது.",
        "demo_note": "மாதிரி (Demo) பகுப்பாய்வு முறை: நேரடி Gemini AI சோதனைக்கு backend/.env-இல் GEMINI_API_KEY சேர்க்கவும்.",
        "live_note": "நேரடி Gemini AI மற்றும் சேவையக பாதுகாப்பு விதிகளின் இணைந்த பகுப்பாய்வு.",
        "low_risk_uncertainty": "தெளிவான மோசடி அறிகுறிகள் காணப்படவில்லை. இருப்பினும் இது பாதுகாப்பானது என்பதற்கான முழு உத்தரவாதம் அல்ல; அனுப்புநரை தனியாக உறுதிப்படுத்தவும்.",
        "high_risk_uncertainty": "பல தீவிர மோசடி அறிகுறிகள் கண்டறியப்பட்டுள்ளன. அதிகாரப்பூர்வ சேனல் மூலம் உறுதிப்படுத்தும் வரை இதை நம்ப வேண்டாம்.",
        "url_low_uncertainty": "HTTPS அல்லது சாதாரண இணைய முகவரி மட்டுமே ஒரு தளம் பாதுகாப்பானது என்பதற்கு ஆதாரமல்ல.",
        "cats": {
            "urgency": "அவசர அழுத்தம் / பயமுறுத்தல்",
            "credential": "OTP / கடவுச்சொல் / தனிப்பட்ட தகவல் கோரிக்கை",
            "impersonation": "வங்கி / அதிகாரபூர்வ ஆள்மாறாட்டம்",
            "payment": "சந்தேகத்திற்குரிய பணம் / UPI கோரிக்கை",
            "prize": "போலி பரிசு / லாட்டரி ஆசை",
            "job": "போலி வேலைவாய்ப்பு மோசடி அறிகுறி",
            "link": "சந்தேகத்திற்குரிய இணைய இணைப்பு",
            "attachment": "ஆபத்தான இணைப்புக் கோப்பு எச்சரிக்கை",
            "coercion": "போலி காவல்துறை / டிஜிட்டல் கைது மிரட்டல்",
            "crypto": "கிரிப்டோ / வாலட் திருட்டு மோசடி",
            "remote_access": "தொலைநிலைக் கட்டுப்பாட்டு செயலி (RAT) ஆபத்து",
            "delivery": "போலி பார்சல் / சுங்கக் கட்டண மோசடி",
            "bec_giftcard": "கிஃப்ட் கார்டு / அவசர பணப் பரிமாற்ற மோசடி",
            "obfuscation": "மறைக்கப்பட்ட எழுத்து / ஏமாற்று குறியீடு",
            "email_spoof": "சந்தேகத்திற்குரிய மின்னஞ்சல் முகவரி முரண்பாடு",
        },
        "explanations": {
            "urgency": "நீங்கள் யோசிக்காமல் உடனே செயல்பட வேண்டும் என்பதற்காக அவசரமும் பயமும் உருவாக்கப்படுகிறது.",
            "credential": "OTP, PIN, கடவுச்சொல் அல்லது KYC விவரங்களைக் கேட்கிறது. உண்மையான வங்கிகள் ஒருபோதும் OTP கேட்பதில்லை.",
            "impersonation": "உங்கள் நம்பிக்கையைப் பெற வங்கி, அரசு அல்லது பிரபல நிறுவனத்தின் பெயரைப் பயன்படுத்துகிறது.",
            "payment": "தெரியாத நபருக்கு பணம் அனுப்பவோ அல்லது UPI கோரிக்கையை ஏற்கவோ கட்டாயப்படுத்துகிறது.",
            "prize": "எதிர்பாராத பரிசு அல்லது பணம் கிடைத்ததாகக் கூறி ஏமாற்றும் பொதுவான மோசடி தந்திரம்.",
            "job": "மிக அதிக சம்பளம் அல்லது பதிவு கட்டணம் கேட்கும் போலி வேலைவாய்ப்பு அறிகுறி.",
            "link": "உங்கள் ரகசியத் தகவல்களைத் திருடக்கூடிய சரிபார்க்கப்படாத இணைப்பைக் கொண்டுள்ளது.",
            "attachment": "தீங்கிழைக்கும் கோப்பு வடிவங்களைத் திறக்கத் தூண்டுகிறது.",
            "coercion": "காவல்துறை, CBI அல்லது சுங்க அதிகாரி என மிரட்டி பணம் பறிக்க முயற்சிக்கிறது.",
            "crypto": "உங்கள் வாலட் seed phrase அல்லது அதிக லாபம் தருவதாகக் கூறி ஏமாற்றுகிறது.",
            "remote_access": "AnyDesk அல்லது TeamViewer போன்ற செயலிகளை நிறுவச் சொல்லி உங்கள் சாதனத்தைக் கட்டுப்படுத்த முயற்சிக்கிறது.",
            "delivery": "பார்சல் சுங்கத்தில் சிக்கியதாகக் கூறி கட்டணம் வசூலிக்க முயற்சிக்கிறது.",
            "bec_giftcard": "உயர் அதிகாரி போல நடித்து கிஃப்ட் கார்டு அல்லது அவசரப் பணம் கேட்கிறது.",
            "obfuscation": "வடிகட்டிகளைத் தவிர்க்க கண்ணுக்குத் தெரியாத குறியீடுகள் பயன்படுத்தப்பட்டுள்ளன.",
            "email_spoof": "பெரிய நிறுவனத்தின் பெயரைக் கூறினாலும் இலவச Gmail/Yahoo முகவரியிலிருந்து அனுப்பப்பட்டுள்ளது.",
        },
        "actions": {
            "urgency": "அவசரப்படாமல், சம்பந்தப்பட்ட நிறுவனத்தின் அதிகாரப்பூர்வ செயலி அல்லது தொலைபேசி மூலம் உறுதிப்படுத்தவும்.",
            "credential": "OTP, PIN, கடவுச்சொல் அல்லது CVV எண்களை யாரிடமும் பகிர வேண்டாம்.",
            "impersonation": "அனுப்புநரின் அதிகாரப்பூர்வ இணையதள முகவரியை நீங்களே தேடி சரிபார்க்கவும்.",
            "payment": "அறியாத UPI பணக் கோரிக்கைகளை ஏற்க வேண்டாம்; பரிசுக்காக முன்பணம் செலுத்த வேண்டாம்.",
            "prize": "தேவையற்ற பரிசு செய்திகளைப் புறக்கணிக்கவும்.",
            "job": "நிறுவனத்தின் அதிகாரப்பூர்வ இணையதளத்தில் வேலைவாய்ப்பைச் சரிபார்க்கவும்; வேலைக்குப் பணம் கட்ட வேண்டாம்.",
            "link": "இந்த இணைப்பைக் கிளிக் செய்ய வேண்டாம். CYBERGUARD URL Analyzer மூலம் தனியாகச் சோதிக்கவும்.",
            "attachment": "சந்தேகத்திற்குரிய .zip, .exe அல்லது அறியாத கோப்புகளைத் திறக்க வேண்டாம்.",
            "coercion": "காவல்துறை வீடியோ அழைப்பில் கைது செய்யாது; உடனே அழைப்பைத் துண்டிக்கவும்.",
            "crypto": "வாலட் seed phrase-ஐ எங்கும் உள்ளிட வேண்டாம்.",
            "remote_access": "அறியாதவர்களுக்கு AnyDesk அல்லது TeamViewer அணுகலை வழங்காதீர்கள்.",
            "delivery": "கூரியர் நிறுவனத்தின் அதிகாரப்பூர்வ இணையதளத்தில் மட்டுமே பார்சலைச் சரிபார்க்கவும்.",
            "bec_giftcard": "கிஃப்ட் கார்டு அல்லது பணம் கேட்கும் நபரை நேரடியாக அழைத்து உறுதிப்படுத்தவும்.",
            "obfuscation": "மறைமுகக் குறியீடுகள் உள்ள செய்திகளை உடனடியாகத் தவிர்க்கவும்.",
            "email_spoof": "அனுப்புநரின் மின்னஞ்சல் '@' பகுதியை கவனமாகச் சரிபார்க்கவும்.",
        },
        "default_actions": [
            "செய்தியில் உள்ள இணைப்பைக் கிளிக் செய்யாமல், அதிகாரப்பூர்வ செயலி மூலம் சரிபார்க்கவும்.",
            "OTP, கடவுச்சொல் அல்லது வங்கி விவரங்களை ஒருபோதும் பகிர வேண்டாம்.",
            "சந்தேகத்திற்குரிய செய்திகளை CYBERGUARD சமூக அறிக்கையில் புகாரளிக்கவும்.",
        ],
        "beginner_high": "தெரியாத ஒருவர் உங்கள் வீட்டு வாசலில் நின்று 'உடனே உங்கள் வங்கிச் சாவியைக் கொடுங்கள், இல்லையென்றால் கணக்கு முடங்கும்' என்று மிரட்டுவது போன்றது இது. உண்மையான வங்கிகள் ஒருபோதும் OTP அல்லது ரகசியக் குறியீடுகளைக் கேட்காது.",
        "beginner_medium": "இந்தச் செய்தியில் அவசரமாகச் செயல்படத் தூண்டும் வார்த்தைகள் உள்ளன. எதையும் கிளிக் செய்வதற்கு முன் அனுப்புநர் உண்மையானவரா எனச் சரிபார்க்கவும்.",
        "beginner_low": "இதில் வெளிப்படையான மோசடி வார்த்தைகள் இல்லை என்றாலும், மோசடியாளர்கள் புதிய வழிகளைப் பயன்படுத்துகிறார்கள். தனிப்பட்ட தகவலைப் பகிரும் முன் உறுதிப்படுத்தவும்.",
    },
    "hi": {
        "disclaimer": "AI और सुरक्षा जांच केवल सहायता के लिए हैं; यह हर घोटाले का 100% पता लगाने की गारंटी नहीं देती।",
        "demo_note": "सिम्युलेटेड डेमो मोड: लाइव Gemini AI विश्लेषण के लिए backend/.env में GEMINI_API_KEY जोड़ें।",
        "live_note": "लाइव Gemini AI और सर्वर-साइड साइबर सुरक्षा नियमों का संयुक्त विश्लेषण।",
        "low_risk_uncertainty": "कोई स्पष्ट घोटाला संकेत नहीं मिला, लेकिन केवल संकेत न मिलने से यह संदेश पूरी तरह सुरक्षित साबित नहीं होता। कृपया स्वतंत्र रूप से सत्यापन करें।",
        "high_risk_uncertainty": "कई गंभीर घोटाला संकेत पाए गए हैं। आधिकारिक चैनल से पुष्टि किए बिना इस पर भरोसा न करें।",
        "url_low_uncertainty": "केवल HTTPS या साफ दिखने वाला URL वेबसाइट के सुरक्षित होने का प्रमाण नहीं है।",
        "cats": {
            "urgency": "अनावश्यक जल्दबाज़ी / दबाव",
            "credential": "OTP / पासवर्ड / गोपनीय जानकारी की मांग",
            "impersonation": "बैंक या आधिकारिक संस्था का झूठा रूप",
            "payment": "संदिग्ध भुगतान / UPI अनुरोध",
            "prize": "नकली इनाम / लॉटरी का लालच",
            "job": "फर्जी नौकरी का झांसा",
            "link": "संदिग्ध बाहरी लिंक",
            "attachment": "खतरनाक ईमेल अटैचमेंट संकेत",
            "coercion": "डिजिटल अरेस्ट / पुलिस धमकी घोटाला",
            "crypto": "क्रिप्टो / वॉलेट ड्रेनर जालसाजी",
            "remote_access": "रिमोट एक्सेस (AnyDesk/RAT) खतरा",
            "delivery": "नकली पार्सल / कस्टम्स शुल्क घोटाला",
            "bec_giftcard": "गिफ्ट कार्ड / सीईओ फर्जी अनुरोध",
            "obfuscation": "छिपे यूनिकोड / छद्म अक्षर चाल",
            "email_spoof": "संदिग्ध ईमेल डोमेन / फ्री वेबमेल",
        },
        "explanations": {
            "urgency": "डर या समय की कमी दिखाकर आपको बिना सोचे-समझे तुरंत कार्रवाई करने के लिए मजबूर किया जा रहा है।",
            "credential": "यह संदेश OTP, PIN, पासवर्ड या KYC विवरण मांग रहा है। असली बैंक कभी भी OTP नहीं मांगते।",
            "impersonation": "भरोसा जीतने के लिए किसी बैंक, सरकारी विभाग या बड़े ब्रांड के नाम का इस्तेमाल किया गया है।",
            "payment": "अज्ञात खाते में पैसे भेजने या संदिग्ध UPI अनुरोध स्वीकार करने को कहा जा रहा है।",
            "prize": "अचानक इनाम या लॉटरी जीतने का दावा—यह एक आम ठगी का तरीका है।",
            "job": "बिना अनुभव के बहुत ज़्यादा वेतन या रजिस्ट्रेशन फीस की मांग—नकली नौकरी घोटाले का संकेत।",
            "link": "इसमें एक असत्यापित लिंक है जो नकली लॉगिन पेज या मैलवेयर पर ले जा सकता है।",
            "attachment": "संदिग्ध फाइल अटैचमेंट का उल्लेख है जिससे डिवाइस में वायरस आ सकता है।",
            "coercion": "पुलिस, CBI या कस्टम्स का डर दिखाकर 'डिजिटल अरेस्ट' के नाम पर पैसे ऐंठने की कोशिश।",
            "crypto": "वॉलेट seed phrase मांगना या गारंटीड क्रिप्टो मुनाफे का झांसा देना।",
            "remote_access": "AnyDesk या TeamViewer इंस्टॉल करने को कहना ताकि ठग आपका फोन/लैपटॉप नियंत्रित कर सकें।",
            "delivery": "पार्सल अटकने का बहाना बनाकर कस्टम्स या डिलीवरी फीस वसूलने की चाल।",
            "bec_giftcard": "तुरंत गिफ्ट कार्ड कोड या गोपनीय ट्रांसफर मांगने वाला BEC घोटाला।",
            "obfuscation": "स्पैम फिल्टर से बचने के लिए अदृश्य यूनिकोड अक्षरों का उपयोग किया गया है।",
            "email_spoof": "आधिकारिक संस्था का दावा करके भी मुफ्त Gmail/Yahoo खाते से ईमेल भेजा गया है।",
        },
        "actions": {
            "urgency": "रुकें और कंपनी के आधिकारिक ऐप या कस्टमर केयर नंबर से खुद पुष्टि करें।",
            "credential": "किसी के साथ भी OTP, PIN, पासवर्ड या CVV साझा न करें।",
            "impersonation": "संदेश का जवाब न दें; आधिकारिक वेबसाइट को ब्राउज़र में खुद टाइप करके जांचें।",
            "payment": "किसी अनजान UPI कलेक्ट अनुरोध को स्वीकार न करें और इनाम के लिए फीस न दें।",
            "prize": "अनचाहे इनाम या लॉटरी संदेशों को अनदेखा करें।",
            "job": "कंपनी के आधिकारिक करियर पेज पर जांच करें और नौकरी के लिए कभी पैसे न दें।",
            "link": "लिंक पर क्लिक न करें। पहले CYBERGUARD URL Analyzer में इसकी जांच करें।",
            "attachment": "अनजान .zip, .exe या संदिग्ध दस्तावेज़ डाउनलोड न करें।",
            "coercion": "पुलिस कभी वीडियो कॉल पर 'डिजिटल अरेस्ट' नहीं करती—कॉल तुरंत काटें और 1930 पर रिपोर्ट करें।",
            "crypto": "अपना 12/24-शब्दों का seed phrase कभी किसी वेबसाइट पर न डालें।",
            "remote_access": "किसी अनजान कॉलर के कहने पर AnyDesk, TeamViewer या APK ऐप इंस्टॉल न करें।",
            "delivery": "केवल कूरियर कंपनी की आधिकारिक वेबसाइट पर ट्रैकिंग नंबर जांचें।",
            "bec_giftcard": "गिफ्ट कार्ड या पेमेंट अनुरोध की पुष्टि करने के लिए व्यक्ति को ज्ञात नंबर पर कॉल करें।",
            "obfuscation": "अदृश्य या मिश्रित अक्षरों वाले संदेशों को तुरंत संदिग्ध मानें।",
            "email_spoof": "ईमेल पते में '@' के बाद का वास्तविक डोमेन ध्यान से जांचें।",
        },
        "default_actions": [
            "संदेश में दिए गए नंबर या लिंक के बजाय आधिकारिक ऐप/वेबसाइट से पुष्टि करें।",
            "OTP, पासवर्ड या बैंक विवरण कभी किसी के साथ साझा न करें।",
            "संदिग्ध संदेशों की रिपोर्ट CYBERGUARD Community Reports में करें।",
        ],
        "beginner_high": "यह वैसा ही है जैसे कोई अनजान व्यक्ति दरवाज़े पर आकर कहे कि अभी अपने बैंक की चाबी दे दो वरना खाता बंद हो जाएगा। असली बैंक कभी संदेश में आपका गुप्त कोड (OTP) नहीं मांगते।",
        "beginner_medium": "इस संदेश में आपको जल्दी निर्णय लेने के लिए उकसाया गया है। कोई भी लिंक खोलने से पहले भेजने वाले की पहचान जांचें।",
        "beginner_low": "स्पष्ट घोटाला शब्द नहीं मिले, लेकिन ठग नए तरीके अपनाते रहते हैं। व्यक्तिगत जानकारी देने से पहले हमेशा जांच करें।",
    },
}

# Multilingual regex rules (English + Tamil + Hindi) for explainable phrase highlighting
MULTILINGUAL_RULES: List[Tuple[str, str, int, re.Pattern]] = [
    (
        "credential",
        "Critical",
        30,
        re.compile(
            r"(?i)(?:verify your account(?:\s+immediately)?|confirm your (?:identity|kyc|password|pin)|"
            r"share (?:your )?otp|enter (?:your )?(?:otp|password|pin|cvv)|update (?:your )?kyc|click here to verify|"
            r"கணக்கை சரிபார்க்க|OTP[- ]?ஐ\s*பகிர(?:வும்)?|கடவுச்சொல்(?:லை)?|KYC\s*புதுப்பிக்க|"
            r"OTP\s*साझा\s*करें|अपना\s*OTP|पासवर्ड\s*दर्ज|KYC\s*अपडेट|खाता\s*सत्यापित)"
        ),
    ),
    (
        "urgency",
        "High",
        24,
        re.compile(
            r"(?i)(?:(?:account\s+)?will be (?:blocked|suspended|closed|deactivated)(?:\s+today)?|"
            r"immediately|within \d+ hours?|urgent(?: action)?|last chance|act now|expires? today|account suspended|"
            r"உடனடியாக|இன்று\s*முடக்கப்படும்|முடக்கப்படும்|நிறுத்தப்படும்|இன்றே|அவசர(?:ம்)?|"
            r"तुरंत|आज\s*बंद\s*हो\s*जाएगा|बंद\s*हो\s*जाएगा|ब्लॉक\s*हो\s*जाएगा|आखिरी\s*मौका|अति\s*आवश्यक|जल्दी\s*करें)"
        ),
    ),
    (
        "impersonation",
        "High",
        22,
        re.compile(
            r"(?i)(?:dear customer|bank (?:security|alert|team|account)|rbi|income tax|fedex|dhl|"
            r"amazon support|paypal security|microsoft support|sbi|hdfc|icici|"
            r"வங்கி\s*கணக்கு|வங்கி\s*அதிகாரி|அரசு\s*உதவி|"
            r"बैंक\s*खाता|RBI|आयकर\s*विभाग|कस्टमर\s*केयर)"
        ),
    ),
    (
        "payment",
        "High",
        25,
        re.compile(
            r"(?i)(?:pay (?:a )?(?:small |rs\.?\s*\d+\s*|\₹?\d+\s*)?(?:processing |registration )?fee|"
            r"processing fee|registration fee|upi (?:pin|request)|send money|claim refund|scan (?:this )?qr|"
            r"கட்டணம்\s*செலுத்த(?:வும்)?|பணம்\s*அனுப்ப(?:வும்)?|UPI|"
            r"फीस\s*जमा|पैसे\s*भेजें|रुपये\s*जमा|UPI\s*पिन|रिफंड\s*पाने)"
        ),
    ),
    (
        "prize",
        "High",
        24,
        re.compile(
            r"(?i)(?:congratulations[,!]?\s*you (?:have )?won|lottery|cash prize|lucky draw|free gift|jackpot|"
            r"வாழ்த்துக்கள்|பரிசு\s*வென்றுள்ளீர்கள்|லாட்டரி|"
            r"बधाई\s*हो|आपने\s*जीता|लॉटरी|नकद\s*इनाम|मुफ्त\s*उपहार)"
        ),
    ),
    (
        "job",
        "Medium",
        22,
        re.compile(
            r"(?i)(?:work from home|earn\s*(?:rs\.?|₹|\$)?\s*\d+(?:\s*daily)?|daily income|part[- ]time job|guaranteed job|no interview|telegram hr|"
            r"வீட்டிலிருந்தே\s*வேலை|தினமும்\s*சம்பாதிக்க|"
            r"घर\s*बैठे\s*कमाएं|पार्ट\s*टाइम\s*जॉब|बिना\s*इंटरव्यू\s*नौकरी)"
        ),
    ),
    (
        "attachment",
        "High",
        22,
        re.compile(
            r"(?i)(?:open (?:the )?attached|download (?:the )?(?:invoice|file|form)|[a-z0-9_-]+\.(?:zip|exe|scr|html|xlsm|docm|apk))"
        ),
    ),
    (
        "coercion",
        "Critical",
        30,
        re.compile(
            r"(?i)(?:digital arrest|cyber\s*crime\s*(?:cell|police)|cbi\s*(?:officer|notice)|narcotics\s*(?:parcel|bureau)|"
            r"arrest warrant|skype\s*(?:interrogation|verification)|stay on video call|"
            r"டிஜிட்டல்\s*கைது|சைபர்\s*கிரைம்\s*போலீஸ்|கைது\s*வாரண்ட்|"
            r"डिजिटल\s*अरेस्ट|गिरफ्तारी\s*वारंट|सीबीआई|पुलिस\s*केस)"
        ),
    ),
    (
        "crypto",
        "High",
        26,
        re.compile(
            r"(?i)(?:seed\s*phrase|recovery\s*phrase|12[- ]word|24[- ]word|connect\s*(?:your\s*)?wallet|"
            r"claim\s*(?:your\s*)?airdrop|double\s*(?:your\s*)?(?:btc|eth|crypto)|guaranteed\s*(?:daily\s*)?(?:roi|profit)|"
            r"கிரிப்டோ\s*லாபம்|வாலட்\s*இணைக்க|"
            r"सीड\s*फ्रेज|वॉलेट\s*कनेक्ट|क्रिप्टो\s*मुनाफा)"
        ),
    ),
    (
        "remote_access",
        "Critical",
        28,
        re.compile(
            r"(?i)(?:install\s*(?:anydesk|teamviewer|quicksupport|rustdesk)|download\s*anydesk|"
            r"share\s*(?:the\s*)?9[- ]digit\s*code|screen\s*shar(?:e|ing)\s*(?:app|code)|"
            r"AnyDesk\s*நிறுவ|திரை\s*பகிர்வு|"
            r"AnyDesk\s*इंस्टॉल|स्क्रीन\s*शेयर)"
        ),
    ),
    (
        "delivery",
        "High",
        22,
        re.compile(
            r"(?i)(?:parcel\s*(?:held|stopped)\s*at\s*customs|undelivered\s*(?:package|parcel)|"
            r"customs\s*clearance\s*fee|reschedule\s*delivery|"
            r"பார்சல்\s*சுங்க|டெலிவரி\s*கட்டணம்|"
            r"पार्सल\s*कस्टम्स|डिलीवरी\s*शुल्क)"
        ),
    ),
    (
        "bec_giftcard",
        "High",
        25,
        re.compile(
            r"(?i)(?:buy\s*(?:google\s*play|apple|amazon|steam)\s*gift\s*cards?|send\s*(?:the\s*)?gift\s*card\s*(?:codes?|pin)|"
            r"confidential\s*(?:wire|transfer)|are you at your desk|urgent\s*favor\s*(?:from\s*)?(?:ceo|director)|"
            r"கிஃப்ட்\s*கார்டு|"
            r"गिफ्ट\s*कार्ड)"
        ),
    ),
]


TACTIC_MAP = {
    "urgency": "Social Engineering",
    "coercion": "Extortion & Coercion",
    "impersonation": "Identity Impersonation",
    "email_spoof": "Sender Spoofing",
    "credential": "Credential Harvesting",
    "payment": "Financial Fraud",
    "prize": "Advance-Fee Lure",
    "job": "Employment Scam",
    "delivery": "Delivery / Customs Lure",
    "bec_giftcard": "Business Email Compromise",
    "crypto": "Crypto / Drainer Threat",
    "remote_access": "Remote Control / RAT",
    "attachment": "Malicious Payload Risk",
    "link": "Phishing URL Vector",
    "obfuscation": "Filter Evasion / Obfuscation",
}


def detect_script_language(text: str) -> str:
    if re.search(r"[\u0B80-\u0BFF]", text):
        return "Tamil"
    if re.search(r"[\u0900-\u097F]", text):
        return "Hindi"
    return "English"


def _extract_iocs(content: str, embedded_urls: List[Dict[str, Any]]) -> Dict[str, Any]:
    emails = list(dict.fromkeys(EMAIL_EXTRACT_RE.findall(content)))[:10]
    wallets = list(dict.fromkeys(CRYPTO_WALLET_RE.findall(content)))[:8]
    attachments = list(dict.fromkeys(ATTACHMENT_EXTRACT_RE.findall(content)))[:8]
    return {
        "urls": embedded_urls[:10],
        "emails": emails,
        "cryptoWallets": wallets,
        "attachments": attachments,
    }


def _build_heuristic_findings(
    content: str, lang: str, scan_type: str = "message"
) -> Tuple[List[Dict[str, Any]], int, List[Dict[str, Any]], List[str]]:
    copy = LOCALIZED_COPY[lang]
    findings: List[Dict[str, Any]] = []
    seen_spans: List[Tuple[int, int]] = []
    total_score = 0

    for rule_key, severity, weight, pattern in MULTILINGUAL_RULES:
        for match in pattern.finditer(content):
            start, end = match.span()
            snippet = match.group(0).strip()
            if len(snippet) < 4:
                continue
            # Skip overlapping duplicate matches
            if any(not (end <= s or start >= e) for s, e in seen_spans):
                continue
            seen_spans.append((start, end))
            total_score += weight
            findings.append({
                "highlightedText": snippet,
                "threatCategory": copy["cats"][rule_key],
                "severity": severity,
                "explanation": copy["explanations"][rule_key],
                "riskContribution": weight,
                "suggestedAction": copy["actions"][rule_key],
                "_ruleKey": rule_key,
            })
            if len(findings) >= 10:
                break

    # Programmatic zero-width / mixed-script obfuscation detection
    if ZERO_WIDTH_RE.search(content) or any(CYRILLIC_MIX_RE.search(w) for w in content.split()):
        total_score += 24
        findings.append({
            "highlightedText": content[:48].strip(),
            "threatCategory": copy["cats"]["obfuscation"],
            "severity": "High",
            "explanation": copy["explanations"]["obfuscation"],
            "riskContribution": 24,
            "suggestedAction": copy["actions"]["obfuscation"],
            "_ruleKey": "obfuscation",
        })

    # Email header & sender spoofing anomalies
    if scan_type == "email":
        from_match = FROM_HEADER_RE.search(content)
        reply_match = REPLY_TO_HEADER_RE.search(content)
        from_emails = EMAIL_EXTRACT_RE.findall(from_match.group(1)) if from_match else []
        reply_emails = EMAIL_EXTRACT_RE.findall(reply_match.group(1)) if reply_match else []

        if from_emails:
            sender_addr = from_emails[0]
            sender_domain = sender_addr.split("@", 1)[-1].lower()
            claims_official = bool(
                re.search(r"(?i)\b(bank|hdfc|sbi|icici|paypal|amazon|hr|careers|support|security|rbi|tax)\b", content)
            )
            if sender_domain in FREE_WEBMAIL_DOMAINS and claims_official:
                total_score += 26
                findings.append({
                    "highlightedText": sender_addr,
                    "threatCategory": copy["cats"]["email_spoof"],
                    "severity": "High",
                    "explanation": copy["explanations"]["email_spoof"],
                    "riskContribution": 26,
                    "suggestedAction": copy["actions"]["email_spoof"],
                    "_ruleKey": "email_spoof",
                })
            elif reply_emails:
                reply_domain = reply_emails[0].split("@", 1)[-1].lower()
                if reply_domain != sender_domain:
                    total_score += 24
                    findings.append({
                        "highlightedText": reply_emails[0],
                        "threatCategory": copy["cats"]["email_spoof"],
                        "severity": "High",
                        "explanation": copy["explanations"]["email_spoof"],
                        "riskContribution": 24,
                        "suggestedAction": copy["actions"]["email_spoof"],
                        "_ruleKey": "email_spoof",
                    })

    # Extract embedded URLs and inspect them safely
    embedded_url_reports: List[Dict[str, Any]] = []
    for url_match in URL_EXTRACT_RE.finditer(content):
        url_str = url_match.group(0)
        url_rep = inspect_url_safely(url_str)
        embedded_url_reports.append({
            "url": url_rep.normalized_url,
            "hostname": url_rep.hostname,
            "riskScore": url_rep.risk_score,
            "isShortener": url_rep.is_shortener,
            "isIpLiteral": url_rep.is_ip_literal,
        })
        if url_rep.risk_score >= 30 or url_rep.is_shortener:
            contrib = min(30, max(14, url_rep.risk_score // 2))
            total_score += contrib
            findings.append({
                "highlightedText": url_str,
                "threatCategory": copy["cats"]["link"],
                "severity": "High" if url_rep.risk_score >= 50 else "Medium",
                "explanation": (
                    url_rep.indicators[0]["detail"]
                    if url_rep.indicators
                    else copy["explanations"]["link"]
                ),
                "riskContribution": contrib,
                "suggestedAction": copy["actions"]["link"],
                "_ruleKey": "link",
            })

    if not findings:
        total_score = 14
    else:
        total_score = max(18, min(98, total_score))

    tactics = list(dict.fromkeys(
        TACTIC_MAP[f["_ruleKey"]]
        for f in findings
        if f.get("_ruleKey") in TACTIC_MAP
    ))

    return findings, total_score, embedded_url_reports, tactics


def _build_demo_explanation_panel(
    findings: List[Dict[str, Any]], score: int, lang: str, scan_type: str
) -> Dict[str, str]:
    copy = LOCALIZED_COPY[lang]
    cats = ", ".join(dict.fromkeys(f["threatCategory"] for f in findings))
    rule_keys = {f.get("_ruleKey") for f in findings}

    if not findings:
        if lang == "ta":
            why = "வெளிப்படையான மோசடி வார்த்தைகள் எதுவும் கண்டறியப்படவில்லை."
            imp = "தெளிவான ஆள்மாறாட்டக் குறிப்புகள் இல்லை; ஆனால் அனுப்புநர் முகவரியை நீங்களே உறுதிப்படுத்தவும்."
            target = "தெளிவான ரகசியத் தகவல் கோரிக்கை இல்லை."
            nxt = "சந்தேகம் இருந்தால் அதிகாரப்பூர்வ இணையதளம் மூலம் சரிபார்க்கவும்."
        elif lang == "hi":
            why = "इस संदेश में कोई स्पष्ट घोटाला शब्द नहीं मिले।"
            imp = "सीधे तौर पर किसी संस्था के नाम का दुरुपयोग नहीं दिखा, फिर भी प्रेषक की जांच करें।"
            target = "किसी संवेदनशील डेटा की सीधी मांग नहीं दिखी।"
            nxt = "संदेह होने पर आधिकारिक वेबसाइट या ऐप से पुष्टि करें।"
        else:
            why = f"No obvious high-risk phishing phrases were detected in this {scan_type}, though social engineering can still appear in subtle wording."
            imp = "No clear brand or authority impersonation markers were detected, but sender authenticity cannot be confirmed from text alone."
            target = "No explicit request for passwords, OTPs, or payments was found."
            nxt = "Verify the sender independently before taking any action or sharing personal details."
        return {
            "whySuspicious": why,
            "impersonationReason": imp,
            "targetInformation": target,
            "nextSteps": nxt,
            "beginnerExplanation": copy["beginner_low"],
        }

    if lang == "ta":
        why = f"இந்தச் செய்தியில் {cats} போன்ற அறிகுறிகள் உள்ளன."
        imp = (
            "நம்பிக்கையை உருவாக்கி உங்களை விரைவாகச் செயல்பட வைக்க வங்கி அல்லது நிறுவனத்தின் பெயர் பயன்படுத்தப்பட்டிருக்கலாம்."
            if "impersonation" in rule_keys or "urgency" in rule_keys
            else "உங்களை நம்பவைக்க அவசர அல்லது கவர்ச்சியான வாக்குறுதிகள் கொடுக்கப்பட்டுள்ளன."
        )
        target = (
            "OTP, கடவுச்சொல், KYC அல்லது வங்கி/பணம் விவரங்களைப் பெற முயற்சிக்கிறது."
            if rule_keys & {"credential", "payment"}
            else "உங்களை இணைப்பைக் கிளிக் செய்ய அல்லது பதிலளிக்கத் தூண்டுகிறது."
        )
        nxt = "இணைப்பைக் கிளிக் செய்யாதீர்கள்; OTP அல்லது பணம் பகிராதீர்கள். அதிகாரப்பூர்வ செயலி மூலம் உறுதிப்படுத்தவும்."
    elif lang == "hi":
        why = f"इस संदेश में {cats} जैसे संदिग्ध संकेत पाए गए हैं।"
        imp = (
            "आपका भरोसा जीतने और तुरंत कदम उठवाने के लिए बैंक या बड़ी संस्था के नाम का सहारा लिया जा सकता है।"
            if "impersonation" in rule_keys or "urgency" in rule_keys
            else "आपको लालच या डर दिखाकर जल्दी प्रतिक्रिया लेने की कोशिश की गई है।"
        )
        target = (
            "यह संदेश आपका OTP, पासवर्ड, KYC या पैसे/UPI जानकारी हासिल करने की कोशिश कर सकता है।"
            if rule_keys & {"credential", "payment"}
            else "यह आपको संदिग्ध लिंक खोलने या संपर्क करने के लिए प्रेरित कर रहा है।"
        )
        nxt = "किसी लिंक पर क्लिक न करें और न ही OTP/पैसे भेजें। सीधे आधिकारिक ऐप या नंबर पर जांच करें।"
    else:
        why = f"This {scan_type} triggered {len(findings)} security indicator(s), including {cats}."
        imp = (
            "Scammers impersonate trusted banks, couriers, or employers so victims comply out of fear or trust."
            if rule_keys & {"impersonation", "urgency", "job"}
            else "The sender uses persuasive lures or obscured links to appear credible."
        )
        target = (
            "Likely targeting login credentials, OTP codes, KYC identity documents, or direct payments."
            if rule_keys & {"credential", "payment", "link"}
            else "Attempting to initiate contact or lure you into a follow-up scam."
        )
        nxt = "Do not click links, download attachments, or reply. Verify directly through an official app or website."

    beginner = copy["beginner_high"] if score >= 55 else copy["beginner_medium"]
    return {
        "whySuspicious": why,
        "impersonationReason": imp,
        "targetInformation": target,
        "nextSteps": nxt,
        "beginnerExplanation": beginner,
    }


def analyze_message_or_email(content: str, scan_type: str, target_language: str) -> Dict[str, Any]:
    copy = LOCALIZED_COPY[target_language]
    findings, heuristic_score, embedded_urls, tactics = _build_heuristic_findings(
        content, target_language, scan_type=scan_type
    )
    extracted_iocs = _extract_iocs(content, embedded_urls)
    detected_lang = detect_script_language(content)

    heuristic_context = {
        "heuristicScore": heuristic_score,
        "detectedScriptLanguage": detected_lang,
        "matchedCategories": [f["threatCategory"] for f in findings],
        "tactics": tactics,
        "embeddedUrls": embedded_urls,
    }

    ai_provider = get_ai_provider()
    ai_result: Optional[Dict[str, Any]] = None
    if ai_provider is not None:
        ai_result = ai_provider.analyze_communication(
            content=content,
            scan_type=scan_type,
            target_language=target_language,
            heuristic_context=heuristic_context,
        )

    if ai_result is not None:
        # Combine AI score with strong deterministic signal floor so obvious scams are never under-scored
        final_score = max(ai_result["riskScore"], int(heuristic_score * 0.85)) if findings else ai_result["riskScore"]
        final_score = max(0, min(100, final_score))
        final_findings = ai_result["findings"] or [
            {k: v for k, v in f.items() if k != "_ruleKey"} for f in findings
        ]
        return {
            "scanType": scan_type,
            "targetLanguage": target_language,
            "detectedLanguage": ai_result.get("detectedLanguage") or detected_lang,
            "riskScore": final_score,
            "riskLevel": score_to_risk_level(final_score),
            "confidence": ai_result["confidence"],
            "uncertaintyNote": ai_result["uncertaintyNote"] or copy["high_risk_uncertainty"],
            "summary": ai_result["summary"],
            "findings": final_findings,
            "warningSigns": ai_result["warningSigns"] or [f["threatCategory"] for f in final_findings],
            "recommendedActions": ai_result["recommendedActions"] or copy["default_actions"],
            "explanationPanel": ai_result["explanationPanel"],
            "embeddedUrls": embedded_urls,
            "extractedIocs": extracted_iocs,
            "tactics": tactics,
            "analysisMode": "live_gemini",
            "isSimulated": False,
            "modeNotice": copy["live_note"],
            "disclaimer": copy["disclaimer"],
        }

    # Heuristic Demo Mode fallback
    clean_findings = [{k: v for k, v in f.items() if k != "_ruleKey"} for f in findings]
    risk_level = score_to_risk_level(heuristic_score)
    actions = list(dict.fromkeys([f["suggestedAction"] for f in clean_findings] + copy["default_actions"]))[:5]
    panel = _build_demo_explanation_panel(findings, heuristic_score, target_language, scan_type)
    confidence = 84 if len(findings) >= 2 else (72 if len(findings) == 1 else 58)

    return {
        "scanType": scan_type,
        "targetLanguage": target_language,
        "detectedLanguage": detected_lang,
        "riskScore": heuristic_score,
        "riskLevel": risk_level,
        "confidence": confidence,
        "uncertaintyNote": copy["high_risk_uncertainty"] if heuristic_score >= 55 else copy["low_risk_uncertainty"],
        "summary": panel["whySuspicious"],
        "findings": clean_findings,
        "warningSigns": [f"{f['threatCategory']}: {f['explanation']}" for f in clean_findings],
        "recommendedActions": actions,
        "explanationPanel": panel,
        "embeddedUrls": embedded_urls,
        "extractedIocs": extracted_iocs,
        "tactics": tactics,
        "analysisMode": "demo",
        "isSimulated": True,
        "modeNotice": copy["demo_note"],
        "disclaimer": copy["disclaimer"],
    }


def analyze_url_submission(raw_url: str, target_language: str) -> Dict[str, Any]:
    copy = LOCALIZED_COPY[target_language]
    report = inspect_url_safely(raw_url)

    if not report.is_valid:
        return {"error": report.ssrf_reason or "Invalid URL provided.", "valid": False}

    url_dict = {
        "normalizedUrl": report.normalized_url,
        "scheme": report.scheme,
        "hostname": report.hostname,
        "port": report.port,
        "path": report.path,
        "usesHttps": report.uses_https,
        "isIpLiteral": report.is_ip_literal,
        "isShortener": report.is_shortener,
        "hasPunycode": report.has_punycode,
        "subdomainDepth": report.subdomain_depth,
        "isSsrfBlocked": report.is_ssrf_blocked,
        "ssrfReason": report.ssrf_reason,
        "risk_score": report.risk_score,
        "indicators": report.indicators,
        "reputation": report.reputation,
    }

    ai_provider = get_ai_provider()
    ai_result: Optional[Dict[str, Any]] = None
    if ai_provider is not None and not report.is_ssrf_blocked:
        ai_result = ai_provider.analyze_url(url_dict, target_language)

    if ai_result is not None:
        final_score = max(report.risk_score, ai_result["riskScore"])
        return {
            "valid": True,
            "scanType": "url",
            "targetLanguage": target_language,
            "submittedUrl": report.normalized_url,
            "domainInfo": {
                "hostname": report.hostname,
                "scheme": report.scheme.upper(),
                "usesHttps": report.uses_https,
                "subdomainDepth": report.subdomain_depth,
                "isIpLiteral": report.is_ip_literal,
                "isShortener": report.is_shortener,
                "hasPunycode": report.has_punycode,
                "isSsrfBlocked": report.is_ssrf_blocked,
            },
            "reputation": report.reputation,
            "indicators": report.indicators,
            "riskScore": final_score,
            "riskLevel": score_to_risk_level(final_score),
            "confidence": ai_result["confidence"],
            "uncertaintyNote": ai_result["uncertaintyNote"] or copy["url_low_uncertainty"],
            "securityExplanation": ai_result["securityExplanation"],
            "recommendedActions": ai_result["recommendedActions"] or copy["default_actions"],
            "explanationPanel": ai_result["explanationPanel"],
            "analysisMode": "live_gemini",
            "isSimulated": False,
            "modeNotice": copy["live_note"],
            "disclaimer": copy["disclaimer"],
        }

    # Demo / Heuristic explanation in selected language
    score = report.risk_score
    risk_level = score_to_risk_level(score)

    if report.is_ssrf_blocked:
        if target_language == "ta":
            sec_exp = f"பாதுகாப்புக் கொள்கை: {report.ssrf_reason} உள் நெட்வொர்க் முகவரிகள் தடுக்கப்பட்டுள்ளன."
        elif target_language == "hi":
            sec_exp = f"सुरक्षा नीति: {report.ssrf_reason} आंतरिक नेटवर्क पते ब्लॉक किए गए हैं।"
        else:
            sec_exp = f"Blocked by SSRF Protection: {report.ssrf_reason}"
    elif report.indicators:
        if target_language == "ta":
            sec_exp = f"இந்த URL-இல் {len(report.indicators)} சந்தேகத்திற்குரிய கட்டமைப்பு அறிகுறிகள் உள்ளன. HTTPS இருப்பதால் மட்டுமே தளம் பாதுகாப்பானது எனக் கருத முடியாது."
        elif target_language == "hi":
            sec_exp = f"इस URL में {len(report.indicators)} संदिग्ध संरचनात्मक संकेत मिले हैं। केवल HTTPS होने से वेबसाइट सुरक्षित साबित नहीं होती।"
        else:
            sec_exp = (
                f"Detected {len(report.indicators)} structural or reputation indicator(s) on '{report.hostname}'. "
                "Remember: HTTPS encryption alone only secures transit and never proves the website owner is legitimate."
            )
    else:
        if target_language == "ta":
            sec_exp = f"'{report.hostname}' முகவரியில் வெளிப்படையான கட்டமைப்பு மோசடி அறிகுறிகள் இல்லை. ஆனால் இது தளம் 100% பாதுகாப்பானது என்பதற்கான உத்தரவாதம் அல்ல."
        elif target_language == "hi":
            sec_exp = f"'{report.hostname}' के URL ढांचे में कोई स्पष्ट संदिग्ध पैटर्न नहीं मिला, लेकिन केवल संरचना से वेबसाइट के सुरक्षित होने की पुष्टि नहीं होती।"
        else:
            sec_exp = (
                f"No obvious structural anomalies were detected in '{report.hostname}'. "
                "However, CYBERGUARD never declares a site verified safe based solely on URL structure or HTTPS."
            )

    panel = {
        "whySuspicious": sec_exp,
        "impersonationReason": (
            report.indicators[0]["detail"]
            if report.indicators
            else "Always check that the domain spelling exactly matches the official organization."
        ),
        "targetInformation": "Phishing URLs typically harvest login passwords, OTPs, or payment card details.",
        "nextSteps": "Do not open unverified links directly; navigate manually using a bookmark or official search.",
        "beginnerExplanation": copy["beginner_high"] if score >= 55 else copy["beginner_low"],
    }

    url_actions = [
        copy["actions"]["link"],
        "Type the official website address directly in your browser instead of trusting received links.",
        "Check for subtle spelling tricks (like paypa1 instead of paypal) before entering any password.",
    ]
    if target_language == "ta":
        url_actions = [
            "அறியாத இணைப்புகளைத் திறக்காதீர்கள்; அதிகாரப்பூர்வ இணையதள முகவரியை நீங்களே தட்டச்சு செய்யுங்கள்.",
            "கடவுச்சொல் உள்ளிடும் முன் டொமைன் பெயரின் எழுத்துப்பிழைகளைச் சரிபார்க்கவும்.",
            "CYBERGUARD URL பகுப்பாய்வி தானாக எந்த இணைப்பையும் திறப்பதில்லை.",
        ]
    elif target_language == "hi":
        url_actions = [
            "संदिग्ध लिंक न खोलें; ब्राउज़र में आधिकारिक वेबसाइट का पता खुद टाइप करें।",
            "पासवर्ड डालने से पहले डोमेन नाम की वर्तनी (spelling) ध्यान से जांचें।",
            "CYBERGUARD सुरक्षा के लिए कभी भी सबमिट किए गए URL को अपने आप नहीं खोलता।",
        ]

    return {
        "valid": True,
        "scanType": "url",
        "targetLanguage": target_language,
        "submittedUrl": report.normalized_url,
        "domainInfo": {
            "hostname": report.hostname,
            "scheme": report.scheme.upper(),
            "usesHttps": report.uses_https,
            "subdomainDepth": report.subdomain_depth,
            "isIpLiteral": report.is_ip_literal,
            "isShortener": report.is_shortener,
            "hasPunycode": report.has_punycode,
            "isSsrfBlocked": report.is_ssrf_blocked,
        },
        "reputation": report.reputation,
        "indicators": report.indicators,
        "riskScore": score,
        "riskLevel": risk_level,
        "confidence": 82 if report.indicators else 60,
        "uncertaintyNote": copy["url_low_uncertainty"],
        "securityExplanation": sec_exp,
        "recommendedActions": url_actions,
        "explanationPanel": panel,
        "analysisMode": "demo" if not report.reputation.get("checked_live") else "hybrid_threat_intel",
        "isSimulated": not report.reputation.get("checked_live"),
        "modeNotice": copy["demo_note"],
        "disclaimer": copy["disclaimer"],
    }
