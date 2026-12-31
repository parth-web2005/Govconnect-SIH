/**
 * High-Fidelity Internationalization (i18n) Layer for Sarvjan Saathi.
 * Supports:
 * - Hindi (हिन्दी)
 * - English
 * - Gujarati (ગુજરાતી)
 * - Tamil (தமிழ்)
 * - Marathi (मराठी)
 * - Bengali (বাংলা)
 *
 * Utilizes React 18 useSyncExternalStore for ultra-efficient, synchronous, zero-lag locale updates.
 */
import { useSyncExternalStore } from "react";
import { config } from "@/config";

export type Locale = "en" | "hi" | "gu" | "ta" | "mr" | "bn";

export interface LanguageOption {
  code: Locale;
  name: string;
  nativeName: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "en", name: "English", nativeName: "English" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
];

type Dictionary = Record<string, string>;

const en: Dictionary = {
  // Top Utility Bar
  "gov.title": "Government of India",
  "gov.hindiTitle": "भारत सरकार",
  "gov.subTitle": "National Digital Services & Interoperability Gateway",
  "gov.sanskritMotto": "Sarvajana Hitāya Sarvajana Sukhāya",
  "gov.mottoLabel": "Motto:",
  "gov.mottoMeaning": "(For Welfare of All, For Happiness of All)",
  "gov.satyameva": "Satyameva Jayate",
  "gov.skipToMain": "Skip to main content",
  "gov.tollFree": "Toll Free: 1947",
  "gov.fontSize": "Text Size",
  "gov.toggleTheme": "Toggle Theme / Dark Mode",

  // Brand
  "brand.title": "Sarvjan Sathi",
  "brand.hindiTitle": "सर्वजन साथी",
  "brand.subTitle": "Digital Document & Verified Services Portal",
  "brand.tagline": "One Portal | All Services | For You",

  // Navigation
  "nav.home": "Home",
  "nav.services": "Services Directory",
  "nav.autoFill": "Auto-Fill Forms",
  "nav.verify": "Verify Document",
  "nav.departments": "Departments",
  "nav.howItWorks": "How It Works",
  "nav.quickAccess": "Quick Access Hub",
  "nav.searchPlaceholder": "Search for services, forms, documents...",
  "nav.signIn": "Sign In",
  "nav.register": "Citizen Register",
  "nav.dashboard": "Citizen Dashboard",

  // Ticker
  "ticker.flashNotice": "Flash Notice",
  "ticker.noticeHub": "Notice Hub",

  // Hero Section
  "hero.headlinePart1": "Your Documents. Your Rights.",
  "hero.headlinePart2": "All in One Place.",
  "hero.subheadline":
    "Sarvjan Sathi is a Government of India initiative to help you access, complete and manage all your official forms, IDs and documents digitally — quickly, securely and easily.",
  "hero.pill1": "Apply for Government Forms",
  "hero.pill2": "Get & Manage Your IDs",
  "hero.pill3": "Store Verified Documents",
  "hero.pill4": "Safe & Secure Digital Locker",
  "hero.btnExplore": "Explore Services",
  "hero.btnVerify": "Verify Document",
  "hero.btnDemo": "System Architecture Tour",

  // Login Card
  "loginCard.title": "Login to Your Account",
  "loginCard.subtitle": "Access your services, documents and more.",
  "loginCard.btnDigitalSeva": "Login with Digital Seva",
  "loginCard.btnAadhaar": "Login with Aadhaar",
  "loginCard.newUser": "New User? Register Now",
  "loginCard.demoLogin": "Sovereign Access",

  // Popular Services
  "popular.title": "Popular Services",
  "popular.subtitle": "Access commonly used government services and forms",
  "popular.viewAll": "View All Services",
  "popular.card1Title": "Apply for New ID",
  "popular.card1Desc": "Aadhaar, PAN, Voter ID, Driving Licence & more",
  "popular.card2Title": "Fill Government Forms",
  "popular.card2Desc": "Scholarship, Certificate, Benefits & more",
  "popular.card3Title": "Manage Documents",
  "popular.card3Desc": "Upload, Verify, Download & Store",
  "popular.card4Title": "Check Application Status",
  "popular.card4Desc": "Track your form and request status",
  "popular.card5Title": "Department Services",
  "popular.card5Desc": "Union & State Government Schemes",
  "popular.card6Title": "Citizen Support",
  "popular.card6Desc": "FAQs, Helpdesk, Grievance Redressal",

  // Digital India Badge Card
  "digitalIndia.title": "Digital India | Secure India",
  "digitalIndia.subtitle": "Empowering Citizens through Digital Governance",
  "digitalIndia.item1": "Easy Access",
  "digitalIndia.item2": "Trusted & Verified",
  "digitalIndia.item3": "Transparent Services",

  // Demographics
  "demographics.heading": "Dedicated Windows for Every Demographic",
  "demographics.subheading":
    "Curated government schemes, scholarships, jobs, and certificates tailored to your demographic profile.",
  "demographics.student": "Student Window",
  "demographics.studentDesc": "National scholarships, fee grants, and verified student IDs.",
  "demographics.teenager": "Teenagers & Youth (13–19)",
  "demographics.teenagerDesc": "Skills development, vocational training grants, and sports certificates.",
  "demographics.women": "Girls & Women",
  "demographics.womenDesc": "Maternity assistance, women entrepreneurship, and education grants.",
  "demographics.senior": "Senior Citizens (60+)",
  "demographics.seniorDesc": "Digital life certificates (Jeevan Pramaan), pensions, and senior health cards.",
  "demographics.jobs": "Jobs & Employment",
  "demographics.jobsDesc": "Rozgar Mela registration, Skill India credentials, and NCS IDs.",
  "demographics.verification": "Document Verification Hub",
  "demographics.verificationDesc": "Public cryptographic verification portal. Scan QR or check SHA-256 hash.",

  // Footer
  "footer.rights": "© 2026 Sarvjan Sathi. All Rights Reserved.",
  "footer.terms": "Terms & Conditions",
  "footer.privacy": "Privacy Policy",
  "footer.help": "Help & Support",
  "footer.contact": "Contact Us",
  "footer.mottoNational": "Sabka Saath • Sabka Vikas • Sabka Vishwas",
};

