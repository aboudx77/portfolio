import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useLanguage } from '../context/LanguageContext';
import { WORK_PROJECTS } from '../data/projects';
import type { WorkProject } from '../types/content';

interface ProjectModalProps {
  project: WorkProject | null;
  onSelectProject: (next: WorkProject) => void;
  onClose: () => void;
}

export function ProjectModal({ project, onSelectProject, onClose }: ProjectModalProps) {
  const { lang, dir, t } = useLanguage();
  const [mountedProject, setMountedProject] = useState<WorkProject | null>(null);
  const [curtainMeta, setCurtainMeta] = useState<{ index?: string; title: string }>({
    index: undefined,
    title: '',
  });

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const heroImageRef = useRef<HTMLDivElement | null>(null);
  const backBtnRef = useRef<HTMLButtonElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const curtainTextRef = useRef<HTMLDivElement | null>(null);
  const isTransitioningRef = useRef(false);
  const activeIdRef = useRef<string | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const runCurtainTransition = useCallback(
    (
      meta: { index?: string; title: string },
      onCovered: () => void,
      onRevealed?: () => void,
      holdSeconds = 0.35
    ) => {
      const curtainEl = curtainRef.current;
      const textEl = curtainTextRef.current;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      timelineRef.current?.kill();

      if (prefersReduced || !curtainEl || !textEl) {
        onCovered();
        if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
        isTransitioningRef.current = false;
        onRevealed?.();
        return;
      }

      isTransitioningRef.current = true;
      setCurtainMeta(meta);

      gsap.set(curtainEl, { visibility: 'visible', yPercent: 100 });
      gsap.set(textEl, { opacity: 0, y: 16 });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(curtainEl, { visibility: 'hidden' });
          isTransitioningRef.current = false;
          onRevealed?.();
        },
      });
      timelineRef.current = tl;

      // 1. Curtain sweeps up from bottom -> full screen (0.55s)
      tl.to(curtainEl, { yPercent: 0, duration: 0.55, ease: 'power4.inOut' }, 0)
        // 2. Centered index + title fades/rises in
        .to(textEl, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 0.24)
        // 3. While screen is covered, swap mounted case study & scroll container to top
        .add(() => {
          onCovered();
          requestAnimationFrame(() => {
            if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
            const revealTargets = [heroTitleRef.current, heroImageRef.current].filter(Boolean);
            if (revealTargets.length > 0) {
              gsap.set(revealTargets, { opacity: 0, y: 20 });
            }
          });
        }, 0.56)
        // 4. Hold briefly, fade caption, then sweep curtain upward off-screen (0.6s)
        .to(
          textEl,
          { opacity: 0, y: -12, duration: 0.22, ease: 'power2.in' },
          0.56 + holdSeconds - 0.1
        )
        .to(
          curtainEl,
          { yPercent: -100, duration: 0.6, ease: 'power4.inOut' },
          0.56 + holdSeconds
        )
        // 5. Subtle staggered entrance on hero title + showcase underneath as curtain lifts
        .add(() => {
          const revealTargets = [heroTitleRef.current, heroImageRef.current].filter(Boolean);
          if (revealTargets.length > 0) {
            gsap.to(revealTargets, {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: 'power3.out',
            });
          }
        }, 0.56 + holdSeconds + 0.16);
    },
    []
  );

  // Trigger opening curtain wipe when a project is selected from #work
  useEffect(() => {
    if (!project) return;
    if (activeIdRef.current === project.id) return;
    activeIdRef.current = project.id;

    runCurtainTransition(
      { index: project.indexLabel, title: project.title[lang] },
      () => setMountedProject(project),
      () => {
        requestAnimationFrame(() => backBtnRef.current?.focus());
      },
      0.35
    );
  }, [project, lang, runCurtainTransition]);

  const handleRequestClose = useCallback(() => {
    if (!mountedProject || isTransitioningRef.current) return;
    activeIdRef.current = null;

    runCurtainTransition(
      { title: `${t.work.sectionIndex} / ${t.work.sectionLabel}` },
      () => setMountedProject(null),
      () => onClose(),
      0.28
    );
  }, [mountedProject, onClose, runCurtainTransition, t.work.sectionIndex, t.work.sectionLabel]);

  const handleNextProject = useCallback(() => {
    if (!mountedProject || isTransitioningRef.current) return;
    const currentIdx = WORK_PROJECTS.findIndex((item) => item.id === mountedProject.id);
    const nextProject = WORK_PROJECTS[(currentIdx + 1) % WORK_PROJECTS.length];
    if (!nextProject) return;

    activeIdRef.current = nextProject.id;
    runCurtainTransition(
      { index: nextProject.indexLabel, title: nextProject.title[lang] },
      () => {
        setMountedProject(nextProject);
        onSelectProject(nextProject);
      },
      () => {
        requestAnimationFrame(() => backBtnRef.current?.focus());
      },
      0.35
    );
  }, [lang, mountedProject, onSelectProject, runCurtainTransition]);

  // Escape key closes full-screen case study & lightweight Tab/Shift+Tab focus trap
  useEffect(() => {
    if (!mountedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleRequestClose();
        return;
      }

      if (e.key === 'Tab' && scrollerRef.current) {
        const focusable = Array.from(
          scrollerRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !scrollerRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !scrollerRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mountedProject, handleRequestClose]);

  useLayoutEffect(() => {
    if (curtainRef.current) {
      gsap.set(curtainRef.current, { yPercent: 100, visibility: 'hidden' });
    }
  }, []);

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  const currentIdx = mountedProject
    ? WORK_PROJECTS.findIndex((item) => item.id === mountedProject.id)
    : -1;
  const nextProject =
    currentIdx >= 0 ? WORK_PROJECTS[(currentIdx + 1) % WORK_PROJECTS.length] : null;

  return (
    <>
      {/* Full-Screen Editorial Case Study Scroller */}
      {mountedProject && (
        <div
          ref={scrollerRef}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          tabIndex={-1}
          className="no-scrollbar fixed inset-0 z-[60] h-[100dvh] w-screen overflow-y-auto bg-canvas text-ink outline-none"
        >
          {/* Sticky Minimal Top Bar */}
          <div className="sticky top-0 z-20 border-b border-ink/15 bg-canvas/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 md:h-20 w-full max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:px-14">
              <button
                ref={backBtnRef}
                type="button"
                onClick={handleRequestClose}
                className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium tracking-[-0.005em] text-ink transition-colors duration-150 hover:text-accent active:scale-96"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`size-4 text-accent transition-transform duration-200 ${dir === 'rtl'
                    ? 'scale-x-[-1] group-hover:translate-x-1'
                    : 'group-hover:-translate-x-1'
                    }`}
                >
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
                <span>{t.work.backToWork}</span>
              </button>

              <span className="hidden sm:inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted tabular-nums">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                <span>
                  {mountedProject.indexLabel} · {mountedProject.year}
                </span>
              </span>

              <button
                type="button"
                onClick={handleRequestClose}
                aria-label={t.work.closeModalAria}
                className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/15 text-ink transition-colors duration-150 hover:border-accent hover:text-accent active:scale-96"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                >
                  <path d="M18 6L6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Editorial Content Container */}
          <article className="mx-auto w-full max-w-[1400px] px-5 pt-14 pb-20 sm:px-8 lg:px-14 lg:pt-24 lg:pb-28">
            {/* Editorial Display Header */}
            <header ref={heroTitleRef} className="max-w-4xl">
              <div className="mb-5 flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted tabular-nums">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                <span>
                  {mountedProject.indexLabel} / {mountedProject.role[lang]}
                </span>
              </div>
              <h2
                id="case-study-title"
                className={`font-display text-[clamp(2rem,4.5vw,3.9rem)] font-medium tracking-[-0.028em] text-ink ${lang === 'ar' ? 'leading-[1.32]' : 'leading-[1.08]'
                  }`}
              >
                {mountedProject.title[lang]}
              </h2>
              <p
                className={`mt-6 max-w-2xl text-base md:text-lg text-ink-muted ${lang === 'ar' ? 'leading-[1.85]' : 'leading-[1.65]'
                  }`}
              >
                {mountedProject.summary[lang]}
              </p>
            </header>

            {/* 3-Column Swiss Metadata Grid (1px Top & Bottom Hairlines) */}
            <div className="mt-12 md:mt-16 grid grid-cols-1 gap-8 border-y border-ink/15 py-7 md:grid-cols-12">
              <div className="flex flex-col gap-1.5 md:col-span-4">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                  {t.work.roleLabel}
                </span>
                <span className="text-sm font-medium text-ink">
                  {mountedProject.role[lang]}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                  {t.work.yearLabel}
                </span>
                <span className="text-sm font-medium text-ink tabular-nums">
                  {mountedProject.year}
                </span>
              </div>

              <div className="flex flex-col gap-2.5 md:col-span-6">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                  {t.work.stackLabel}
                </span>
                <div className="flex flex-wrap gap-2">
                  {mountedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-ink/15 bg-surface px-2.5 py-1 text-xs font-medium text-ink/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Full-Width 16:10 Visual Showcase */}
            <div
              ref={heroImageRef}
              className="mt-12 md:mt-16 w-full overflow-hidden border border-ink/15 bg-surface"
            >
              <img
                src={mountedProject.imageSrc}
                alt={mountedProject.imageAlt[lang]}
                width={1280}
                height={800}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            {/* 2-Column Editorial Narrative: Challenge + Solution & Key Highlights */}
            <div className="mt-14 md:mt-20 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col gap-10 lg:col-span-7">
                <div className="flex flex-col gap-3">
                  <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                    {t.work.challengeLabel}
                  </span>
                  <p
                    className={`text-base text-ink/90 ${lang === 'ar' ? 'leading-[1.88]' : 'leading-[1.7]'
                      }`}
                  >
                    {mountedProject.challenge[lang]}
                  </p>
                </div>

                <div className="flex flex-col gap-3 border-t border-ink/15 pt-8">
                  <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                    {t.work.solutionLabel}
                  </span>
                  <p
                    className={`text-base text-ink/90 ${lang === 'ar' ? 'leading-[1.88]' : 'leading-[1.7]'
                      }`}
                  >
                    {mountedProject.solution[lang]}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-10 lg:col-span-4 lg:col-start-9">
                <div className="flex flex-col gap-4">
                  <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                    {t.work.highlightsLabel}
                  </span>
                  <ul className="flex flex-col gap-3.5 border-t border-ink/15 pt-5">
                    {mountedProject.highlights[lang].map((item) => (
                      <li
                        key={item}
                        className="flex items-baseline gap-3 text-sm md:text-[15px] text-ink/90"
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 translate-y-[-1px] rounded-full bg-accent"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Live Deployment Link ONLY when a real non-GitHub live URL exists */}
                {mountedProject.liveUrl && (
                  <div className="pt-2">
                    <a
                      href={mountedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-[48px] items-center gap-3 bg-accent px-6 py-3 text-sm font-medium text-accent-ink transition-opacity duration-150 hover:opacity-90"
                    >
                      <span>{t.work.visitLiveSite}</span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`size-4 shrink-0 transition-transform duration-200 ${dir === 'rtl'
                          ? 'scale-x-[-1] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5'
                          : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                          }`}
                      >
                        <path d="M7 17L17 7" />
                        <path d="M7 7h10v10" />
                      </svg>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </article>

          {/* Bottom Full-Width Next Project Architectural Band */}
          {nextProject && (
            <button
              type="button"
              onClick={handleNextProject}
              className="group w-full cursor-pointer border-t border-ink/15 bg-canvas text-start transition-colors duration-200 hover:bg-surface/60"
            >
              <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-6 px-5 py-14 sm:px-8 md:py-20 lg:px-14">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted tabular-nums">
                    <span className="text-accent">{nextProject.indexLabel}</span>
                    <span>/</span>
                    <span>{t.work.nextProject}</span>
                  </div>
                  <span
                    className={`font-display text-[clamp(1.35rem,3vw,2.5rem)] font-medium tracking-[-0.025em] text-ink transition-colors duration-200 group-hover:text-accent ${lang === 'ar' ? 'leading-[1.35]' : 'leading-[1.14]'
                      }`}
                  >
                    {nextProject.title[lang]}
                  </span>
                </div>

                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`size-7 shrink-0 text-accent transition-transform duration-300 ease-out ${dir === 'rtl'
                    ? 'scale-x-[-1] group-hover:-translate-x-2'
                    : 'group-hover:translate-x-2'
                    }`}
                >
                  <path d="M5 12h14" />
                  <path d="M12 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          )}
        </div>
      )}

      {/* Editorial Navy Transition Curtain (z-[70]) */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-auto fixed inset-0 z-[70] flex h-[100dvh] w-screen items-center justify-center bg-[#0F1D36] px-6 text-center text-[#F6F5F0] dark:bg-[#142038] dark:text-[#F1F5F9]"
      >
        <div ref={curtainTextRef} className="flex max-w-3xl flex-col items-center gap-3">
          {curtainMeta.index && (
            <span className="text-xs font-medium uppercase tracking-[0.18em] text-accent tabular-nums">
              {curtainMeta.index}
            </span>
          )}
          <span
            className={`font-display text-[clamp(1.6rem,3.8vw,3.15rem)] font-medium tracking-[-0.025em] ${lang === 'ar' ? 'leading-[1.35]' : 'leading-[1.15]'
              }`}
          >
            {curtainMeta.title}
          </span>
        </div>
      </div>
    </>
  );
}
