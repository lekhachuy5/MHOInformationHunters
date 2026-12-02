import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import vi from '@/locales/vi.json';
import en from '@/locales/en.json';

export type Lang = 'vi' | 'en';
export type I18nText = { vi: string; en?: string | null } | null | undefined;

const STORAGE_KEY = 'mho-lang';

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'vi' || saved === 'en') return saved;
  } catch {
    /* localStorage có thể bị chặn */
  }
  return 'vi';
}

void i18n.use(initReactI18next).init({
  resources: { vi: { translation: vi }, en: { translation: en } },
  lng: initialLang(),
  fallbackLng: 'vi',
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    /* bỏ qua */
  }
});
document.documentElement.lang = i18n.language;

/** Nội dung song ngữ từ DB: value[lang] || value.vi (SPECS 7.4). */
export function t18(value: I18nText, lang: Lang): string {
  if (!value) return '';
  return (lang === 'en' && value.en) || value.vi || '';
}

/** Hook: trả về t (UI), lang hiện tại và tt (nội dung DB). */
export function useLang() {
  const { t, i18n: inst } = useTranslation();
  const lang: Lang = inst.language === 'en' ? 'en' : 'vi';
  return {
    t,
    lang,
    tt: (value: I18nText) => t18(value, lang),
    setLang: (l: Lang) => void inst.changeLanguage(l),
  };
}

export default i18n;