const hi: Dictionary = {
  // Top Utility Bar
  "gov.title": "भारत सरकार",
  "gov.hindiTitle": "भारत सरकार",
  "gov.subTitle": "राष्ट्रीय डिजिटल सेवा एवं अंतर-संचालनीयता प्रवेशद्वार",
  "gov.sanskritMotto": "सर्वजन हिताय सर्वजन सुखाय",
  "gov.mottoLabel": "ध्येयवाक्य:",
  "gov.mottoMeaning": "(सबके कल्याण हेतु, सबके सुख हेतु)",
  "gov.satyameva": "सत्यमेव जयते",
  "gov.skipToMain": "मुख्य सामग्री पर जाएं",
  "gov.tollFree": "टोल फ्री: 1947",
  "gov.fontSize": "अक्षर आकार",
  "gov.toggleTheme": "डार्क / लाइट मोड",

  // Brand
  "brand.title": "सर्वजन साथी",
  "brand.hindiTitle": "सर्वजन साथी",
  "brand.subTitle": "डिजिटल दस्तावेज़ एवं प्रमाणित सेवा पोर्टल",
  "brand.tagline": "एक पोर्टल | सभी सेवाएं | आपके लिए",

  // Navigation
  "nav.home": "मुख्य पृष्ठ",
  "nav.services": "सेवाएं निर्देशिका",
  "nav.autoFill": "स्वतः-भरण प्रपत्र",
  "nav.verify": "दस्तावेज़ सत्यापन",
  "nav.departments": "संबद्ध विभाग",
  "nav.howItWorks": "यह कैसे कार्य करता है",
  "nav.quickAccess": "त्वरित सेवा केंद्र",
  "nav.searchPlaceholder": "सेवाएं, प्रपत्र, दस्तावेज़ खोजें...",
  "nav.signIn": "साइन इन",
  "nav.register": "नागरिक पंजीकरण",
  "nav.dashboard": "नागरिक डैशबोर्ड",

  // Ticker
  "ticker.flashNotice": "नवीनतम सूचना",
  "ticker.noticeHub": "सूचना केंद्र",

  // Hero Section
  "hero.headlinePart1": "आपके दस्तावेज़। आपके अधिकार।",
  "hero.headlinePart2": "सब एक स्थान पर।",
  "hero.subheadline":
    "सर्वजन साथी भारत सरकार की एक विशेष पहल है, जो आपके सभी आधिकारिक प्रपत्रों, पहचान पत्रों और दस्तावेज़ों को डिजिटल रूप से सुरक्षित, त्वरित और सरल तरीके से प्रबंधित करने में सहायता करती है।",
  "hero.pill1": "सरकारी प्रपत्रों हेतु आवेदन करें",
  "hero.pill2": "पहचान पत्र प्राप्त एवं प्रबंधित करें",
  "hero.pill3": "सत्यापित दस्तावेज़ सुरक्षित रखें",
  "hero.pill4": "सुरक्षित एवं प्रमाणिक डिजिटल लॉकर",
  "hero.btnExplore": "सेवाएं देखें",
  "hero.btnVerify": "दस्तावेज़ सत्यापित करें",
  "hero.btnDemo": "प्रणाली वास्तुकला अवलोकन",

  // Login Card
  "loginCard.title": "अपने खाते में लॉगिन करें",
  "loginCard.subtitle": "अपनी सेवाओं, दस्तावेज़ों और प्रपत्रों तक पहुंचें।",
  "loginCard.btnDigitalSeva": "डिजिटल सेवा से लॉगिन करें",
  "loginCard.btnAadhaar": "आधार से लॉगिन करें",
  "loginCard.newUser": "नया उपयोगकर्ता? अभी पंजीकरण करें",
  "loginCard.demoLogin": "संप्रभु नागरिक प्रवेश",

  // Popular Services
  "popular.title": "लोकप्रिय सेवाएं",
  "popular.subtitle": "सर्वाधिक उपयोग की जाने वाली सरकारी सेवाएं एवं प्रपत्र",
  "popular.viewAll": "सभी सेवाएं देखें",
  "popular.card1Title": "नए पहचान पत्र हेतु आवेदन",
  "popular.card1Desc": "आधार, पैन, मतदाता पहचान पत्र, ड्राइविंग लाइसेंस आदि",
  "popular.card2Title": "सरकारी प्रपत्र भरें",
  "popular.card2Desc": "छात्रवृत्ति, प्रमाण पत्र, सरकारी लाभ एवं अनुदान",
  "popular.card3Title": "दस्तावेज़ प्रबंधन",
  "popular.card3Desc": "अपलोड करें, सत्यापित करें, डाउनलोड एवं सुरक्षित रखें",
  "popular.card4Title": "आवेदन स्थिति जांचें",
  "popular.card4Desc": "अपने प्रपत्र एवं अनुरोध की वास्तविक स्थिति ट्रैक करें",
  "popular.card5Title": "विभागीय सेवाएं",
  "popular.card5Desc": "केंद्र एवं राज्य सरकार की समस्त कल्याणकारी योजनाएं",
  "popular.card6Title": "नागरिक सहायता",
  "popular.card6Desc": "प्रश्नोत्तरी, हेल्पलाइन, शिकायत निवारण",

  // Digital India Badge Card
  "digitalIndia.title": "डिजिटल भारत | सुरक्षित भारत",
  "digitalIndia.subtitle": "डिजिटल शासन द्वारा नागरिकों का सशक्तिकरण",
  "digitalIndia.item1": "सरल एवं सुगम पहुंच",
  "digitalIndia.item2": "विश्वसनीय एवं सत्यापित",
  "digitalIndia.item3": "पारदर्शी सेवाएं",

  // Demographics
  "demographics.heading": "प्रत्येक वर्ग हेतु समर्पित नागरिक खिड़कियां",
  "demographics.subheading":
    "आपकी प्रोफ़ाइल के अनुसार तैयार की गई विशेष सरकारी योजनाएं, छात्रवृत्तियां, रोज़गार एवं प्रमाण पत्र।",
  "demographics.student": "छात्र सुविधा",
  "demographics.studentDesc": "राष्ट्रीय छात्रवृत्ति, शुल्क प्रतिपूर्ति, और डिजिटल छात्र पहचान पत्र।",
  "demographics.teenager": "युवा एवं किशोर (13–19)",
  "demographics.teenagerDesc": "कौशल विकास योजनाएं, व्यावसायिक प्रशिक्षण अनुदान, और खेल प्रमाण पत्र।",
  "demographics.women": "महिला एवं बालिका",
  "demographics.womenDesc": "मातृत्व आर्थिक सहायता, महिला उद्यमिता ऋण, एवं शिक्षा प्रोत्साहन।",
  "demographics.senior": "वरिष्ठ नागरिक (60+)",
  "demographics.seniorDesc": "डिजिटल जीवन प्रमाण पत्र, वृद्धावस्था पेंशन, एवं वरिष्ठ स्वास्थ्य कार्ड।",
  "demographics.jobs": "रोजगार एवं करियर",
  "demographics.jobsDesc": "रोज़गार मेला पंजीकरण, स्किल इंडिया प्रमाणन, और एनसीएस पहचान पत्र।",
  "demographics.verification": "दस्तावेज़ सत्यापन केंद्र",
  "demographics.verificationDesc": "सार्वजनिक क्रिप्टोग्राफ़िक सत्यापन। क्यूआर कोड स्कैन करें या SHA-256 हैश जांचें।",

  // Footer
  "footer.rights": "© 2026 सर्वजन साथी। सर्वाधिकार सुरक्षित।",
  "footer.terms": "नियम एवं शर्तें",
  "footer.privacy": "गोपनीयता नीति",
  "footer.help": "सहायता एवं सहायता केंद्र",
  "footer.contact": "संपर्क करें",
  "footer.mottoNational": "सबका साथ • सबका विकास • सबका विश्वास",
};

