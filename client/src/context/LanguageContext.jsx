/**
 * Language Context (i18n)
 * 
 * Simple language switcher that loads labels from JSON files.
 * Supports English (default) and Tamil.
 */

import { createContext, useContext, useState } from 'react';
import en from '../i18n/en.json';
import ta from '../i18n/ta.json';

const languages = { en, ta };
const languageNames = { en: 'English', ta: 'தமிழ்' };

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState('en');

    // Get a translated label by key; fall back to English if not found
    const t = (key) => {
        return languages[lang]?.[key] || languages['en']?.[key] || key;
    };

    const toggleLanguage = () => {
        setLang((prev) => (prev === 'en' ? 'ta' : 'en'));
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang, t, toggleLanguage, languageName: languageNames[lang] }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
