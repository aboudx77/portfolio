import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

interface PreloaderProps {
  active: boolean;
  onStartReveal: () => void;
  onComplete: () => void;
}

interface GreetingItem {
  text: string;
  lang: string;
  dir: 'rtl' | 'ltr';
}

const GREETINGS: GreetingItem[] = [
  { text: 'مرحباً', lang: 'ar', dir: 'rtl' },
  { text: 'Hello', lang: 'en', dir: 'ltr' },
  { text: 'Merhaba', lang: 'tr', dir: 'ltr' },
  { text: 'Ciao', lang: 'it', dir: 'ltr' },
];

/* Storyboard constants (~2.5s total):
 * 0.00s greeting cycle · 1.25s globe zoom + name beat · 1.92s curtain lift
 */
const TIMING = {
  greetingStep: 0.3,
  greetingHold: 0.24,
  globeZoomStart: 1.24,
  globeZoomDuration: 0.72,
  nameInStart: 1.32,
  nameHold: 0.56,
  curtainLiftStart: 1.94,
  curtainLiftDuration: 0.74,
};

export function Preloader({ active, onStartReveal, onComplete }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const curvePathRef = useRef<SVGPathElement | null>(null);
  const globeRef = useRef<SVGSVGElement | null>(null);
  const greetingRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLDivElement | null>(null);
  const meridianRefs = useRef<(SVGPathElement | null)[]>([]);
  const [greetingIdx, setGreetingIdx] = useState(0);

  useGSAP(
    () => {
      if (!active) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        onStartReveal();
        onComplete();
        return;
      }

      setGreetingIdx(0);

      // Gentle horizontal rotation loop on the 3 curved longitude lines
      const phases = { value: 0 };
      const updateMeridians = () => {
        const offsets = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
        meridianRefs.current.forEach((pathEl, idx) => {
          if (!pathEl) return;
          const angle = phases.value + offsets[idx];
          const sinVal = Math.sin(angle);
          const midX = 120 + 96 * sinVal;
          const ctrlX = 2 * midX - 120;
          pathEl.setAttribute('d', `M 120 20 Q ${ctrlX.toFixed(2)} 120 120 220`);
          // Subtle back-face dimming for natural spherical depth while staying ultra-minimal
          const cosVal = Math.cos(angle);
          pathEl.style.opacity = cosVal >= 0 ? '1' : '0.45';
        });
      };
      updateMeridians();

      const globeSpinTween = gsap.to(phases, {
        value: Math.PI * 2,
        duration: 4.5,
        repeat: -1,
        ease: 'none',
        onUpdate: updateMeridians,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          globeSpinTween.kill();
          onComplete();
        },
      });

      tl.addLabel('greetings', 0);

      // Greeting cycle: • مرحباً → • Hello → • Merhaba → • Ciao
      gsap.set(greetingRef.current, { opacity: 1, y: 0 });
      for (let i = 1; i < GREETINGS.length; i++) {
        const at = i * TIMING.greetingStep;
        tl.to(
          greetingRef.current,
          {
            opacity: 0,
            y: -6,
            duration: 0.09,
            ease: 'power2.in',
            onComplete: () => setGreetingIdx(i),
          },
          at - 0.1
        ).fromTo(
          greetingRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.16, ease: 'power3.out', immediateRender: false },
          at
        );
      }

      // Stage 2: Final greeting clears while line-art globe scales (1 -> 3.2) & fades, and name enters
      tl.addLabel('revealName', TIMING.globeZoomStart)
        .to(
          greetingRef.current,
          { opacity: 0, y: -12, duration: 0.22, ease: 'power2.in' },
          'revealName'
        )
        .to(
          globeRef.current,
          {
            scale: 3.2,
            opacity: 0,
            duration: TIMING.globeZoomDuration,
            ease: 'power2.inOut',
          },
          'revealName'
        )
        .fromTo(
          nameRef.current,
          { opacity: 0, y: 14, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.36,
            ease: 'power3.out',
            immediateRender: false,
          },
          TIMING.nameInStart
        );

      // Stage 3: Navy curtain lifts upward smoothly with subtle curved bottom skirt
      tl.addLabel('liftCurtain', TIMING.curtainLiftStart)
        .add(() => onStartReveal(), 'liftCurtain')
        .to(
          nameRef.current,
          { opacity: 0, y: -18, duration: 0.28, ease: 'power2.in' },
          'liftCurtain'
        )
        .to(
          curtainRef.current,
          {
            yPercent: -105,
            duration: TIMING.curtainLiftDuration,
            ease: 'power4.inOut',
          },
          'liftCurtain+=0.05'
        );

      // Subtle flattening of the bottom curve as curtain rises
      if (curvePathRef.current) {
        tl.to(
          curvePathRef.current,
          {
            attr: { d: 'M 0 0 L 1440 0 L 1440 0 Q 720 0 0 0 Z' },
            duration: TIMING.curtainLiftDuration * 0.85,
            ease: 'power3.out',
          },
          'liftCurtain+=0.15'
        );
      }

      return () => {
        globeSpinTween.kill();
        tl.kill();
      };
    },
    { scope: containerRef, dependencies: [active], revertOnUpdate: true }
  );

  if (!active) return null;

  const current = GREETINGS[greetingIdx];

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio introduction"
      className="fixed inset-0 z-50 pointer-events-auto select-none"
    >
      <div
        ref={curtainRef}
        className="relative flex h-full w-full items-center justify-center bg-[#0F1D36] text-[#F6F5F0] will-change-transform"
      >
        {/* Minimalist Wireframe Globe SVG (stroke-width 1px, opacity 0.14) */}
        <svg
          ref={globeRef}
          viewBox="0 0 240 240"
          aria-hidden="true"
          className="pointer-events-none absolute size-[min(70vw,360px)] opacity-[0.14] will-change-transform"
        >
          <defs>
            <clipPath id="preloader-globe-clip">
              <circle cx="120" cy="120" r="100" />
            </clipPath>
          </defs>
          {/* Outer circle */}
          <circle
            cx="120"
            cy="120"
            r="100"
            fill="none"
            stroke="#F6F5F0"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <g clipPath="url(#preloader-globe-clip)">
            {/* 3 latitude lines */}
            <path
              d="M 28 76 Q 120 94 212 76"
              fill="none"
              stroke="#F6F5F0"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="20"
              y1="120"
              x2="220"
              y2="120"
              stroke="#F6F5F0"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M 28 164 Q 120 146 212 164"
              fill="none"
              stroke="#F6F5F0"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            {/* 3 curved longitude lines animating horizontally */}
            {[0, 1, 2].map((idx) => (
              <path
                key={idx}
                ref={(el) => {
                  meridianRefs.current[idx] = el;
                }}
                d="M 120 20 Q 120 120 120 220"
                fill="none"
                stroke="#F6F5F0"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </svg>

        {/* Greeting Sequence */}
        <div
          ref={greetingRef}
          lang={current.lang}
          dir={current.dir}
          className="relative z-10 flex items-center justify-center gap-3.5 px-6 text-center"
        >
          <span
            aria-hidden="true"
            className="inline-block size-2.5 shrink-0 rounded-full bg-accent"
          />
          <span className="font-display text-[clamp(2rem,5vw,3.5rem)] font-medium tracking-[-0.02em] text-[#F6F5F0]">
            {current.text}
          </span>
        </div>

        {/* Final centered identity beat */}
        <div
          ref={nameRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute z-10 flex items-center justify-center px-6 text-center"
        >
          <span className="font-display text-[clamp(1.75rem,4vw,3rem)] font-medium tracking-[-0.022em] text-[#F6F5F0]">
            Abdullah Alahmad
          </span>
        </div>

        {/* Subtle curved bottom skirt matching curtain deep navy */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-[99.5%] left-0 h-[10vh] w-full"
        >
          <path
            ref={curvePathRef}
            d="M 0 0 L 1440 0 L 1440 12 Q 720 110 0 12 Z"
            fill="#0F1D36"
          />
        </svg>
      </div>
    </div>
  );
}