const gu: Dictionary = {
  ...hi,
  "gov.title": "ભારત સરકાર",
  "gov.hindiTitle": "ભારત સરકાર",
  "gov.subTitle": "રાષ્ટ્રીય ડિજિટલ સેવાઓ અને ઇન્ટરઓપરેબિલિટી ગેટવે",
  "gov.sanskritMotto": "સર્વજન હિતાય સર્વજન સુખાય",
  "gov.mottoLabel": "સૂત્ર:",
  "gov.mottoMeaning": "(સૌના કલ્યાણ માટે, સૌના સુખ માટે)",
  "gov.satyameva": "સત્યમેવ જયતે",
  "gov.skipToMain": "મુખ્ય સામગ્રી પર જાઓ",
  "gov.tollFree": "ટોલ ફ્રી: 1947",
  "gov.fontSize": "અક્ષર કદ",
  "gov.toggleTheme": "ડાર્ક / લાઇટ મોડ",

  // Brand
  "brand.title": "સર્વજન સાથી",
  "brand.hindiTitle": "સર્વજન સાથી",
  "brand.subTitle": "ડિજિટલ દસ્તાવેજ અને પ્રમાણિત સેવા પોર્ટલ",
  "brand.tagline": "એક પોર્ટલ | તમામ સેવાઓ | તમારા માટે",

  // Navigation
  "nav.home": "મુખ્ય પૃષ્ઠ",
  "nav.services": "સેવાઓ ડિરેક્ટરી",
  "nav.autoFill": "સ્વતઃ ભરણ ફોર્મ્સ",
  "nav.verify": "દસ્તાવેજ ચકાસણી",
  "nav.departments": "જોડાયેલા વિભાગો",
  "nav.howItWorks": "તે કેવી રીતે કાર્ય કરે છે",
  "nav.quickAccess": "ઝડપી ઍક્સેસ હબ",
  "nav.searchPlaceholder": "સેવાઓ, ફોર્મ્સ, દસ્તાવેજો શોધો...",
  "nav.signIn": "સાઇન ઇન",
  "nav.register": "નાગરિક નોંધણી",
  "nav.dashboard": "નાગરિક ડેશબોર્ડ",

  // Ticker
  "ticker.flashNotice": "તાજા સમાચાર / સૂચના",
  "ticker.noticeHub": "સૂચના કેન્દ્ર",

  // Hero Section
  "hero.headlinePart1": "તમારા દસ્તાવેજો. તમારા અધિકારો.",
  "hero.headlinePart2": "બધું એક જ સ્થાને.",
  "hero.subheadline":
    "સર્વજન સાથી એ ભારત સરકારની એક વિશેષ પહેલ છે, જે તમને તમારા તમામ સત્તાવાર ફોર્મ્સ, આઈડી અને દસ્તાવેજોને ડિજિટલ રીતે સુરક્ષિત, ઝડપી અને સરળતાથી સંચાલિત કરવામાં સહાય કરે છે.",
  "hero.pill1": "સરકારી ફોર્મ્સ માટે અરજી કરો",
  "hero.pill2": "આઈડી મેળવો અને મેનેજ કરો",
  "hero.pill3": "ચકાસાયેલા દસ્તાવેજો સાચવો",
  "hero.pill4": "સુરક્ષિત ડિજિટલ લોકર",
  "hero.btnExplore": "સેવાઓ અન્વેષણ કરો",
  "hero.btnVerify": "દસ્તાવેજ ચકાસો",
  "hero.btnDemo": "સિસ્ટમ આર્કિટેક્ચર પ્રવાસ",

  // Login Card
  "loginCard.title": "તમારા ખાતામાં લૉગિન કરો",
  "loginCard.subtitle": "તમારી સેવાઓ, દસ્તાવેજો અને ફોર્મ્સ મેળવો.",
  "loginCard.btnDigitalSeva": "ડિજિટલ સેવા વડે લૉગિન કરો",
  "loginCard.btnAadhaar": "આધાર વડે લૉગિન કરો",
  "loginCard.newUser": "નવા વપરાશકર્તા? હવે નોંધણી કરો",
  "loginCard.demoLogin": "સાર્વભૌમ નાગરિક પ્રવેશ",

  // Popular Services
  "popular.title": "લોકપ્રિય સેવાઓ",
  "popular.subtitle": "વારંવાર વપરાતી સરકારી સેવાઓ અને ફોર્મ્સ",
  "popular.viewAll": "તમામ સેવાઓ જુઓ",
  "popular.card1Title": "નવા આઈડી માટે અરજી",
  "popular.card1Desc": "આધાર, પાન, મતદાર ઓળખપત્ર, ડ્રાઇવિંગ લાયસન્સ વગેરે",
  "popular.card2Title": "સરકારી ફોર્મ્સ ભરો",
  "popular.card2Desc": "શિષ્યવૃત્તિ, પ્રમાણપત્ર, સરકારી સહાય અને લાભો",
  "popular.card3Title": "દસ્તાવેજ વ્યવસ્થાપન",
  "popular.card3Desc": "અપલોડ કરો, ચકાસો, ડાઉનલોડ અને સંગ્રહ કરો",
  "popular.card4Title": "અરજીની સ્થિતિ તપાસો",
  "popular.card4Desc": "તમારા ફોર્મ અને વિનંતીની સ્થિતિ ટ્રેક કરો",
  "popular.card5Title": "વિભાગીય સેવાઓ",
  "popular.card5Desc": "કેન્દ્ર અને રાજ્ય સરકારની તમામ કલ્યાણકારી યોજનાઓ",
  "popular.card6Title": "નાગરિક સહાય",
  "popular.card6Desc": "પ્રશ્નોત્તરી, હેલ્પડેસ્ક, ફરિયાદ નિવારણ",

  // Demographics
  "demographics.heading": "દરેક વર્ગ માટે સમર્પિત નાગરિક વિન્ડો",
  "demographics.subheading":
    "તમારી પ્રોફાઇલ અનુસાર તૈયાર કરાયેલી સરકારી યોજનાઓ, શિષ્યવૃત્તિઓ, રોજગાર અને પ્રમાણપત્રો.",
  "demographics.student": "વિદ્યાર્થી સુવિધા",
  "demographics.studentDesc": "રાષ્ટ્રીય શિષ્યવૃત્તિ, ફી માફી, અને ડિજિટલ વિદ્યાર્થી આઈડી.",
  "demographics.teenager": "યુવાનો અને કિશોરો (૧૩–૧૯)",
  "demographics.teenagerDesc": "કૌશલ્ય વિકાસ યોજનાઓ, તાલીમ ગ્રાન્ટ્સ અને રમત પ્રમાણપત્રો.",
  "demographics.women": "મહિલાઓ અને દીકરીઓ",
  "demographics.womenDesc": "માતૃત્વ આર્થિક સહાય, મહિલા ઉદ્યોગસાહસિકતા લોન અને શિક્ષણ પ્રોત્સાહન.",
  "demographics.senior": "વરિષ્ઠ નાગરિકો (૬૦+)",
  "demographics.seniorDesc": "ડિજિટલ જીવન પ્રમાણપત્ર, પેન્શન યોજનાઓ અને વરિષ્ઠ સ્વાસ્થ્ય કાર્ડ.",
  "demographics.jobs": "રોજગાર અને કારકિર્દી",
  "demographics.jobsDesc": "રોજગાર મેળો નોંધણી, સ્કિલ ઇન્ડિયા પ્રમાણપત્ર અને એનસીએસ આઈડી.",
  "demographics.verification": "દસ્તાવેજ ચકાસણી કેન્દ્ર",
  "demographics.verificationDesc": "જાહેર ક્રિપ્ટોગ્રાફિક વેરિફિકેશન. ક્યુઆર કોડ સ્કેન કરો અથવા SHA-256 હેશ તપાસો.",

  "footer.rights": "© 2026 સર્વજન સાથી. સર્વાધિકાર સુરક્ષિત.",
  "footer.terms": "નિયમો અને શરતો",
  "footer.privacy": "ગોપનીયતા નીતિ",
  "footer.help": "સહાય અને સમર્થન",
  "footer.contact": "સંપર્ક કરો",
  "footer.mottoNational": "સૌનો સાથ • સૌનો વિકાસ • સૌનો વિશ્વાસ",
};

