export type Language = 'en' | 'ar' | 'tr';
export type Theme = 'light' | 'dark';

export interface LocalizedText {
  en: string;
  ar: string;
  tr: string;
}

export interface ContentSeed {
  version: string;
  profile: {
    name: string;
    nameLocalized: LocalizedText;
    title: LocalizedText;
    contacts: {
      email: string;
      location: LocalizedText;
      github: string;
      instagram: string;
      linkedin: string;
    };
  };
}

export interface WorkProject {
  id: string;
  indexLabel: string;
  title: LocalizedText;
  role: LocalizedText;
  year: string;
  summary: LocalizedText;
  challenge: LocalizedText;
  solution: LocalizedText;
  highlights: Record<Language, string[]>;
  tags: string[];
  imageSrc: string;
  imageAlt: LocalizedText;
  liveUrl: string | null;
}
