import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Language } from '../types/content';
import { UI_COPY, type UiStrings } from '../i18n/translations';
import contentSeed from '../../content-seed.json';

gsap.registerPlugin(ScrollTrigger);

interface LanguageContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  setLang: (lang: Language) => void;
  t: UiStrings;
  profile: typeof contentSeed.profile;
}

const STORAGE_KEY = 'portfolio-v2-lang';

const META_COPY: Record<Language, { title: string; description: string; ogLocale: string }> = {
  en: {
    title: 'Abdullah Alahmad | Computer Engineer & Full-Stack Developer',
    description:
      'Portfolio of Abdullah Alahmad (عبدالله الأحمد), Computer Engineer & Full-Stack Developer. Building scalable web platforms, secure APIs, real-time apps & modern web systems.',
    ogLocale: 'en_US',
  },
  ar: {
    title: 'عبدالله الأحمد | مهندس حاسوب ومطور ويب متكامل',
    description:
      'الموقع الشخصي لعبدالله الأحمد، مهندس حاسوب ومطور ويب متكامل. أبني منصات ويب قابلة للتوسع، وواجهات برمجية آمنة، وتطبيقات لحظية، وأنظمة ويب حديثة.',
    ogLocale: 'ar_AR',
  },
  tr: {
    title: 'Abdullah Alahmad | Bilgisayar Mühendisi ve Full-Stack Geliştirici',
    description:
      "Abdullah Alahmad'ın portfolyosu. Bilgisayar Mühendisi ve Full-Stack Geliştirici. Ölçeklenebilir web platformları, güvenli API'ler, gerçek zamanlı uygulamalar ve modern web sistemleri geliştiriyor.",
    ogLocale: 'tr_TR',
  },
};

function setMetaContent(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'en' || urlLang === 'ar' || urlLang === 'tr') return urlLang;

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'ar' || stored === 'tr') return stored;
  } catch {
    // ignore storage failures
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(getInitialLang);
  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dir;

    const meta = META_COPY[lang];
    document.title = meta.title;
    setMetaContent('meta[name="description"]', meta.description);
    setMetaContent('meta[property="og:title"]', meta.title);
    setMetaContent('meta[property="og:description"]', meta.description);
    setMetaContent('meta[property="og:locale"]', meta.ogLocale);
    setMetaContent('meta[name="twitter:title"]', meta.title);
    setMetaContent('meta[name="twitter:description"]', meta.description);

    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage failures
    }

    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(frame);
  }, [lang, dir]);

  const setLang = (next: Language) => setLangState(next);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        dir,
        setLang,
        t: UI_COPY[lang],
        profile: contentSeed.profile,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
