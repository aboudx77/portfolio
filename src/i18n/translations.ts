import type { Language } from '../types/content';

export interface UiStrings {
  brandMark: string;
  nav: {
    work: string;
    about: string;
    contact: string;
    menuLabel: string;
    closeLabel: string;
    openMenu: string;
    closeMenu: string;
    skipToContent: string;
    toggleTheme: string;
    switchToDark: string;
    switchToLight: string;
    lightLabel: string;
    darkLabel: string;
    themeHeading: string;
    languageHeading: string;
    languageSelector: string;
  };
  hero: {
    locationLabel: string;
    roleLine1: string;
    roleLine2: string;
    portraitAlt: string;
  };
  about: {
    sectionIndex: string;
    sectionLabel: string;
    headline: string;
    paragraph: string;
    ctaLabel: string;
  };
  work: {
    sectionIndex: string;
    sectionLabel: string;
    viewDetails: string;
    moreWork: string;
    collapseListAria: string;
    visitLiveSite: string;
    closeModalAria: string;
    backToWork: string;
    nextProject: string;
    roleLabel: string;
    yearLabel: string;
    overviewLabel: string;
    highlightsLabel: string;
    stackLabel: string;
    challengeLabel: string;
    solutionLabel: string;
  };
  contact: {
    sectionIndex: string;
    sectionLabel: string;
    headline: string;
    ctaLabel: string;
    inquirySubject: string;
    inquiryBody: string;
    whatsappLabel: string;
    whatsappMessage: string;
    localTimeLabel: string;
    copyright: string;
    socialsHeading: string;
    facebook: string;
    instagram: string;
    cv: string;
  };
  spacer: {
    label: string;
    sublabel: string;
    replayIntro: string;
  };
}

