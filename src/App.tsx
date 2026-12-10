import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Work } from './components/Work';
import { Contact } from './components/Contact';

gsap.registerPlugin(ScrollTrigger);

const INTRO_SEEN_KEY = 'portfolio_v2_intro_seen';

function shouldPlayIntroInitially(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '1') return true;
    return !window.sessionStorage.getItem(INTRO_SEEN_KEY);
  } catch {
    return true;
  }
}

function PortfolioShell() {
  const [introActive, setIntroActive] = useState<boolean>(shouldPlayIntroInitially);
  const [heroReady, setHeroReady] = useState<boolean>(() => !shouldPlayIntroInitially());
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const lenisRef = useRef<Lenis | null>(null);

  // Initialize Lenis smooth scroll and sync with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: prefersReduced ? 0 : 1.15,
      smoothWheel: !prefersReduced,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock scrolling while preloader curtain, mobile editorial menu, or case study modal is active
  useEffect(() => {
    const lenis = lenisRef.current;
    if (introActive || modalOpen || menuOpen) {
      document.documentElement.style.overflow = 'hidden';
      lenis?.stop();
    } else {
      document.documentElement.style.overflow = '';
      lenis?.start();
      ScrollTrigger.refresh();
    }
  }, [introActive, modalOpen, menuOpen]);

  const handleStartReveal = useCallback(() => {
    setHeroReady(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setIntroActive(false);
    setHeroReady(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    lenisRef.current?.scrollTo(0, { immediate: true });
    setHeroReady(false);
    setIntroActive(true);
  }, []);

  const handleNavigate = useCallback((targetId: string) => {
    const el = document.querySelector(targetId) as HTMLElement | null;
    if (!el) return;
    if (lenisRef.current) {
      document.documentElement.style.overflow = '';
      lenisRef.current.start();
      lenisRef.current.scrollTo(el);
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      <Preloader
        active={introActive}
        onStartReveal={handleStartReveal}
        onComplete={handleIntroComplete}
      />
      <Navbar
        onNavigate={handleNavigate}
        onReplayIntro={handleReplayIntro}
        isModalOpen={modalOpen}
        onMenuOpenChange={setMenuOpen}
      />
      <main id="main-content">
        <Hero ready={heroReady} />
        <About />
        <Work onModalOpenChange={setModalOpen} />
      </main>
      <Contact />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PortfolioShell />
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
