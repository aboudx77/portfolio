import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import type { Language } from '../types/content';

gsap.registerPlugin(useGSAP);

interface NavbarProps {
  onNavigate?: (targetId: string) => void;
  onReplayIntro?: () => void;
  isModalOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'AR' },
  { code: 'tr', label: 'TR' },
];

export function Navbar({
  onNavigate,
  isModalOpen = false,
  onMenuOpenChange,
}: NavbarProps) {
  const { lang, dir, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const circleBtnRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const closeMenu = useCallback(
    (restoreFocus = true) => {
      setMenuOpen(false);
      onMenuOpenChange?.(false);
      if (restoreFocus) {
        requestAnimationFrame(() => {
          (openerRef.current ?? circleBtnRef.current)?.focus();
        });
      }
    },
    [onMenuOpenChange]
  );

  const openMenu = useCallback(
    (opener?: HTMLButtonElement | null) => {
      openerRef.current = opener ?? circleBtnRef.current;
      setMenuOpen(true);
      onMenuOpenChange?.(true);
    },
    [onMenuOpenChange]
  );

  // Close menu immediately if Full-Screen Case Study opens
  useEffect(() => {
    if (isModalOpen && menuOpen) {
      setMenuOpen(false);
      onMenuOpenChange?.(false);
    }
  }, [isModalOpen, menuOpen, onMenuOpenChange]);

  // Track Hero boundary threshold & desktop breakpoint cleanly
  useEffect(() => {
    const syncScroll = () => {
      const threshold = window.innerHeight * 0.6;
      const pastHero = window.scrollY > threshold;
      const desktop = window.innerWidth >= 1024;
      setIsPastHero(pastHero);
      setIsDesktop(desktop);
      if (desktop && !pastHero) {
        setMenuOpen(false);
        onMenuOpenChange?.(false);
      }
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('resize', syncScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('resize', syncScroll);
    };
  }, [onMenuOpenChange]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onMenuOpenChange?.(false);
    if (onNavigate) {
      onNavigate(targetId);
    } else {
      const el = document.querySelector(targetId);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Close popover on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, closeMenu]);

  // Popover GSAP entrance emerging directly from the anchor corner
  useGSAP(
    () => {
      if (!popoverRef.current || !menuOpen) return;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        gsap.set(popoverRef.current, { opacity: 1, scale: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        popoverRef.current,
        { opacity: 0, scale: 0.9, y: isDesktop ? -10 : 10 },
        { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: 'power3.out' }
      );
    },
    { dependencies: [menuOpen, isDesktop] }
  );

  const navItems = [
    { href: '#work', label: t.nav.work },
    { href: '#about', label: t.nav.about },
    { href: '#contact', label: t.nav.contact },
  ];

  // Show Floating Swiss Orange Circle past Hero (or while popover is open on mobile from Hero) and never during Case Study
  const showFloatingCircle = !isModalOpen && (isPastHero || (!isDesktop && menuOpen));

  const popoverOriginClass =
    dir === 'rtl'
      ? 'origin-bottom-left lg:origin-top-left'
      : 'origin-bottom-right lg:origin-top-right';

  return (
    <>
      {/* 1. Top Navbar — Anchored strictly at top of page (scrolls out naturally with Hero) */}
      <header className="absolute top-0 inset-x-0 z-40 w-full bg-transparent">
        {/* Skip link for keyboard accessibility */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, '#hero')}
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
        >
          {t.nav.skipToContent}
        </a>

        <nav
          aria-label="Primary"
          className="mx-auto flex h-16 md:h-20 w-full max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:px-14"
        >
          {/* Quiet typographic mark — zero graphic logo */}
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, '#hero')}
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-medium tracking-[-0.01em] text-ink"
          >
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-500 ease-out group-hover:rotate-[360deg]"
            >
              ©
            </span>
            <span>{t.brandMark.replace(/^©\s*/, '')}</span>
          </a>

          {/* Desktop controls (>= 1024px) */}
          <div className="hidden lg:flex items-center gap-7 lg:gap-9">
            <ul className="flex items-center gap-6 lg:gap-8">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    className="nav-link-underline inline-flex min-h-[40px] items-center text-sm font-medium tracking-[-0.005em] text-ink/90 hover:text-ink transition-colors duration-150"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <span aria-hidden="true" className="h-3.5 w-px bg-hairline" />

            <div className="flex items-center gap-3">
              {/* Language switcher (EN / AR / TR) */}
              <div
                role="group"
                aria-label={t.nav.languageSelector}
                className="inline-flex items-center gap-0.5 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] p-1"
              >
                {LANGUAGES.map((item) => {
                  const isActive = lang === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setLang(item.code)}
                      aria-pressed={isActive}
                      className={`inline-flex h-8 min-w-[34px] cursor-pointer items-center justify-center rounded-full px-2.5 text-[11px] font-medium uppercase tracking-[0.08em] tabular-nums transition-colors duration-150 active:scale-96 ${
                        isActive ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Light / Dark theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? t.nav.switchToDark : t.nav.switchToLight}
                title={theme === 'light' ? t.nav.switchToDark : t.nav.switchToLight}
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] text-ink transition-transform duration-150 hover:border-ink/30 active:scale-96"
              >
                {theme === 'light' ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                  >
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Mobile & Tablet (< 1024px) Hero Top Trigger: "• Menu" opposite "© Abdullah" */}
          <button
            type="button"
            onClick={(e) => openMenu(e.currentTarget)}
            aria-expanded={menuOpen}
            aria-controls="editorial-menu-popover"
            aria-label={t.nav.openMenu}
            className="inline-flex lg:hidden min-h-[44px] cursor-pointer items-center gap-2 ps-3 text-[15px] font-medium tracking-[-0.01em] text-ink active:scale-96"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent transition-transform duration-200"
            />
            <span>{t.nav.menuLabel}</span>
          </button>
        </nav>
      </header>

      {/* Subtle Click-Outside Backdrop */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => closeMenu(true)}
          className="fixed inset-0 z-[56] bg-ink/15 backdrop-blur-[2px]"
        />
      )}

      {/* 3. Compact Editorial Popover Card Emerging Directly From the Floating Orange Circle */}
      {menuOpen && (
        <div
          id="editorial-menu-popover"
          ref={popoverRef}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menuLabel}
          className={`fixed bottom-24 end-6 lg:bottom-auto lg:top-24 z-[57] w-[min(calc(100vw-3rem),20rem)] lg:w-72 border border-ink/15 bg-canvas p-5 text-ink ${popoverOriginClass}`}
        >
          <nav aria-label={t.nav.menuLabel}>
            <ul className="flex flex-col">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    className="group flex min-h-[48px] items-center justify-between border-b border-ink/15 py-3 font-display text-2xl font-medium tracking-[-0.02em] text-ink transition-colors duration-150 hover:text-accent"
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className="text-base text-accent transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 rtl:group-hover:-translate-x-0.5"
                    >
                      {lang === 'ar' ? '↙' : '↘'}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Compact Footer Row: Language Switcher (EN / AR / TR) + Dark/Light Toggle */}
          <div className="mt-4 flex items-center justify-between gap-3 pt-1">
            <div
              role="group"
              aria-label={t.nav.languageSelector}
              className="inline-flex items-center gap-0.5 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] p-0.5"
            >
              {LANGUAGES.map((item) => {
                const isActive = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLang(item.code)}
                    aria-pressed={isActive}
                    className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full px-3 text-[11px] font-medium uppercase tracking-[0.08em] tabular-nums transition-colors duration-150 active:scale-96 ${
                      isActive ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.nav.switchToDark : t.nav.switchToLight}
              title={theme === 'light' ? t.nav.switchToDark : t.nav.switchToLight}
              className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] text-ink transition-transform duration-150 hover:border-ink/30 active:scale-96"
            >
              {theme === 'light' ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 2. Unified Floating Swiss Orange Circle Button (z-[58]) */}
      <button
        ref={circleBtnRef}
        type="button"
        onClick={() => (menuOpen ? closeMenu(true) : openMenu(circleBtnRef.current))}
        aria-expanded={menuOpen}
        aria-controls="editorial-menu-popover"
        aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
        aria-hidden={!showFloatingCircle}
        tabIndex={showFloatingCircle ? 0 : -1}
        className={`fixed bottom-6 end-6 lg:bottom-auto lg:top-6 z-[58] inline-flex size-14 cursor-pointer items-center justify-center rounded-full bg-accent text-white transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-95 active:scale-95 ${
          showFloatingCircle
            ? 'scale-100 opacity-100 pointer-events-auto'
            : 'scale-0 opacity-0 pointer-events-none'
        }`}
      >
        <span aria-hidden="true" className="relative flex size-5 items-center justify-center">
          {/* Line 1: top bar morphs smoothly into +45deg stroke of × */}
          <span
            className={`absolute h-[1.5px] w-5 rounded-full bg-white transition-[transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              menuOpen ? 'translate-y-0 rotate-45' : '-translate-y-[5px] rotate-0'
            }`}
          />
          {/* Line 2: center bar collapses horizontally */}
          <span
            className={`absolute h-[1.5px] w-5 rounded-full bg-white transition-[transform,opacity] duration-200 ease-out ${
              menuOpen ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
            }`}
          />
          {/* Line 3: bottom bar morphs smoothly into -45deg stroke of × */}
          <span
            className={`absolute h-[1.5px] w-5 rounded-full bg-white transition-[transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              menuOpen ? 'translate-y-0 -rotate-45' : 'translate-y-[5px] rotate-0'
            }`}
          />
        </span>
      </button>
    </>
  );
}
