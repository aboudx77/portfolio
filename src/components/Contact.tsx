import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useLanguage } from '../context/LanguageContext';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const WHATSAPP_NUMBER = '905343584197';
const WHATSAPP_DISPLAY = '+90 534 358 4197';
const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=100008342023593';
const INSTAGRAM_URL = 'https://www.instagram.com/aboudx.dev';
const CV_PDF_URL = '/Abdullah_Alahmad_CV.pdf';

function formatTokatTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Istanbul',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function Contact() {
  const { lang, dir, t, profile } = useLanguage();
  const [tokatTime, setTokatTime] = useState<string>(formatTokatTime);

  const footerRef = useRef<HTMLElement | null>(null);
  const horizonRuleRef = useRef<HTMLDivElement | null>(null);
  const parallaxBodyRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const ctaWrapRef = useRef<HTMLDivElement | null>(null);
  const bottomBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncTime = () => setTokatTime(formatTokatTime());
    syncTime();
    const timer = window.setInterval(syncTime, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Bespoke Swiss architectural scroll choreography:
  // 1) Scrubbed horizon Swiss Vermilion bar + monolithic depth parallax rise as footer enters viewport
  // 2) Clean staggered typography reveal once settled into view
  useGSAP(
    () => {
      const footerEl = footerRef.current;
      const horizonEl = horizonRuleRef.current;
      const bodyEl = parallaxBodyRef.current;
      const stTargets = [
        headerRef.current,
        headlineRef.current,
        ctaWrapRef.current,
        bottomBarRef.current,
      ].filter(Boolean);

      if (!footerEl) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        if (horizonEl) gsap.set(horizonEl, { scaleX: 1, opacity: 1 });
        if (bodyEl) gsap.set(bodyEl, { y: 0 });
        gsap.set(stTargets, { opacity: 1, y: 0 });
        return;
      }

      if (horizonEl) {
        gsap.fromTo(
          horizonEl,
          { scaleX: 0.12, opacity: 0.35 },
          {
            scaleX: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footerEl,
              start: 'top bottom',
              end: 'top 35%',
              scrub: true,
            },
          }
        );
      }

      if (bodyEl) {
        gsap.fromTo(
          bodyEl,
          { y: -72 },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: footerEl,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
            },
          }
        );
      }

      if (stTargets.length > 0) {
        gsap.fromTo(
          stTargets,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: footerEl,
              start: 'top 76%',
              once: true,
            },
          }
        );
      }
    },
    { scope: footerRef, dependencies: [] }
  );

  const email = profile.contacts.email;
  const directMailto = `mailto:${email}`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    t.contact.whatsappMessage
  )}`;

  return (
    <footer
      id="contact"
      ref={footerRef}
      aria-labelledby="contact-heading"
      className="relative z-0 w-full overflow-hidden bg-[#0F1D36] text-[#F6F5F0] dark:bg-[#070D19] dark:text-[#F1F5F9]"
    >
      {/* Bespoke Swiss Architectural Horizon Seam (scrubbed across threshold) */}
      <div
        ref={horizonRuleRef}
        aria-hidden="true"
        style={{ transformOrigin: dir === 'rtl' ? 'right' : 'left' }}
        className="h-[2px] w-full bg-accent will-change-transform"
      />

      {/* Parallax Rising Content Monolith */}
      <div
        ref={parallaxBodyRef}
        className="mx-auto flex min-h-[82dvh] w-full max-w-[1600px] flex-col justify-between px-5 pt-20 pb-28 sm:px-8 md:pt-28 lg:px-14 lg:pt-32 lg:pb-12 will-change-transform"
      >
        {/* Top Block: Quiet Eyebrow + Monumental Closing Statement + Original CTA */}
        <div>
          <div
            ref={headerRef}
            className="flex items-center gap-2.5 border-b border-[#F6F5F0]/15 dark:border-[#F1F5F9]/15 pb-5"
          >
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
            <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#F6F5F0]/70 dark:text-[#B3C0D4] tabular-nums">
              {t.contact.sectionIndex} / {t.contact.sectionLabel}
            </span>
          </div>

          <div className="mt-12 md:mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            {/* Monumental Closing Headline (~65%) */}
            <div className="lg:col-span-8">
              <h2
                id="contact-heading"
                ref={headlineRef}
                className={`font-display text-[clamp(2.15rem,5vw,4.35rem)] font-medium tracking-[-0.03em] text-[#F6F5F0] dark:text-[#F1F5F9] ${
                  lang === 'ar' ? 'leading-[1.28]' : 'leading-[1.06]'
                }`}
              >
                {t.contact.headline}
              </h2>
            </div>

            {/* Prominent Original Swiss Wide Architectural Capsule CTA (~35%) — Purely Decorative */}
            <div className="flex lg:col-span-4 lg:justify-end">
              <div
                role="presentation"
                className="group inline-flex min-h-[60px] w-full sm:w-auto cursor-default select-none items-center justify-between gap-6 rounded-full bg-accent px-8 py-4 text-base font-medium tracking-[-0.01em] text-accent-ink transition-[transform,filter] duration-300 ease-out hover:brightness-105 active:scale-96"
              >
                <span>{t.contact.ctaLabel}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 dark:bg-[#0B1324]/15 transition-transform duration-300 ease-out group-hover:scale-105"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`size-4 transition-transform duration-300 ease-out ${
                      dir === 'rtl'
                        ? 'scale-x-[-1] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5'
                        : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                    }`}
                  >
                    <path d="M7 17L17 7" />
                    <path d="M7 7h10v10" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* Direct Action Hairline Buttons (WhatsApp + Direct Mailto Email — Strictly NO Copy) */}
          <div
            ref={ctaWrapRef}
            className="mt-12 md:mt-14 border-t border-[#F6F5F0]/15 dark:border-[#F1F5F9]/15 pt-10"
          >
            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
              {/* Direct WhatsApp with Pre-Filled Localized Message */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[52px] items-center gap-3 rounded-full border border-[#F6F5F0]/22 dark:border-[#F1F5F9]/20 px-6 py-3 text-sm font-medium text-[#F6F5F0] dark:text-[#F1F5F9] transition-colors duration-200 hover:border-accent hover:bg-white/[0.04]"
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                <span>{t.contact.whatsappLabel}</span>
                <span dir="ltr" className="font-mono text-xs text-[#F6F5F0]/75 dark:text-[#B3C0D4] tabular-nums">
                  {WHATSAPP_DISPLAY}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.85"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`size-4 text-accent transition-transform duration-200 ${
                    dir === 'rtl'
                      ? 'scale-x-[-1] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5'
                      : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                  }`}
                >
                  <path d="M7 17L17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </a>

              {/* Direct Mailto Email (Strict NO Copy-to-Clipboard) */}
              <a
                href={directMailto}
                className="group inline-flex min-h-[52px] items-center gap-3 rounded-full border border-[#F6F5F0]/22 dark:border-[#F1F5F9]/20 px-6 py-3 text-sm font-medium text-[#F6F5F0] dark:text-[#F1F5F9] transition-colors duration-200 hover:border-accent hover:bg-white/[0.04]"
              >
                <span dir="ltr" className="font-sans tracking-[-0.005em]">
                  {email}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.85"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`size-4 text-accent transition-transform duration-200 ${
                    dir === 'rtl'
                      ? 'scale-x-[-1] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5'
                      : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                  }`}
                >
                  <path d="M7 17L17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Minimal Bottom Bar: Meta + Local Time on Start, Strictly ONLY Facebook / Instagram / CV on End */}
        <div
          ref={bottomBarRef}
          className="mt-16 md:mt-24 flex flex-col gap-6 border-t border-[#F6F5F0]/15 dark:border-[#F1F5F9]/15 pt-8 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-xs text-[#F6F5F0]/70 dark:text-[#B3C0D4]">
            <span>{t.contact.copyright}</span>
            <span className="inline-flex items-center gap-2 font-mono tabular-nums">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
              <span>{t.contact.localTimeLabel}:</span>
              <span dir="ltr" className="text-[#F6F5F0] dark:text-[#F1F5F9]">
                {tokatTime}
              </span>
            </span>
          </div>

          <nav aria-label={t.contact.socialsHeading}>
            <ul className="flex flex-wrap items-center gap-3 sm:gap-5 text-sm font-medium text-[#F6F5F0] dark:text-[#F1F5F9]">
              <li>
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-link-underline inline-flex min-h-[44px] items-center px-2 transition-colors duration-150 hover:text-accent"
                >
                  {t.contact.facebook}
                </a>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-link-underline inline-flex min-h-[44px] items-center px-2 transition-colors duration-150 hover:text-accent"
                >
                  {t.contact.instagram}
                </a>
              </li>
              <li>
                <a
                  href={CV_PDF_URL}
                  download="Abdullah_Alahmad_CV.pdf"
                  className="nav-link-underline inline-flex min-h-[44px] items-center gap-1.5 px-2 transition-colors duration-150 hover:text-accent"
                >
                  <span>{t.contact.cv}</span>
                  <span aria-hidden="true" className="text-xs text-accent">
                    ↓
                  </span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