const ta: Dictionary = {
  ...en,
  "gov.title": "இந்திய அரசு",
  "gov.hindiTitle": "இந்திய அரசு",
  "gov.subTitle": "தேசிய டிஜிட்டல் சேவைகள் மற்றும் இயங்குதன்மை நுழைவாயில்",
  "gov.sanskritMotto": "சர்வஜன ஹிதாய சர்வஜன சுகாய",
  "gov.mottoLabel": "குறிக்கோள்:",
  "gov.mottoMeaning": "(அனைவரின் நலனுக்காக, அனைவரின் மகிழ்ச்சிக்காக)",
  "gov.satyameva": "வாய்மையே வெல்லும்",
  "gov.skipToMain": "முதன்மை உள்ளடக்கத்திற்குச் செல்க",
  "gov.tollFree": "கட்டணமில்லா எண்: 1947",
  "gov.fontSize": "எழுத்து அளவு",
  "gov.toggleTheme": "இருண்ட / வெளிச்ச முறை",

  // Brand
  "brand.title": "சர்வஜன் சாதி",
  "brand.hindiTitle": "சர்வஜன் சாதி",
  "brand.subTitle": "டிஜிட்டல் ஆவணங்கள் மற்றும் சரிபார்க்கப்பட்ட சேவைகள் போர்டல்",
  "brand.tagline": "ஒரு போர்டல் | அனைத்து சேவைகள் | உங்களுக்காக",

  // Navigation
  "nav.home": "முகப்பு",
  "nav.services": "சேவைகள் அடைவு",
  "nav.autoFill": "தானியங்கு படிவங்கள்",
  "nav.verify": "ஆவண சரிபார்ப்பு",
  "nav.departments": "இணைக்கப்பட்ட துறைகள்",
  "nav.howItWorks": "இது எவ்வாறு செயல்படுகிறது",
  "nav.quickAccess": "விரைவு அணுகல் மையம்",
  "nav.searchPlaceholder": "சேவைகள், படிவங்கள், ஆவணங்களைத் தேடுங்கள்...",
  "nav.signIn": "உள்நுழைக",
  "nav.register": "குடிமக்கள் பதிவு",
  "nav.dashboard": "குடிமக்கள் டாஷ்போர்டு",

  // Ticker
  "ticker.flashNotice": "முக்கிய அறிவிப்பு",
  "ticker.noticeHub": "அறிவிப்பு மையம்",

  // Hero Section
  "hero.headlinePart1": "உங்கள் ஆவணங்கள். உங்கள் உரிமைகள்.",
  "hero.headlinePart2": "அனைத்தும் ஒரே இடத்தில்.",
  "hero.subheadline":
    "சர்வஜன் சாதி என்பது உங்கள் அனைத்து அதிகாரப்பூர்வ படிவங்கள், அடையாள அட்டைகள் மற்றும் ஆவணங்களை டிஜிட்டல் முறையில் பாதுகாப்பாகவும் விரைவாகவும் எளிதாகவும் அணுகவும் நிர்வகிக்கவும் உதவும் இந்திய அரசின் திட்டமாகும்.",
  "hero.pill1": "அரசு படிவங்களுக்கு விண்ணப்பிக்கவும்",
  "hero.pill2": "அடையாள அட்டைகளை நிர்வகிக்கவும்",
  "hero.pill3": "சரிபார்க்கப்பட்ட ஆவணங்களைச் சேமிக்கவும்",
  "hero.pill4": "பாதுகாப்பான டிஜிட்டல் லாக்கர்",
  "hero.btnExplore": "சேவைகளை ஆராயுங்கள்",
  "hero.btnVerify": "ஆவணத்தை சரிபார்க்கவும்",
  "hero.btnDemo": "கட்டமைப்பு சுற்றுலா",

  // Login Card
  "loginCard.title": "உங்கள் கணக்கில் உள்நுழைக",
  "loginCard.subtitle": "உங்கள் சேவைகள், ஆவணங்கள் மற்றும் பலவற்றை அணுகவும்.",
  "loginCard.btnDigitalSeva": "டிஜிட்டல் சேவா மூலம் உள்நுழைக",
  "loginCard.btnAadhaar": "ஆதார் மூலம் உள்நுழைக",
  "loginCard.newUser": "புதிய பயனரா? இப்போது பதிவு செய்யுங்கள்",
  "loginCard.demoLogin": "இறையாண்மை அணுகல்",

  // Popular Services
  "popular.title": "பிரபலமான சேவைகள்",
  "popular.subtitle": "அதிகமாகப் பயன்படுத்தப்படும் அரசு சேவைகள் மற்றும் படிவங்கள்",
  "popular.viewAll": "அனைத்து சேவைகளையும் காண்க",
  "popular.card1Title": "புதிய அடையாள அட்டைக்கு விண்ணப்பிக்கவும்",
  "popular.card1Desc": "ஆதார், பான், வாக்காளர் அட்டை, ஓட்டுநர் உரிமம் மற்றும் பல",
  "popular.card2Title": "அரசு படிவங்களை நிரப்பவும்",
  "popular.card2Desc": "உதவித்தொகை, சான்றிதழ், அரசு நலத்திட்டங்கள்",
  "popular.card3Title": "ஆவணங்களை நிர்வகிக்கவும்",
  "popular.card3Desc": "பதிவேற்றவும், சரிபார்க்கவும், பதிவிறக்கவும் மற்றும் சேமிக்கவும்",
  "popular.card4Title": "விண்ணப்ப நிலையை சரிபார்க்கவும்",
  "popular.card4Desc": "உங்கள் படிவம் மற்றும் கோரிக்கையின் நிலையை கண்காணிக்கவும்",
  "popular.card5Title": "துறை சார்ந்த சேவைகள்",
  "popular.card5Desc": "மத்திய மற்றும் மாநில அரசின் நலத்திட்டங்கள்",
  "popular.card6Title": "குடிமக்கள் ஆதரவு",
  "popular.card6Desc": "கேள்வி பதில்கள், உதவி மையம், குறை தீர்க்கும் பிரிவு",

  // Demographics
  "demographics.heading": "ஒவ்வொரு பிரிவினருக்கும் பிரத்யேக சாளரங்கள்",
  "demographics.subheading":
    "உங்கள் சுயவிவரத்திற்கு ஏற்ப அமைக்கப்பட்ட அரசு திட்டங்கள், உதவித்தொகைகள், வேலைகள் மற்றும் சான்றிதழ்கள்.",
  "demographics.student": "மாணவர் சாளரம்",
  "demographics.studentDesc": "தேசிய உதவித்தொகைகள், கட்டணச் சலுகைகள் மற்றும் சரிபார்க்கப்பட்ட மாணவர் அட்டைகள்.",
  "demographics.teenager": "இளைஞர்கள் மற்றும் வளர் இளம் பருவத்தினர் (13–19)",
  "demographics.teenagerDesc": "திறன் மேம்பாடு, தொழிற்பயிற்சி மானியங்கள் மற்றும் விளையாட்டு சான்றிதழ்கள்.",
  "demographics.women": "பெண்கள் மற்றும் பெண் குழந்தைகள்",
  "demographics.womenDesc": "மகப்பேறு உதவி, மகளிர் தொழில்முனைவோர் கடன்கள் மற்றும் கல்வி மானியங்கள்.",
  "demographics.senior": "மூத்த குடிமக்கள் (60+)",
  "demographics.seniorDesc": "டிஜிட்டல் வாழ்நாள் சான்றிதழ், ஓய்வூதியங்கள் மற்றும் மூத்தோர் சுகாதார அட்டை.",
  "demographics.jobs": "வேலைவாய்ப்பு மற்றும் தொழில்",
  "demographics.jobsDesc": "ரோஜ்கார் மேளா பதிவு, ஸ்கில் இந்தியா சான்றிதழ் மற்றும் NCS அடையாள அட்டை.",
  "demographics.verification": "ஆவண சரிபார்ப்பு மையம்",
  "demographics.verificationDesc": "பொது குறியாக்கவியல் சரிபார்ப்பு. QR குறியீட்டை ஸ்கேன் செய்யுங்கள் அல்லது SHA-256 சரிபார்க்கவும்.",

  "footer.rights": "© 2026 சர்வஜன் சாதி. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
  "footer.terms": "விதிமுறைகள் மற்றும் நிபந்தனைகள்",
  "footer.privacy": "தனியுரிமைக் கொள்கை",
  "footer.help": "உதவி & ஆதரவு",
  "footer.contact": "தொடர்பு கொள்ள",
  "footer.mottoNational": "அனைவருடனும் • அனைவரின் வளர்ச்சி • அனைவரின் நம்பிக்கை",
};