export const UI_COPY: Record<Language, UiStrings> = {
  en: {
    brandMark: '© Abdullah',
    nav: {
      work: 'Work',
      about: 'About',
      contact: 'Contact',
      menuLabel: 'Menu',
      closeLabel: 'Close',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      skipToContent: 'Skip to main content',
      toggleTheme: 'Toggle color theme',
      switchToDark: 'Switch to dark mode',
      switchToLight: 'Switch to light mode',
      lightLabel: 'Light',
      darkLabel: 'Dark',
      themeHeading: 'Appearance',
      languageHeading: 'Language',
      languageSelector: 'Select language',
    },
    hero: {
      locationLabel: 'Located in Turkey',
      roleLine1: 'Full-Stack Engineer',
      roleLine2: '& Web Systems Developer',
      portraitAlt: 'Editorial studio portrait of Abdullah Alahmad',
    },
    about: {
      sectionIndex: '01',
      sectionLabel: 'ABOUT',
      headline:
        'Engineering reliable full-stack web systems where clean architecture meets tactile, bilingual craft.',
      paragraph:
        'Based in Turkey with a B.Sc. in Computer Engineering from Tokat Gaziosmanpaşa University. I design and build complete web platforms—from resilient server APIs and databases to fast, accessible interfaces across RTL and LTR.',
      ctaLabel: 'Get in touch',
    },
    work: {
      sectionIndex: '02',
      sectionLabel: 'WORK',
      viewDetails: 'View Details',
      moreWork: 'More work',
      collapseListAria: 'Collapse project list',
      visitLiveSite: 'Visit Live Site',
      closeModalAria: 'Close project details',
      backToWork: 'Back to Work',
      nextProject: 'Next Project',
      roleLabel: 'Role & Focus',
      yearLabel: 'Year',
      overviewLabel: 'Overview',
      highlightsLabel: 'Key Highlights',
      stackLabel: 'Architecture & Stack',
      challengeLabel: 'Challenge',
      solutionLabel: 'Solution',
    },
    contact: {
      sectionIndex: '03',
      sectionLabel: 'CONTACT',
      headline: 'Let’s build something remarkable together.',
      ctaLabel: 'Get in touch',
      inquirySubject: 'Project Inquiry — Abdullah Alahmad',
      inquiryBody: 'Hello Abdullah, I visited your portfolio and would like to discuss a project with you.',
      whatsappLabel: 'WhatsApp',
      whatsappMessage: 'Hello Abdullah, I visited your portfolio and would like to discuss a project.',
      localTimeLabel: 'Tokat, TR · Local Time',
      copyright: '© 2026 Abdullah Alahmad',
      socialsHeading: 'Channels & Resume',
      facebook: 'Facebook',
      instagram: 'Instagram',
      cv: 'CV',
    },
    spacer: {
      label: 'Phase 1 · Scroll Test Canvas',
      sublabel:
        'Scroll up and down to observe the GSAP ScrollTrigger marquee accelerate and reverse direction.',
      replayIntro: 'Replay Intro',
    },
  },
  ar: {
    brandMark: '© عبد الله',
    nav: {
      work: 'الأعمال',
      about: 'عني',
      contact: 'تواصل',
      menuLabel: 'القائمة',
      closeLabel: 'إغلاق',
      openMenu: 'فتح قائمة التنقل',
      closeMenu: 'إغلاق قائمة التنقل',
      skipToContent: 'انتقل إلى المحتوى',
      toggleTheme: 'تبديل المظهر',
      switchToDark: 'التبديل إلى الوضع الداكن',
      switchToLight: 'التبديل إلى الوضع الفاتح',
      lightLabel: 'فاتح',
      darkLabel: 'داكن',
      themeHeading: 'المظهر',
      languageHeading: 'اللغة',
      languageSelector: 'اختيار اللغة',
    },
    hero: {
      locationLabel: 'مقيم في تركيا',
      roleLine1: 'مطور برمجيات شامل',
      roleLine2: 'ومهندس نظم ويب',
      portraitAlt: 'صورة شخصية استوديو لعبد الله الأحمد',
    },
    about: {
      sectionIndex: '01',
      sectionLabel: 'عني',
      headline:
        'أهندس نظم وتطبيقات ويب متكاملة، تجمع بين البنية البرمجية المتينة ودقة الواجهات متعددة اللغات.',
      paragraph:
        'مهندس حاسوب ومطور برمجيات شامل مقيم في تركيا، خريج هندسة الحاسوب من جامعة توكات غازي عثمان باشا. أبني منصات ويب متكاملة بدءاً من الخوادم وقواعد البيانات وصولاً إلى واجهات سريعة متوافقة مع العربية واللاتينية.',
      ctaLabel: 'تواصل معي',
    },
    work: {
      sectionIndex: '02',
      sectionLabel: 'الأعمال',
      viewDetails: 'عرض التفاصيل',
      moreWork: 'المزيد من الأعمال',
      collapseListAria: 'طي قائمة الأعمال',
      visitLiveSite: 'زيارة الموقع المباشر',
      closeModalAria: 'إغلاق تفاصيل المشروع',
      backToWork: 'العودة إلى الأعمال',
      nextProject: 'المشروع التالي',
      roleLabel: 'الدور والتخصص',
      yearLabel: 'السنة',
      overviewLabel: 'نظرة عامة',
      highlightsLabel: 'أبرز المنجزات',
      stackLabel: 'التقنيات والبنية',
      challengeLabel: 'التحدي',
      solutionLabel: 'الحل الهندسي',
    },
    contact: {
      sectionIndex: '03',
      sectionLabel: 'تواصل',
      headline: 'لنصنع معاً عملاً هندسياً استثنائياً.',
      ctaLabel: 'تواصل معي',
      inquirySubject: 'استفسار حول مشروع — عبد الله الأحمد',
      inquiryBody: 'مرحباً عبد الله، تصفحت معرض أعمالك وأود التحدث معك حول مشروع جديد.',
      whatsappLabel: 'واتساب',
      whatsappMessage: 'مرحباً عبد الله، تصفحت معرض أعمالك وأود التحدث معك حول مشروع.',
      localTimeLabel: 'توكات، تركيا · التوقيت المحلي',
      copyright: '© 2026 عبد الله الأحمد',
      socialsHeading: 'روابط التواصل والسيرة الذاتية',
      facebook: 'Facebook',
      instagram: 'Instagram',
      cv: 'CV',
    },
    spacer: {
      label: 'المرحلة الأولى · مساحة اختبار التمرير',
      sublabel:
        'مرّر للأعلى والأسفل لاختبار تسارع وانعكاس اتجاه شريط الاسم عبر GSAP ScrollTrigger.',
      replayIntro: 'إعادة عرض المقدمة',
    },
  },
  tr: {
    brandMark: '© Abdullah',
    nav: {
      work: 'Çalışmalar',
      about: 'Hakkımda',
      contact: 'İletişim',
      menuLabel: 'Menü',
      closeLabel: 'Kapat',
      openMenu: 'Menüyü aç',
      closeMenu: 'Menüyü kapat',
      skipToContent: 'İçeriğe geç',
      toggleTheme: 'Temayı değiştir',
      switchToDark: 'Koyu temaya geç',
      switchToLight: 'Açık temaya geç',
      lightLabel: 'Açık',
      darkLabel: 'Koyu',
      themeHeading: 'Görünüm',
      languageHeading: 'Dil',
      languageSelector: 'Dil seçimi',
    },
    hero: {
      locationLabel: "Türkiye'de Yaşıyor",
      roleLine1: 'Full-Stack Mühendis',
      roleLine2: 've Web Sistemleri Geliştiricisi',
      portraitAlt: 'Abdullah Alahmad stüdyo portresi',
    },
    about: {
      sectionIndex: '01',
      sectionLabel: 'HAKKIMDA',
      headline:
        'Temiz mimariyi çok dilli ve duyarlı arayüzlerle buluşturan güvenilir uçtan uca web sistemleri geliştiriyorum.',
      paragraph:
        "Tokat Gaziosmanpaşa Üniversitesi Bilgisayar Mühendisliği mezunu olarak Türkiye'de çalışıyorum. Güvenilir sunucu API'lerinden ve veritabanlarından, RTL ve LTR uyumlu hızlı arayüzlere kadar uçtan uca web platformları inşa ediyorum.",
      ctaLabel: 'İletişime geç',
    },
    work: {
      sectionIndex: '02',
      sectionLabel: 'ÇALIŞMALAR',
      viewDetails: 'Detayları Gör',
      moreWork: 'Daha fazla çalışma',
      collapseListAria: 'Proje listesini daralt',
      visitLiveSite: 'Canlı Siteyi Ziyaret Et',
      closeModalAria: 'Proje detaylarını kapat',
      backToWork: 'Çalışmalara Dön',
      nextProject: 'Sonraki Proje',
      roleLabel: 'Rol ve Odak',
      yearLabel: 'Yıl',
      overviewLabel: 'Genel Bakış',
      highlightsLabel: 'Öne Çıkanlar',
      stackLabel: 'Mimari ve Teknolojiler',
      challengeLabel: 'Zorluk',
      solutionLabel: 'Çözüm',
    },
    contact: {
      sectionIndex: '03',
      sectionLabel: 'İLETİŞİM',
      headline: 'Birlikte olağanüstü bir şey inşa edelim.',
      ctaLabel: 'İletişime Geç',
      inquirySubject: 'Proje Talebi — Abdullah Alahmad',
      inquiryBody: 'Merhaba Abdullah, portfolyonu inceledim ve bir proje hakkında görüşmek isterim.',
      whatsappLabel: 'WhatsApp',
      whatsappMessage: 'Merhaba Abdullah, portfolyonu inceledim ve bir proje hakkında görüşmek isterim.',
      localTimeLabel: 'Tokat, TR · Yerel Saat',
      copyright: '© 2026 Abdullah Alahmad',
      socialsHeading: 'Kanallar & Özgeçmiş',
      facebook: 'Facebook',
      instagram: 'Instagram',
      cv: 'CV',
    },
    spacer: {
      label: 'Aşama 1 · Kaydırma Test Alanı',
      sublabel:
        'GSAP ScrollTrigger isim bandının hızlanmasını ve yön değiştirmesini gözlemlemek için yukarı ve aşağı kaydırın.',
      replayIntro: 'Girişi Tekrar Oynat',
    },
  },
};
