import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useGSAP } from '@gsap/react';
import { useLanguage } from '../context/LanguageContext';

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin);

export function About() {
  const { lang, dir, t, profile } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const bodyColRef = useRef<HTMLDivElement | null>(null);

  const arrowSlotRef = useRef<HTMLSpanElement | null>(null);
  const arrowRef = useRef<HTMLSpanElement | null>(null);
  const targetAnchorRef = useRef<HTMLDivElement | null>(null);
  const arcTweenRef = useRef<gsap.core.Tween | null>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targets = [headerRef.current, headlineRef.current, bodyColRef.current].filter(
        Boolean
      );
      if (targets.length === 0) return;

      if (prefersReduced) {
        gsap.set(targets, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        targets,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    },
    { scope: sectionRef, dependencies: [] }
  );

  const resetArcTween = useCallback(() => {
    if (arcTweenRef.current) {
      arcTweenRef.current.kill();
      arcTweenRef.current = null;
    }
    if (arrowRef.current) {
      gsap.set(arrowRef.current, { x: 0, y: 0, clearProps: 'transform' });
    }
  }, []);

  useEffect(() => {
    resetArcTween();
    const onResize = () => resetArcTween();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      resetArcTween();
    };
  }, [lang, dir, resetArcTween]);

  const handleTriggerEnter = useCallback(() => {
    const arrowEl = arrowRef.current;
    const slotEl = arrowSlotRef.current;
    const targetEl = targetAnchorRef.current;
    const headlineEl = headlineRef.current;
    if (!arrowEl || !slotEl || !targetEl || !headlineEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!arcTweenRef.current) {
      const slotRect = slotEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const headlineRect = headlineEl.getBoundingClientRect();
      const viewportW = document.documentElement.clientWidth;

      const dx =
        dir === 'rtl'
          ? targetRect.right - slotRect.right
          : targetRect.left - slotRect.left;
      const dy = targetRect.top - slotRect.top;

      if (prefersReduced) {
        gsap.set(arrowEl, { x: dx, y: dy });
        return;
      }

      // Bow outward into the open side margin beyond the headline text so the path never crosses text
      let arcOutX: number;
      if (dir === 'rtl') {
        const marginTargetRight = Math.min(viewportW - 12, headlineRect.right + 34);
        arcOutX = marginTargetRight - slotRect.right;
      } else {
        const marginTargetLeft = Math.max(12, headlineRect.left - 34);
        arcOutX = marginTargetLeft - slotRect.left;
      }

      arcTweenRef.current = gsap.to(arrowEl, {
        motionPath: {
          path: [
            { x: 0, y: 0 },
            { x: arcOutX * 0.86, y: dy * 0.14 },
            { x: arcOutX, y: dy * 0.56 },
            { x: dx, y: dy },
          ],
          curviness: 1.4,
          autoRotate: false,
        },
        duration: 0.72,
        ease: 'power2.inOut',
        paused: true,
      });
    }

    if (prefersReduced) {
      const slotRect = slotEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const dx =
        dir === 'rtl'
          ? targetRect.right - slotRect.right
          : targetRect.left - slotRect.left;
      const dy = targetRect.top - slotRect.top;
      gsap.set(arrowEl, { x: dx, y: dy });
      return;
    }

    arcTweenRef.current.play();
  }, [dir]);

  const handleTriggerLeave = useCallback(() => {
    const arrowEl = arrowRef.current;
    if (!arrowEl) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(arrowEl, { x: 0, y: 0 });
      return;
    }

    arcTweenRef.current?.reverse();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative w-full bg-canvas text-ink"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14 pt-24 pb-24 md:pt-32 md:pb-32 lg:pt-40 lg:pb-40">
        {/* Quiet Section Header + Accent Arrow + 1px Full-Width Hairline Rule */}
        <div ref={headerRef} className="border-b border-ink/15 pb-3">
          <button
            type="button"
            onMouseEnter={handleTriggerEnter}
            onMouseLeave={handleTriggerLeave}
            onFocus={handleTriggerEnter}
            onBlur={handleTriggerLeave}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 py-1 text-start focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
            <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted tabular-nums">
              {t.about.sectionIndex} / {t.about.sectionLabel}
            </span>
            <span
              ref={arrowSlotRef}
              aria-hidden="true"
              className="relative ms-1 inline-flex size-5 shrink-0 items-center justify-center"
            >
              <span
                ref={arrowRef}
                className="relative z-30 inline-flex size-[19px] items-center justify-center will-change-transform"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`size-[19px] text-accent ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                >
                  <path d="M7 17L17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </span>
            </span>
          </button>
        </div>

        {/* Asymmetric 2-Column Editorial Block */}
        <div className="mt-12 md:mt-16 lg:mt-20 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Start Column (~60%): Calm Editorial Statement + Settled Arrow Target Below */}
          <div className="lg:col-span-7">
            <h2
              id="about-heading"
              ref={headlineRef}
              className={`font-display text-[clamp(1.75rem,3.3vw,3rem)] font-medium tracking-[-0.025em] text-ink ${
                lang === 'ar' ? 'leading-[1.4]' : 'leading-[1.16]'
              }`}
            >
              {t.about.headline}
            </h2>
            {/* Pure spatial anchor below the headline (no border, no line, no box) */}
            <div ref={targetAnchorRef} aria-hidden="true" className="mt-6 h-5 w-5" />
          </div>

          {/* End Column (~35% with 1-col editorial gutter): Supporting Copy + Architectural Link */}
          <div
            ref={bodyColRef}
            className="flex flex-col gap-10 lg:col-span-4 lg:col-start-9"
          >
            <p
              className={`text-[15px] md:text-base text-ink-muted ${
                lang === 'ar' ? 'leading-[1.85]' : 'leading-[1.68]'
              }`}
            >
              {t.about.paragraph}
            </p>

            {/* Full-Width Swiss Editorial Action Link */}
            <a
              href={`mailto:${profile.contacts.email}`}
              className="group relative flex min-h-[52px] w-full items-center justify-between border-b border-ink/20 py-3.5 text-[15px] font-medium tracking-[-0.01em] text-ink transition-colors duration-200 hover:text-ink"
            >
              <span>{t.about.ctaLabel}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`size-5 shrink-0 text-accent transition-transform duration-300 ease-out ${
                  dir === 'rtl'
                    ? 'scale-x-[-1] group-hover:-translate-x-1 group-hover:-translate-y-1'
                    : 'group-hover:translate-x-1 group-hover:-translate-y-1'
                }`}
              >
                <path d="M7 17L17 7" />
                <path d="M7 7h10v10" />
              </svg>

              {/* 1.5px Swiss Vermilion hairline sweep on hover */}
              <span
                aria-hidden="true"
                style={{ transformOrigin: dir === 'rtl' ? 'right' : 'left' }}
                className="pointer-events-none absolute inset-x-0 -bottom-px h-[1.5px] scale-x-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