const mr: Dictionary = {
  ...hi,
  "gov.title": "भारत सरकार",
  "brand.title": "सर्वजन साथी",
  "brand.subTitle": "डिजिटल दस्तऐवज आणि प्रमाणित सेवा पोर्टल",
  "brand.tagline": "एक पोर्टल | सर्व सेवा | आपल्यासाठी",
  "nav.home": "मुख्य पृष्ठ",
  "nav.services": "सेवा निर्देशिका",
  "nav.autoFill": "स्वयंचलित अर्ज",
  "nav.verify": "दस्तऐवज पडताळणी",
  "nav.departments": "संलग्न विभाग",
  "nav.quickAccess": "त्वरित सेवा केंद्र",
  "hero.headlinePart1": "तुमचे दस्तऐवज. तुमचे हक्क.",
  "hero.headlinePart2": "सर्व एकाच ठिकाणी.",
  "hero.subheadline":
    "सर्वजन साथी हा भारत सरकारचा एक उपक्रम आहे, जो आपले सर्व अधिकृत अर्ज, ओळखपत्रे आणि दस्तऐवज डिजिटल पद्धतीने सुरक्षितपणे व्यवस्थापित करण्यास मदत करतो.",
  "hero.pill1": "सरकारी अर्जांसाठी अर्ज करा",
  "hero.pill2": "ओळखपत्रे व्यवस्थापित करा",
  "hero.pill3": "प्रमाणित दस्तऐवज साठवा",
  "hero.pill4": "सुरक्षित डिजिटल लॉकर",
  "hero.btnExplore": "सेवा एक्सप्लोर करा",
  "hero.btnVerify": "दस्तऐवज तपासा",
  "loginCard.title": "आपल्या खात्यात लॉगिन करा",
  "loginCard.subtitle": "आपल्या सेवा, दस्तऐवज आणि अर्जांमध्ये प्रवेश करा.",
  "loginCard.btnDigitalSeva": "डिजिटल सेवेद्वारे लॉगिन करा",
  "loginCard.btnAadhaar": "आधारद्वारे लॉगिन करा",
  "loginCard.newUser": "नवीन वापरकर्ता? नोंदणी करा",
  "popular.title": "लोकप्रिय सेवा",
};

