import { createContext, useContext, useState } from "react";

const TRANSLATIONS = {
  en: {
    brand: "NagarLoop",
    tagline: "Report it. Track it. Improve your neighbourhood.",
    reportIssue: "Report an Issue",
    exploreMap: "Explore Neighbourhood",
    community: "Community",
    civicHub: "Civic Hub",
    dashboard: "Dashboard",
    workerPortal: "Worker Portal",
    adminPortal: "Admin Portal",
    login: "Login",
    register: "Register",
    logout: "Logout",
  },
  kn: {
    brand: "ನಗರಲೂಪ್ (NagarLoop)",
    tagline: "ವರದಿ ಮಾಡಿ. ಟ್ರ್ಯಾಕ್ ಮಾಡಿ. ನಿಮ್ಮ ನೆರೆಹೊರೆಯನ್ನು ಸುಧಾರಿಸಿ.",
    reportIssue: "ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ",
    exploreMap: "ನೆರೆಹೊರೆ ನಕ್ಷೆ",
    community: "ಸಮುದಾಯ",
    civicHub: "ನಾಗರಿಕ ಕೇಂದ್ರ",
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    workerPortal: "ಕಾರ್ಮಿಕ ಪೋರ್ಟಲ್",
    adminPortal: "ನಿರ್ವಾಹಕ ಪೋರ್ಟಲ್",
    login: "ಲಾಗಿನ್",
    register: "ನೋಂದಣಿ",
    logout: "ಲಾಗ್ ಔಟ್",
  },
  hi: {
    brand: "नगरलूप (NagarLoop)",
    tagline: "रिपोर्ट करें। ट्रैक करें। अपने मोहल्ले को बेहतर बनाएं।",
    reportIssue: "समस्या दर्ज करें",
    exploreMap: "मोहल्ला मानचित्र",
    community: "समुदाय",
    civicHub: "नागरिक केंद्र",
    dashboard: "डैशबोर्ड",
    workerPortal: "कार्यकर्ता पोर्टल",
    adminPortal: "प्रशासन पोर्टल",
    login: "लॉगिन",
    register: "पंजीकरण",
    logout: "लॉगआउट",
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("en");
  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
