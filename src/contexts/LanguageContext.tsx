import { createContext, useContext, useState, type ReactNode } from 'react';

export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export const languages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa' },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá' },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo' },
  { code: 'zu', name: 'Zulu', nativeName: 'isiZulu' },
  { code: 'xh', name: 'Xhosa', nativeName: 'isiXhosa' },
  { code: 'sn', name: 'Shona', nativeName: 'chiShona' },
  { code: 'nd', name: 'Ndebele', nativeName: 'isiNdebele' },
  { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda' },
  { code: 'so', name: 'Somali', nativeName: 'Soomaali' },
  { code: 'mg', name: 'Malagasy', nativeName: 'Malagasy' },
  { code: 'wo', name: 'Wolof', nativeName: 'Wolof' },
  { code: 'ti', name: 'Tigrinya', nativeName: 'ትግርኛ' },
];

// Simple translation keys - in production, use i18n library
const translations: Record<string, Record<string, string>> = {
  en: {
    'hero.title': "Your city's issues, mapped & tracked",
    'hero.subtitle': 'Report sewage bursts, potholes, water outages & more.',
    'nav.report': 'Report',
    'nav.signin': 'Sign In',
    'nav.login': 'Log In',
    'nav.signup': 'Sign Up',
    'nav.signout': 'Sign out',
    'start': 'Start Pulsing',
    'donate': 'Donate to support CivicPulse',
    'map': 'Map',
    'list': 'List',
    'comments': 'Comments',
    'search.placeholder': 'Search issues...',
  },
  fr: {
    'hero.title': 'Les problèmes de votre ville, cartographiés et suivis',
    'hero.subtitle': 'Signalez les fuites d\'eau, les nids-de-poule et plus encore.',
    'nav.report': 'Signaler',
    'nav.signin': 'Se connecter',
    'nav.login': 'Connexion',
    'nav.signup': 'S\'inscrire',
    'nav.signout': 'Déconnexion',
    'start': 'Commencer',
    'donate': 'Soutenir CivicPulse',
    'map': 'Carte',
    'list': 'Liste',
    'comments': 'Commentaires',
    'search.placeholder': 'Rechercher...',
  },
  sw: {
    'hero.title': 'Matatizo ya mji wako, yamewekwa kwenye ramani',
    'hero.subtitle': 'Ripoti uvujaji wa maji taka, mashimo na mengine zaidi.',
    'nav.report': 'Ripoti',
    'nav.signin': 'Ingia',
    'nav.login': 'Ingia',
    'nav.signup': 'Jisajili',
    'nav.signout': 'Toka',
    'start': 'Anza',
    'donate': 'Changia CivicPulse',
    'map': 'Ramani',
    'list': 'Orodha',
    'comments': 'Maoni',
    'search.placeholder': 'Tafuta...',
  },
  pt: {
    'hero.title': 'Problemas da sua cidade, mapeados e rastreados',
    'hero.subtitle': 'Reporte esgotos, buracos, faltas de água e mais.',
    'nav.report': 'Reportar',
    'nav.signin': 'Entrar',
    'nav.login': 'Entrar',
    'nav.signup': 'Cadastrar',
    'nav.signout': 'Sair',
    'start': 'Começar',
    'donate': 'Doe para o CivicPulse',
    'map': 'Mapa',
    'list': 'Lista',
    'comments': 'Comentários',
    'search.placeholder': 'Pesquisar...',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(languages[0]);

  const t = (key: string): string => {
    const langTranslations = translations[language.code];
    if (langTranslations && langTranslations[key]) return langTranslations[key];
    // Fallback to English
    return translations.en?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