const bn: Dictionary = {
  ...en,
  "gov.title": "ভারত সরকার",
  "gov.satyameva": "সত্যমেব জয়তে",
  "brand.title": "সর্বজন সাথী",
  "brand.subTitle": "ডিজিটাল নথি ও যাচাইকৃত পরিষেবা পোর্টাল",
  "brand.tagline": "একটি পোর্টাল | সমস্ত পরিষেবা | আপনার জন্য",
  "nav.home": "মূল পাতা",
  "nav.services": "পরিষেবা ডিরেক্টরি",
  "nav.autoFill": "অটো-ফিল ফর্ম",
  "nav.verify": "নথি যাচাইকরণ",
  "nav.departments": "সংযুক্ত বিভাগ",
  "hero.headlinePart1": "আপনার নথি। আপনার অধিকার।",
  "hero.headlinePart2": "সব এক জায়গায়।",
  "hero.subheadline":
    "সর্বজন সাথী ভারত সরকারের একটি উদ্যোগ যা আপনার সমস্ত সরকারি ফর্ম, পরিচয়পত্র এবং নথি ডিজিটালভাবে পরিচালনা করতে সাহায্য করে।",
  "hero.pill1": "সরকারি ফর্মের জন্য আবেদন করুন",
  "hero.pill2": "পরিচয়পত্র পরিচালনা করুন",
  "hero.pill3": "যাচাইকৃত নথি সংরক্ষণ করুন",
  "hero.pill4": "নিরাপদ ডিজিটাল লকার",
  "hero.btnExplore": "পরিষেবা অন্বেষণ করুন",
  "hero.btnVerify": "নথি যাচাই করুন",
  "loginCard.title": "আপনার অ্যাকাউন্টে লগইন করুন",
  "loginCard.btnDigitalSeva": "ডিজিটাল সেবা দিয়ে লগইন করুন",
  "loginCard.btnAadhaar": "আধার দিয়ে লগইন করুন",
  "loginCard.newUser": "নতুন ব্যবহারকারী? নিবন্ধন করুন",
  "popular.title": "জনপ্রিয় পরিষেবা",
};

