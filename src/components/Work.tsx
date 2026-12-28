import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useLanguage } from '../context/LanguageContext';
import { WORK_PROJECTS } from '../data/projects';
import type { WorkProject } from '../types/content';
import { ProjectModal } from './ProjectModal';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface WorkProps {
  onModalOpenChange?: (open: boolean) => void;
}

const INITIAL_PROJECTS = WORK_PROJECTS.slice(0, 3);
const EXTRA_PROJECTS = WORK_PROJECTS.slice(3);

export function Work({ onModalOpenChange }: WorkProps) {
  const { lang, dir, t } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const extraWrapRef = useRef<HTMLDivElement | null>(null);
  const dockedPanelRef = useRef<HTMLDivElement | null>(null);
  const revealWrapRef = useRef<HTMLDivElement | null>(null);
  const revealImgRef = useRef<HTMLImageElement | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const expandTweenRef = useRef<gsap.core.Tween | null>(null);

  const [expanded, setExpanded] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [panelState, setPanelState] = useState<{
    base: WorkProject;
    current: WorkProject;
    switchCount: number;
  }>({
    base: WORK_PROJECTS[0],
    current: WORK_PROJECTS[0],
    switchCount: 0,
  });
  const [selectedProject, setSelectedProject] = useState<WorkProject | null>(null);

  const hasMore = EXTRA_PROJECTS.length > 0;

  // Preload project preview WebPs on mount so hover and curtain transitions stay instant
  useEffect(() => {
    WORK_PROJECTS.forEach((p) => {
      const pre = new Image();
      pre.src = p.imageSrc;
    });
  }, []);

  // Quiet ScrollTrigger entrance for section header and list
  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targets = [headerRef.current, listRef.current].filter(Boolean);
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
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    },
    { scope: sectionRef, dependencies: [] }
  );

  // Slower, fluid "Pull-Down / Pull-Up" GSAP height: 0 <-> auto accordion for extra rows
  const didAccordionMountRef = useRef(false);
  useEffect(() => {
    const wrap = extraWrapRef.current;
    if (!wrap) return;
    const extraRows = wrap.querySelectorAll('.work-extra-row');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    expandTweenRef.current?.kill();

    if (!didAccordionMountRef.current) {
      didAccordionMountRef.current = true;
      gsap.set(wrap, { height: 0 });
      if (extraRows.length > 0) {
        gsap.set(extraRows, { opacity: 0, y: 14 });
      }
      return;
    }

    if (prefersReduced) {
      gsap.set(wrap, { height: expanded ? 'auto' : 0 });
      if (extraRows.length > 0) {
        gsap.set(extraRows, { opacity: expanded ? 1 : 0, y: 0 });
      }
      ScrollTrigger.refresh();
      return;
    }

    if (expanded) {
      // Pull-down: smoothly glide extra container from 0 -> auto (0.95s, power3.inOut)
      expandTweenRef.current = gsap.to(wrap, {
        height: 'auto',
        duration: 0.95,
        ease: 'power3.inOut',
        onComplete: () => {
          ScrollTrigger.refresh();
        },
      });
      if (extraRows.length > 0) {
        gsap.fromTo(
          extraRows,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.62,
            stagger: 0.08,
            delay: 0.12,
            ease: 'power2.out',
            overwrite: true,
          }
        );
      }
    } else {
      // Pull-up: smoothly collapse extra container auto -> 0 (0.85s, power3.inOut)
      if (extraRows.length > 0) {
        gsap.to(extraRows, {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.in',
          overwrite: true,
        });
      }
      expandTweenRef.current = gsap.to(wrap, {
        height: 0,
        duration: 0.85,
        ease: 'power3.inOut',
        onComplete: () => {
          ScrollTrigger.refresh();
        },
      });
    }
  }, [expanded]);

  // Show / hide the fixed Edge-Docked Architectural Preview Panel cleanly
  const didPanelMountRef = useRef(false);
  useEffect(() => {
    const panel = dockedPanelRef.current;
    if (!panel) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!didPanelMountRef.current) {
      didPanelMountRef.current = true;
      gsap.set(panel, { opacity: 0, y: 24, scale: 0.97, visibility: 'hidden' });
      return;
    }

    if (hoveredIdx !== null) {
      if (prefersReduced) {
        gsap.set(panel, { visibility: 'visible', opacity: 1, y: 0, scale: 1 });
      } else {
        gsap.set(panel, { visibility: 'visible' });
        gsap.to(panel, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.36,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    } else if (prefersReduced) {
      gsap.set(panel, { opacity: 0, y: 20, scale: 0.97, visibility: 'hidden' });
    } else {
      gsap.to(panel, {
        opacity: 0,
        y: 24,
        scale: 0.97,
        duration: 0.25,
        ease: 'power2.in',
        overwrite: 'auto',
        onComplete: () => {
          gsap.set(panel, { visibility: 'hidden' });
        },
      });
    }
  }, [hoveredIdx !== null]);

  // Smooth GSAP curtain clip-path reveal + image settle (1.06 -> 1.00) on project switch
  useEffect(() => {
    if (panelState.switchCount === 0) return;
    const wrap = revealWrapRef.current;
    const img = revealImgRef.current;
    if (!wrap || !img) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      gsap.set(wrap, { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.set(img, { scale: 1 });
      return;
    }

    gsap.fromTo(
      wrap,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.48, ease: 'power3.out', overwrite: true }
    );
    gsap.fromTo(
      img,
      { scale: 1.06 },
      { scale: 1, duration: 0.56, ease: 'power3.out', overwrite: true }
    );
  }, [panelState]);

  const handleRowActivate = useCallback((idx: number) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(min-width: 1024px)').matches) {
      return;
    }
    const nextProject = WORK_PROJECTS[idx];
    if (!nextProject) return;

    setHoveredIdx((prevIdx) => {
      if (prevIdx !== idx) {
        setPanelState((prevPanel) => ({
          base: prevPanel.current,
          current: nextProject,
          switchCount: prevPanel.switchCount + 1,
        }));
      }
      return idx;
    });
  }, []);

  const handleListMouseLeave = useCallback(() => {
    setHoveredIdx(null);
  }, []);

  const handleListBlur = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setHoveredIdx(null);
    }
  }, []);

  const handleOpenProject = useCallback(
    (project: WorkProject, buttonEl: HTMLButtonElement | null) => {
      openerRef.current = buttonEl;
      setHoveredIdx(null);
      setSelectedProject(project);
      onModalOpenChange?.(true);
    },
    [onModalOpenChange]
  );

  const handleCloseCaseStudy = useCallback(() => {
    setSelectedProject(null);
    onModalOpenChange?.(false);
    requestAnimationFrame(() => {
      openerRef.current?.focus();
    });
  }, [onModalOpenChange]);

  const handleToggleExpand = useCallback(() => {
    setExpanded((prev) => {
      const next = !prev;
      if (!next && hoveredIdx !== null && hoveredIdx >= 3) {
        setHoveredIdx(null);
      }
      return next;
    });
  }, [hoveredIdx]);

  const renderProjectRow = (project: WorkProject, idx: number, isExtra: boolean) => {
    const isActive = hoveredIdx === idx;
    const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;
    const interactiveTabIndex = isExtra && !expanded ? -1 : undefined;

    return (
      <div
        key={project.id}
        className={`relative border-b border-ink/15 transition-opacity duration-300 ${
          isExtra ? 'work-extra-row' : ''
        } ${isDimmed ? 'lg:opacity-35' : 'opacity-100'}`}
      >
        {/* Desktop Row (>= 1024px): Full-Width Stationary Architectural List Item */}
        <h3 className="hidden lg:block">
          <button
            type="button"
            tabIndex={interactiveTabIndex}
            onMouseEnter={() => handleRowActivate(idx)}
            onFocus={() => handleRowActivate(idx)}
            onClick={(e) => handleOpenProject(project, e.currentTarget)}
            className="grid w-full cursor-pointer grid-cols-12 items-baseline gap-4 py-9 text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          >
            <span
              className={`col-span-1 text-xs font-medium tracking-[0.12em] tabular-nums transition-colors duration-200 ${
                isActive ? 'text-accent' : 'text-ink-muted'
              }`}
            >
              {project.indexLabel}
            </span>

            <span
              style={{
                transform: isActive
                  ? dir === 'rtl'
                    ? 'translateX(-6px)'
                    : 'translateX(6px)'
                  : 'translateX(0px)',
              }}
              className={`col-span-6 font-display text-[clamp(1.35rem,2.1vw,1.95rem)] font-medium tracking-[-0.02em] text-ink transition-transform duration-300 ease-out ${
                lang === 'ar' ? 'leading-[1.35]' : 'leading-[1.15]'
              }`}
            >
              {project.title[lang]}
            </span>

            <span className="col-span-4 text-sm text-ink-muted tabular-nums">
              {project.role[lang]} · {project.year}
            </span>

            <span className="col-span-1 flex justify-end">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`size-5 shrink-0 transition-colors duration-200 ${
                  isActive ? 'text-accent' : 'text-ink-muted'
                } ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
              >
                <path d="M7 17L17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </span>
          </button>
        </h3>

        {/* Desktop 1.5px Accent Bottom Border Sweep */}
        <span
          aria-hidden="true"
          style={{ transformOrigin: dir === 'rtl' ? 'right' : 'left' }}
          className={`pointer-events-none hidden lg:block absolute inset-x-0 -bottom-px h-[1.5px] bg-accent transition-transform duration-300 ease-out ${
            isActive ? 'scale-x-100' : 'scale-x-0'
          }`}
        />

        {/* Tablet & Mobile Row (< 1024px): Clean Full-Width Swiss Typographic List Row (Zero Inline Images) */}
        <h3 className="lg:hidden">
          <button
            type="button"
            tabIndex={interactiveTabIndex}
            onClick={(e) => handleOpenProject(project, e.currentTarget)}
            className="group flex min-h-[48px] w-full cursor-pointer flex-col gap-2 py-6 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          >
            <span className="flex w-full items-center justify-between gap-3">
              <span className="flex min-w-0 items-baseline gap-2.5">
                <span className="font-mono text-xs font-medium tracking-[0.12em] text-ink-muted tabular-nums transition-colors duration-150 group-active:text-accent">
                  {project.indexLabel}
                </span>
                <span className="truncate text-xs text-ink-muted tabular-nums">
                  {project.role[lang]} · {project.year}
                </span>
              </span>

              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`size-4 shrink-0 text-ink-muted transition-colors duration-150 group-active:text-accent ${
                  dir === 'rtl' ? 'scale-x-[-1]' : ''
                }`}
              >
                <path d="M7 17L17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </span>

            <span
              className={`block font-display text-[1.35rem] sm:text-2xl font-medium tracking-[-0.02em] text-ink ${
                lang === 'ar' ? 'leading-[1.35]' : 'leading-[1.18]'
              }`}
            >
              {project.title[lang]}
            </span>
          </button>
        </h3>
      </div>
    );
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="relative min-h-[100dvh] w-full bg-canvas text-ink"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-14 pt-20 pb-28 md:pt-28 md:pb-36 lg:pt-32 lg:pb-44">
        {/* Quiet Section Header + 1px Full-Width Hairline Rule */}
        <div ref={headerRef} className="flex items-center gap-2.5 border-b border-ink/15 pb-5">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
          <h2
            id="work-heading"
            className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted tabular-nums"
          >
            {t.work.sectionIndex} / {t.work.sectionLabel}
          </h2>
        </div>

        {/* Full-Width Project List */}
        <div
          ref={listRef}
          onMouseLeave={handleListMouseLeave}
          onBlur={handleListBlur}
          className="w-full"
        >
          {INITIAL_PROJECTS.map((project, idx) => renderProjectRow(project, idx, false))}

          {/* Collapsible Extra Rows (04–06) with Fluid GSAP Pull-Down / Pull-Up */}
          {hasMore && (
            <div
              ref={extraWrapRef}
              aria-hidden={!expanded}
              style={{ height: 0 }}
              className="overflow-hidden"
            >
              {EXTRA_PROJECTS.map((project, idx) => renderProjectRow(project, idx + 3, true))}
            </div>
          )}
        </div>

        {/* Minimal Expand / Collapse Toggle ("More work ↓" -> Circular "↑" Icon-Only) */}
        {hasMore && (
          <div className="mt-12 md:mt-14 flex justify-center">
            {!expanded ? (
              <button
                type="button"
                onClick={handleToggleExpand}
                className="group inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full border border-ink/20 bg-transparent px-7 text-sm font-medium tracking-[-0.01em] text-ink transition-colors duration-200 hover:border-accent hover:text-accent active:scale-96"
              >
                <span>{t.work.moreWork}</span>
                <span
                  aria-hidden="true"
                  className="text-accent transition-transform duration-200 group-hover:translate-y-0.5"
                >
                  ↓
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleToggleExpand}
                aria-label={t.work.collapseListAria}
                className="group inline-flex size-12 cursor-pointer items-center justify-center rounded-full border border-ink/20 bg-transparent text-ink transition-colors duration-200 hover:border-accent hover:text-accent active:scale-96"
              >
                <span
                  aria-hidden="true"
                  className="text-base leading-none transition-transform duration-200 group-hover:-translate-y-0.5"
                >
                  ↑
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Desktop Edge-Docked Architectural Preview Panel (bottom-end corner, no cursor tracking) */}
      <div
        ref={dockedPanelRef}
        aria-hidden="true"
        style={{ opacity: 0, transform: 'translateY(24px) scale(0.97)', visibility: 'hidden' }}
        className="pointer-events-none fixed bottom-8 end-8 z-30 hidden lg:block w-[430px] max-w-[calc(100vw-4rem)] border border-ink/20 bg-surface"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
          <img
            src={panelState.base.imageSrc}
            alt={panelState.base.imageAlt[lang]}
            width={1280}
            height={800}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div ref={revealWrapRef} className="absolute inset-0 h-full w-full overflow-hidden">
            <img
              ref={revealImgRef}
              src={panelState.current.imageSrc}
              alt={panelState.current.imageAlt[lang]}
              width={1280}
              height={800}
              className="h-full w-full object-cover will-change-transform"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-ink/15 bg-surface px-4 py-3">
          <span className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted tabular-nums">
            {panelState.current.indexLabel} / {panelState.current.role[lang]} ·{' '}
            {panelState.current.year}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-ink">
            <span>{t.work.viewDetails}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`size-3.5 text-accent ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
            >
              <path d="M7 17L17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </span>
        </div>
      </div>

      {/* Full-Screen Editorial Case Study & Curtain Wipe */}
      <ProjectModal
        project={selectedProject}
        onSelectProject={(next) => setSelectedProject(next)}
        onClose={handleCloseCaseStudy}
      />
    </section>
  );
}
