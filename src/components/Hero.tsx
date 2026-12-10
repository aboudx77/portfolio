import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface HeroProps {
  ready: boolean;
}

function WireframeGlobeIcon({
  meridianRefs,
  clipId,
  className,
}: {
  meridianRefs: React.MutableRefObject<(SVGPathElement | null)[]>;
  clipId: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 240"
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="120" cy="120" r="100" />
        </clipPath>
      </defs>
      <circle
        cx="120"
        cy="120"
        r="100"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
      />
      <g clipPath={`url(#${clipId})`}>
        <path
          d="M 28 76 Q 120 94 212 76"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1="20"
          y1="120"
          x2="220"
          y2="120"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 28 164 Q 120 146 212 164"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        {[0, 1, 2].map((idx) => (
          <path
            key={idx}
            ref={(el) => {
              meridianRefs.current[idx] = el;
            }}
            d="M 120 20 Q 120 120 120 220"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  );
}

export function Hero({ ready }: HeroProps) {
  const { lang, dir, t, profile } = useLanguage();
  const { theme } = useTheme();
  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const marqueeTrackBaseRef = useRef<HTMLDivElement | null>(null);
  const marqueeTrackMaskedRef = useRef<HTMLDivElement | null>(null);
  const metaLeftRef = useRef<HTMLDivElement | null>(null);
  const metaRightRef = useRef<HTMLDivElement | null>(null);
  const desktopMeridianRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileMeridianRefs = useRef<(SVGPathElement | null)[]>([]);

  const marqueeName = `${profile.nameLocalized[lang]} –`;
  const baseMarqueeColor = theme === 'light' ? 'text-[#0F1D36]' : 'text-[#F1F5F9]';
  const maskedMarqueeColor = 'text-[#F6F5F0]';

  // Subtle Hero entrance when Preloader completes/skips + gentle wireframe globe rotation
  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Animate minimalist wireframe globe longitudes horizontally
      const phases = { value: 0 };
      const updateAllGlobes = () => {
        const offsets = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
        [desktopMeridianRefs.current, mobileMeridianRefs.current].forEach((group) => {
          group.forEach((pathEl, idx) => {
            if (!pathEl) return;
            const angle = phases.value + offsets[idx];
            const sinVal = Math.sin(angle);
            const midX = 120 + 96 * sinVal;
            const ctrlX = 2 * midX - 120;
            pathEl.setAttribute('d', `M 120 20 Q ${ctrlX.toFixed(2)} 120 120 220`);
            pathEl.style.opacity = Math.cos(angle) >= 0 ? '1' : '0.45';
          });
        });
      };
      updateAllGlobes();

      let globeTween: gsap.core.Tween | null = null;
      if (!prefersReduced) {
        globeTween = gsap.to(phases, {
          value: Math.PI * 2,
          duration: 5.2,
          repeat: -1,
          ease: 'none',
          onUpdate: updateAllGlobes,
        });
      }

      if (ready) {
        if (prefersReduced) {
          gsap.set([portraitWrapRef.current, metaLeftRef.current, metaRightRef.current], {
            opacity: 1,
            y: 0,
            scale: 1,
          });
        } else {
          const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
          tl.fromTo(
            portraitWrapRef.current,
            { opacity: 0, y: 20, scale: 0.985 },
            { opacity: 1, y: 0, scale: 1, duration: 0.72 },
            0
          ).fromTo(
            [metaLeftRef.current, metaRightRef.current],
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.52, stagger: 0.08 },
            0.14
          );
        }
      }

      return () => {
        globeTween?.kill();
      };
    },
    { scope: sectionRef, dependencies: [ready] }
  );

  // Scroll-reactive continuous horizontal marquee (GSAP + ScrollTrigger)
  // Syncs both base and portrait-masked tracks on the exact same tick for zero-seam contrast.
  useGSAP(
    () => {
      const tracks = [marqueeTrackBaseRef.current, marqueeTrackMaskedRef.current].filter(
        Boolean
      ) as HTMLDivElement[];
      if (tracks.length === 0) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        gsap.set(tracks, { xPercent: 0 });
        return;
      }

      const baseSign = dir === 'rtl' ? 1 : -1;
      const baseVelocity = 0.02;
      let currentVelocity = baseVelocity * baseSign;
      let targetDirection = baseSign;
      let velocityBoost = 0;
      let xPct = dir === 'rtl' ? -50 : 0;

      const wrapPct = gsap.utils.wrap(-50, 0);

      const trigger = ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'max',
        onUpdate: (self) => {
          targetDirection = self.direction === -1 ? -baseSign : baseSign;
          const scrollVel = Math.min(Math.abs(self.getVelocity()) / 620, 3.4);
          velocityBoost = Math.max(velocityBoost, scrollVel);
        },
      });

      const onTick = (_time: number, deltaTime: number) => {
        const dtRatio = Math.min(deltaTime / 16.667, 3);
        const targetVel = baseVelocity * (1 + velocityBoost) * targetDirection;

        currentVelocity += (targetVel - currentVelocity) * Math.min(0.11 * dtRatio, 1);
        velocityBoost *= Math.pow(0.92, dtRatio);
        if (velocityBoost < 0.01) velocityBoost = 0;

        xPct = wrapPct(xPct + currentVelocity * dtRatio);
        gsap.set(tracks, { xPercent: xPct });
      };

      gsap.ticker.add(onTick);

      return () => {
        gsap.ticker.remove(onTick);
        trigger.kill();
      };
    },
    { scope: sectionRef, dependencies: [dir, lang, theme], revertOnUpdate: true }
  );

  const renderMarqueeTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    textColorClass: string
  ) => (
    <div
      ref={ref}
      className="flex w-max flex-nowrap items-baseline whitespace-nowrap will-change-transform"
    >
      {[0, 1].map((dupIndex) => (
        <div key={dupIndex} className="flex shrink-0 flex-nowrap items-baseline">
          {[0, 1, 2].map((itemIndex) => (
            <span
              key={itemIndex}
              dir={dir}
              aria-hidden={dupIndex === 1 || itemIndex > 0}
              style={
                theme === 'dark'
                  ? { textShadow: '0 2px 18px rgba(11, 19, 36, 0.32)' }
                  : undefined
              }
              className={`inline-block pe-[0.26em] font-display text-[clamp(4.8rem,18.5vw,6rem)] md:text-[clamp(5.8rem,13.5vw,11.8rem)] font-medium leading-[1.18] tracking-[-0.028em] ${textColorClass}`}
            >
              {marqueeName}
            </span>
          ))}
        </div>
      ))}
    </div>
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label={profile.nameLocalized[lang]}
      className="relative flex h-[100dvh] min-h-[540px] w-full flex-col justify-end overflow-hidden bg-hero [--portrait-h:95dvh] md:[--portrait-h:clamp(440px,min(94dvh,84vw),960px)]"
    >
      {/* Dedicated Mobile (768x1236) & Desktop (1024x851) Dual-Theme Portraits — Mid-Stomach/Belly-Up */}
      <div
        ref={portraitWrapRef}
        style={{ height: 'var(--portrait-h)' }}
        className="pointer-events-none absolute bottom-0 left-1/2 z-10 aspect-[768/1236] md:aspect-[1024/851] -translate-x-1/2 select-none will-change-transform"
      >
        <picture
          className={`portrait-crossfade absolute inset-0 block h-full w-full transition-opacity duration-300 ease-out ${
            theme === 'light' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source media="(min-width: 768px)" srcSet="/portrait-desktop-light.webp" />
          <img
            src="/portrait-mobile-light.webp"
            alt={theme === 'light' ? t.hero.portraitAlt : ''}
            aria-hidden={theme !== 'light'}
            width={1024}
            height={851}
            loading="eager"
            decoding="async"
            className="h-full w-full object-contain object-bottom"
          />
        </picture>
        <picture
          className={`portrait-crossfade absolute inset-0 block h-full w-full transition-opacity duration-300 ease-out ${
            theme === 'dark' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source media="(min-width: 768px)" srcSet="/portrait-desktop-dark.webp" />
          <img
            src="/portrait-mobile-dark.webp"
            alt={theme === 'dark' ? t.hero.portraitAlt : ''}
            aria-hidden={theme !== 'dark'}
            width={1024}
            height={851}
            loading="eager"
            decoding="async"
            className="h-full w-full object-contain object-bottom"
          />
        </picture>
      </div>

      {/* Desktop Flush Edge Location Badge (Left edge in LTR, mirrored to Right edge in RTL) */}
      <div
        ref={metaLeftRef}
        className="pointer-events-auto absolute start-0 top-[44%] z-20 hidden -translate-y-1/2 md:inline-flex items-center gap-4 rounded-e-full bg-[#0F1D36] py-3 ps-8 lg:ps-12 pe-3.5 text-[#F6F5F0] dark:border dark:border-s-0 dark:border-[rgba(241,245,249,0.18)] dark:bg-[#142038] dark:text-[#F1F5F9]"
      >
        <span className="inline-flex items-center gap-2.5 text-sm font-medium leading-tight tracking-[-0.005em] whitespace-nowrap">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
          <span>{t.hero.locationLabel}</span>
        </span>
        <span
          aria-hidden="true"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10"
        >
          <WireframeGlobeIcon
            clipId="desktop-hero-globe-clip"
            meridianRefs={desktopMeridianRefs}
            className="size-6"
          />
        </span>
      </div>

      {/* Desktop Role & Arrow (Opposite Side) */}
      <div
        ref={metaRightRef}
        className="group pointer-events-auto absolute end-8 lg:end-14 top-[42%] z-20 hidden -translate-y-1/2 md:flex flex-col items-start gap-5 lg:gap-6"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-7 text-accent transition-transform duration-200 ease-out ${
            dir === 'rtl'
              ? 'scale-x-[-1] group-hover:-translate-x-0.5 group-hover:translate-y-0.5'
              : 'group-hover:translate-x-0.5 group-hover:translate-y-0.5'
          }`}
        >
          <path d="M7 7l10 10" />
          <path d="M17 7v10H7" />
        </svg>
        <h1 className="font-sans text-[clamp(1.125rem,1.45vw,1.4rem)] font-normal leading-[1.35] tracking-[-0.01em] text-ink">
          <span className="block">{t.hero.roleLine1}</span>
          <span className="block">{t.hero.roleLine2}</span>
        </h1>
      </div>

      {/* Base Marquee Layer (Chest area on Mobile, Lower knit torso on Desktop) */}
      <div
        dir="ltr"
        aria-label={profile.nameLocalized[lang]}
        className="pointer-events-none absolute inset-x-0 bottom-[26dvh] md:bottom-[5dvh] z-20 w-full overflow-x-clip select-none"
      >
        {renderMarqueeTrack(marqueeTrackBaseRef, baseMarqueeColor)}
      </div>

      {/* Light Mode Portrait-Masked Inverse Contrast Marquee Layer (Synced 1:1 with Base Layer) */}
      {theme === 'light' && (
        <div
          dir="ltr"
          aria-hidden="true"
          className="hero-portrait-mask pointer-events-none absolute inset-0 z-[21] w-full overflow-hidden select-none"
        >
          <div className="absolute inset-x-0 bottom-[26dvh] md:bottom-[5dvh] w-full overflow-x-clip">
            {renderMarqueeTrack(marqueeTrackMaskedRef, maskedMarqueeColor)}
          </div>
        </div>
      )}

    {/* Mobile Subtle Dark Bottom Gradient Scrim for clean legibility over both knit sweaters */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[22] h-[26dvh] md:hidden select-none"
      style={{
        background:
          'linear-gradient(to top, rgba(11, 19, 36, 0.78) 0%, rgba(11, 19, 36, 0.36) 55%, rgba(11, 19, 36, 0) 100%)',
      }}
    />

    {/* Mobile Bottom Overlay Info (Arrow + 2-Line Role on start, Rotating 1px Globe on end) */}
    <div className="absolute inset-x-0 bottom-0 z-[25] flex md:hidden items-end justify-between gap-4 px-5 pb-7">
      <div className="flex flex-col items-start gap-4 text-[#F6F5F0]">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-6 text-accent ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
        >
          <path d="M7 7l10 10" />
          <path d="M17 7v10H7" />
        </svg>
        <h1 className="font-sans text-[15px] font-normal leading-[1.35] tracking-[-0.005em] text-[#F6F5F0]">
          <span className="block">{t.hero.roleLine1}</span>
          <span className="block">{t.hero.roleLine2}</span>
        </h1>
      </div>

      <WireframeGlobeIcon
        clipId="mobile-hero-globe-clip"
        meridianRefs={mobileMeridianRefs}
        className="size-[34px] shrink-0 text-[#F6F5F0]/90"
      />
    </div>
  </section>
  );
}