const dictionaries: Record<Locale, Dictionary> = { en, hi, gu, ta, mr, bn };

// Local storage key
const STORAGE_KEY = "sarvjan_saathi_locale";

// Get initial locale from localStorage or default to Hindi
function getInitialLocale(): Locale {
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
      if (saved && dictionaries[saved]) return saved;
    } catch {
      // ignore
    }
  }
  return (config.defaultLocale as Locale) || "hi";
}

let activeLocale: Locale = getInitialLocale();
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export const setLocale = (locale: Locale) => {
  if (dictionaries[locale] && activeLocale !== locale) {
    activeLocale = locale;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, locale);
        document.documentElement.lang = locale;
      } catch {
        // ignore
      }
    }
    emitChange();
  }
};

export const getLocale = () => activeLocale;

export function t(key: string, fallback?: string): string {
  return dictionaries[activeLocale]?.[key] ?? en[key] ?? fallback ?? key;
}

/**
 * Ultra-efficient, reactive React hook for i18n backed by useSyncExternalStore
 */
export function useLanguage() {
  const locale = useSyncExternalStore(
    (onStoreChange) => {
      listeners.add(onStoreChange);
      return () => {
        listeners.delete(onStoreChange);
      };
    },
    () => activeLocale,
    () => "hi",
  );

  return {
    locale,
    setLocale,
    t: (key: string, fallback?: string) => dictionaries[locale]?.[key] ?? en[key] ?? fallback ?? key,
    languages: LANGUAGES,
  };
}
