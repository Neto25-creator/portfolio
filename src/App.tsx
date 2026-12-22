import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';

import {
  AUTHOR,
  CAPABILITIES,
  MARQUEE_ROW_1,
  MARQUEE_ROW_2,
  ProjectDeviceId,
  PROJECTS,
} from './data/portfolioData';
import { KineticField } from './webgl/KineticField';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ProjectVisual } from './components/ProjectVisuals';
import { MagneticButton } from './components/MagneticButton';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const pageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const webglRef = useRef<KineticField | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Direct DOM refs for 60fps zero-React-rerender continuous updates
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const marqueeRow1Ref = useRef<HTMLDivElement>(null);
  const marqueeRow2Ref = useRef<HTMLDivElement>(null);
  const horizontalTrackRef = useRef<HTMLDivElement>(null);
  const horizontalBarRef = useRef<HTMLDivElement>(null);
  const horizontalCounterRef = useRef<HTMLSpanElement>(null);
  const slideCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [selectedProjectId, setSelectedProjectId] = useState<ProjectDeviceId | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const manifestoWords = useMemo(() => AUTHOR.manifestoText.split(' '), []);
  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId]
  );

  const scrollToTarget = useCallback((target: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration: 1.3,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target });
    } else {
      document.querySelector(target)?.scrollIntoView();
    }
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    webglRef.current?.triggerIntro();
    // Staggered Hero reveal right as the preloader curtain lifts
    gsap.fromTo(
      '.hero-reveal-line',
      { yPercent: 112 },
      {
        yPercent: 0,
        duration: 0.95,
        stagger: 0.09,
        ease: 'power4.out',
        clearProps: 'transform',
      }
    );
    gsap.fromTo(
      '.hero-meta-fade',
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, delay: 0.2, ease: 'power3.out' }
    );
  }, []);

  // Main engine: WebGL KineticField + Lenis + GSAP ScrollTrigger + Velocity Marquee/Skew
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const field = new KineticField(host);
    webglRef.current = field;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    // Velocity & marquee continuous state (Zero-GC, zero setState)
    let latestVelocity = 0;
    let smoothVelocity = 0;
    let marqueeX1 = 0;
    let marqueeX2 = -50;
    let lastClock = performance.now();

    lenis.on('scroll', (e: { scroll: number; limit: number; velocity: number }) => {
      const progress = e.limit > 0 ? Math.max(0, Math.min(1, e.scroll / e.limit)) : 0;
      latestVelocity = e.velocity;
      field.updateScroll(progress, e.velocity);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
      }

      ScrollTrigger.update();
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);

      const now = performance.now();
      const dt = Math.min((now - lastClock) / 1000, 0.05);
      lastClock = now;

      const damp = 1 - Math.pow(1 - 0.1, dt * 60);
      smoothVelocity += (latestVelocity - smoothVelocity) * damp;
      latestVelocity *= Math.pow(0.88, dt * 60);

      // 1. Velocity-reactive Dual Marquee (speeds up and reverses with scroll direction!)
      if (!reducedMotion && marqueeRow1Ref.current && marqueeRow2Ref.current) {
        const dirBoost = smoothVelocity * 0.42;
        marqueeX1 -= (4.2 + dirBoost) * dt;
        marqueeX2 += (3.8 + dirBoost) * dt;

        // Wrap cleanly in [-50%, 0%]
        if (marqueeX1 <= -50) marqueeX1 += 50;
        if (marqueeX1 > 0) marqueeX1 -= 50;
        if (marqueeX2 >= 0) marqueeX2 -= 50;
        if (marqueeX2 < -50) marqueeX2 += 50;

        marqueeRow1Ref.current.style.transform = `translate3d(${marqueeX1}%, 0, 0)`;
        marqueeRow2Ref.current.style.transform = `translate3d(${marqueeX2}%, 0, 0)`;
      }

      // 2. Subtle physical velocity skew on horizontal project cards
      if (!reducedMotion) {
        const skew = Math.max(-5.5, Math.min(5.5, smoothVelocity * 0.11));
        for (let i = 0; i < slideCardRefs.current.length; i++) {
          const card = slideCardRefs.current[i];
          if (card) {
            card.style.transform = `skewX(${-skew}deg)`;
          }
        }
      }
    };

    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // -----------------------------------------------------------------------
    // GSAP SCROLLTRIGGER CHOREOGRAPHY (Scoped + Responsive matchMedia)
    // -----------------------------------------------------------------------
    const ctx = gsap.context(() => {
      // SCENE 1 — Hero kinetic split & solid -> outline crossfade on scroll
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
      heroTl
        .to('.hero-line-1', { xPercent: -15, ease: 'none' }, 0)
        .to('.hero-line-2', { xPercent: 15, ease: 'none' }, 0)
        .to('.hero-solid-layer', { opacity: 0, ease: 'none' }, 0.08)
        .to('.hero-outline-layer', { opacity: 1, ease: 'none' }, 0.08);

      // SCENE 2 — SVG diagonal slash draws itself on scroll
      const svgLine = document.querySelector<SVGPathElement>('.marquee-svg-path');
      if (svgLine) {
        const len = svgLine.getTotalLength();
        gsap.set(svgLine, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(svgLine, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#marquee-section',
            start: 'top 85%',
            end: 'bottom 35%',
            scrub: 0.5,
          },
        });
      }

      const mm = gsap.matchMedia();

      // DESKTOP CHOREOGRAPHY (>= 1024px): Pinned Manifesto + Pinned Horizontal Projects
      mm.add('(min-width: 1024px)', () => {
        // SCENE 3 — Pinned Manifesto word-by-word illumination + 3-speed parallax proof cards
        const aboutTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#sobre',
            start: 'top top',
            end: '+=145%',
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
          },
        });

        aboutTl.to(
          '.manifesto-word',
          {
            opacity: 1,
            stagger: 0.06,
            ease: 'none',
          },
          0
        );

        aboutTl
          .fromTo('.stat-card-0', { y: 110, opacity: 0.25 }, { y: -25, opacity: 1, ease: 'none' }, 0)
          .fromTo('.stat-card-1', { y: 165, opacity: 0.2 }, { y: -10, opacity: 1, ease: 'none' }, 0)
          .fromTo('.stat-card-2', { y: 220, opacity: 0.15 }, { y: 5, opacity: 1, ease: 'none' }, 0);

        // SCENE 4 — Pinned Horizontal Projects Track (Vertical scroll -> Full-screen Horizontal)
        const track = horizontalTrackRef.current;
        if (track) {
          gsap.to(track, {
            xPercent: -((PROJECTS.length - 1) / PROJECTS.length) * 100,
            ease: 'none',
            scrollTrigger: {
              trigger: '#projetos',
              start: 'top top',
              end: '+=270%',
              pin: true,
              scrub: 0.75,
              anticipatePin: 1,
              onUpdate: (self) => {
                if (horizontalBarRef.current) {
                  horizontalBarRef.current.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
                }
                if (horizontalCounterRef.current) {
                  const idx = Math.min(
                    PROJECTS.length,
                    Math.floor(self.progress * PROJECTS.length) + 1
                  );
                  horizontalCounterRef.current.textContent = `0${idx} / 0${PROJECTS.length}`;
                }
              },
            },
          });
        }
      });

      // MOBILE / TABLET (< 1024px): Fluid non-pinned reveals
      mm.add('(max-width: 1023px)', () => {
        gsap.to('.manifesto-word', {
          opacity: 1,
          stagger: 0.03,
          scrollTrigger: {
            trigger: '#sobre',
            start: 'top 75%',
            end: 'center center',
            scrub: 0.5,
          },
        });
      });

      // SCENE 5 — Capabilities rows clip-path entrance
      gsap.fromTo(
        '.capability-row',
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#stack',
            start: 'top 78%',
          },
        }
      );

      // SCENE 6 — Contact entrance
      gsap.fromTo(
        '.contact-reveal',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#contato',
            start: 'top 75%',
          },
        }
      );
    }, pageRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
      field.dispose();
      webglRef.current = null;
    };
  }, []);

  // Pause Lenis scroll while project drawer is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (selectedProjectId) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [selectedProjectId]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(AUTHOR.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${AUTHOR.email}`;
    }
  };

  return (
    <div ref={pageRef} className="relative bg-[#060608] text-white">
      <Preloader onComplete={handlePreloaderComplete} />
      <CustomCursor />

      {/* SINGLE FULL-SCREEN ZERO-GC WEBGL CANVAS (Liquid Sculpture <-> GPU Particles) */}
      <div
        ref={canvasHostRef}
        className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
        aria-hidden="true"
      />

      {/* ADAPTIVE FIXED HEADER — Automatically inverts Black <-> White via mix-blend-difference */}
      <header className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between px-5 py-4 text-white mix-blend-difference md:px-10">
        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          className="flex items-center gap-3 font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.2em]"
        >
          <span className="h-2 w-2 bg-white" />
          <span>{AUTHOR.name}</span>
        </button>

        <nav className="flex items-center gap-4 md:gap-8 font-mono text-[10px] tracking-[0.2em]">
          <button type="button" onClick={() => scrollToTarget('#sobre')} className="hover:opacity-60 transition-opacity">
            01 SOBRE
          </button>
          <button type="button" onClick={() => scrollToTarget('#projetos')} className="hover:opacity-60 transition-opacity">
            02 PROJETOS
          </button>
          <button type="button" onClick={() => scrollToTarget('#stack')} className="hidden sm:inline hover:opacity-60 transition-opacity">
            03 STACK
          </button>
          <button type="button" onClick={() => scrollToTarget('#contato')} className="hover:opacity-60 transition-opacity">
            04 CONTATO
          </button>
        </nav>
      </header>

      {/* ADAPTIVE BOTTOM PROGRESS TELEMETRY (Zero-rerender direct DOM refs) */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-40 mix-blend-difference">
        <div className="flex items-center justify-between px-5 pb-2.5 font-mono text-[10px] tracking-[0.2em] text-white/80 md:px-10">
          <span>FULLSTACK // ML &amp; DADOS</span>
          <span ref={progressTextRef} className="tabular-nums font-semibold text-white">
            00%
          </span>
        </div>
        <div className="h-[2px] w-full bg-white/15">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-white will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* ===================================================================
          SCENE 01 — HERO MONUMENTAL + LIQUID WEBGL SCULPTURE
         =================================================================== */}
      <section
        id="hero"
        className="relative z-10 flex min-h-[108vh] flex-col justify-between px-5 pb-16 pt-24 md:px-10 md:pb-20"
      >
        <div className="hero-meta-fade flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-white/60">
          <span className="border border-white/20 px-3 py-1.5">{AUTHOR.role}</span>
          <span className="hidden md:inline">{AUTHOR.location} // DISPONÍVEL</span>
        </div>

        {/* Monumental Kinetic Split Typography (Solid -> Outline crossfade on scroll) */}
        <div className="my-auto select-none py-8">
          {/* Line 1: ENIO */}
          <div className="overflow-hidden">
            <div className="hero-reveal-line hero-line-1 relative will-change-transform">
              <h1 className="hero-solid-layer font-[family-name:var(--font-display)] text-[clamp(4.4rem,16vw,14.5rem)] font-bold leading-[0.83] tracking-[-0.045em] text-white">
                {AUTHOR.firstName}
              </h1>
              <span
                aria-hidden="true"
                className="hero-outline-layer text-outline-white pointer-events-none absolute inset-0 opacity-0 font-[family-name:var(--font-display)] text-[clamp(4.4rem,16vw,14.5rem)] font-bold leading-[0.83] tracking-[-0.045em]"
              >
                {AUTHOR.firstName}
              </span>
            </div>
          </div>

          {/* Line 2: NETO (right-aligned for architectural tension) */}
          <div className="overflow-hidden text-right">
            <div className="hero-reveal-line hero-line-2 relative inline-block will-change-transform">
              <span className="hero-solid-layer block font-[family-name:var(--font-display)] text-[clamp(4.4rem,16vw,14.5rem)] font-bold leading-[0.83] tracking-[-0.045em] text-white">
                {AUTHOR.lastName}
              </span>
              <span
                aria-hidden="true"
                className="hero-outline-layer text-outline-white pointer-events-none absolute inset-0 opacity-0 font-[family-name:var(--font-display)] text-[clamp(4.4rem,16vw,14.5rem)] font-bold leading-[0.83] tracking-[-0.045em]"
              >
                {AUTHOR.lastName}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-meta-fade flex flex-wrap items-end justify-between gap-6 border-t border-white/15 pt-5">
          <p className="max-w-md text-xs leading-relaxed text-white/70 md:text-sm">
            Engenharia Fullstack, modelos preditivos de Machine Learning e aplicações nativas —
            construídos com precisão matemática e foco em produção.
          </p>

          <button
            type="button"
            onClick={() => scrollToTarget('#sobre')}
            data-cursor="ROLE ↓"
            className="group flex items-center gap-3 border border-white/30 px-4 py-2.5 font-mono text-[10px] tracking-[0.2em] text-white transition-colors hover:border-white hover:bg-white hover:text-black"
          >
            <span>EXPLORAR</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
          </button>
        </div>
      </section>

      {/* ===================================================================
          SCENE 02 — CONTRAST CUT (PURE WHITE) + VELOCITY-REACTIVE MARQUEE + SVG
         =================================================================== */}
      <section
        id="marquee-section"
        className="relative z-20 overflow-hidden border-y border-black/15 bg-[#F5F5F3] py-14 text-[#060608] md:py-20"
      >
        <div className="space-y-4">
          {/* Row 1 */}
          <div className="overflow-hidden whitespace-nowrap">
            <div
              ref={marqueeRow1Ref}
              className="inline-flex items-center will-change-transform"
            >
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center">
                  {MARQUEE_ROW_1.map((item) => (
                    <span
                      key={`${dup}-${item}`}
                      className="mx-6 inline-flex items-center gap-6 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight md:text-7xl"
                    >
                      <span>{item}</span>
                      <span className="h-2.5 w-2.5 bg-[#060608]" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Row 2 (Outline contrast moving opposite direction) */}
          <div className="overflow-hidden whitespace-nowrap">
            <div
              ref={marqueeRow2Ref}
              className="inline-flex items-center will-change-transform"
            >
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center">
                  {MARQUEE_ROW_2.map((item) => (
                    <span
                      key={`${dup}-${item}`}
                      className="text-outline-black mx-6 inline-flex items-center gap-6 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight md:text-7xl"
                    >
                      <span>{item}</span>
                      <span className="h-2.5 w-2.5 border border-[#060608]" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll-drawn diagonal editorial SVG vector */}
        <div className="mt-10 px-5 md:px-10">
          <svg viewBox="0 0 1200 44" className="h-8 w-full text-[#060608]" fill="none">
            <path
              className="marquee-svg-path"
              d="M0 36 L440 36 L474 6 L1200 6"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          <div className="mt-2 flex justify-between font-mono text-[10px] tracking-[0.2em] text-black/60">
            <span>01 // VELOCIDADE ACOPLADA AO SCROLL</span>
            <span>FULLSTACK × MACHINE LEARNING</span>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 03 — ABOUT / PINNED WORD-BY-WORD MANIFESTO + 3-SPEED PARALLAX
         =================================================================== */}
      <section
        id="sobre"
        className="relative z-10 flex min-h-screen items-center px-5 py-24 md:px-10"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Word-by-word scrubbed manifesto */}
          <div className="space-y-8 lg:col-span-7">
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.24em] text-white/55">
              <span className="h-1.5 w-1.5 bg-white" />
              <span>01 // SOBRE &amp; MANIFESTO</span>
            </div>

            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl md:text-5xl lg:text-[3.35rem]">
              {manifestoWords.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="manifesto-word mr-[0.28em] inline-block opacity-15"
                >
                  {word}
                </span>
              ))}
            </h2>

            <div className="flex items-center gap-6 border-t border-white/15 pt-6 font-mono text-[11px] tracking-[0.16em] text-white/60">
              <span>GITHUB.COM/NETO25-CREATOR</span>
              <span className="h-1 w-1 bg-white/40" />
              <span>PYTHON · TYPESCRIPT · RUST</span>
            </div>
          </div>

          {/* Right: 3-speed parallax proof cards */}
          <div className="space-y-4 lg:col-span-5">
            {AUTHOR.stats.map((st, idx) => (
              <div
                key={st.label}
                className={`stat-card-${idx} flex items-center justify-between gap-6 border border-white/20 bg-[#08080B]/90 p-6 transition-colors hover:border-white hover:bg-white hover:text-black group`}
              >
                <div>
                  <div className="font-mono text-[10px] tracking-[0.2em] text-white/50 group-hover:text-black/60">
                    0{idx + 1} // {st.label}
                  </div>
                  <div className="mt-1.5 text-xs text-white/75 group-hover:text-black/80">
                    {st.detail}
                  </div>
                </div>
                <div className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tighter md:text-5xl">
                  {st.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 04 — PROJECTS / PINNED HORIZONTAL FULL-SCREEN RAIL
         =================================================================== */}
      <section
        id="projetos"
        className="relative z-10 overflow-hidden border-t border-white/15 bg-[#07070A]"
      >
        {/* Top rail bar */}
        <div className="flex items-center justify-between border-b border-white/15 px-5 pt-20 pb-4 font-mono text-[10px] tracking-[0.22em] text-white/55 md:px-10">
          <span>02 // PROJETOS SELECIONADOS (TRILHO HORIZONTAL)</span>
          <span ref={horizontalCounterRef} className="font-semibold text-white">
            01 / 0{PROJECTS.length}
          </span>
        </div>

        {/* Horizontal track (300vw on desktop, stacked cleanly on mobile) */}
        <div
          ref={horizontalTrackRef}
          className="flex flex-col lg:w-[300vw] lg:flex-row will-change-transform"
        >
          {PROJECTS.map((project, idx) => (
            <article
              key={project.id}
              className="flex min-h-[calc(100vh-8.5rem)] w-full shrink-0 items-center px-5 py-10 lg:w-screen md:px-10"
            >
              <div
                ref={(el) => {
                  slideCardRefs.current[idx] = el;
                }}
                onClick={() => setSelectedProjectId(project.id)}
                data-cursor="VER PROJETO ↗"
                className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 border border-white/20 bg-[#0A0A0E] p-6 transition-colors hover:border-white/50 lg:grid-cols-12 md:p-10 will-change-transform"
              >
                {/* Left Column: Editorial Info */}
                <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between border-b border-white/15 pb-3">
                      <span className="font-[family-name:var(--font-display)] text-5xl font-bold leading-none tracking-tighter text-white/25 md:text-6xl">
                        {project.index}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.18em] text-white/60">
                        {project.category}
                      </span>
                    </div>

                    <h3 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-[0.95] tracking-tight text-white md:text-5xl">
                      {project.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-white/75">{project.summary}</p>
                  </div>

                  {/* Metrics + Actions */}
                  <div className="space-y-5">
                    <div className="grid grid-cols-3 border border-white/15">
                      {project.metrics.map((m, mi) => (
                        <div
                          key={m.label}
                          className={`p-3 ${mi < 2 ? 'border-r border-white/15' : ''}`}
                        >
                          <div className="font-mono text-[8px] tracking-[0.14em] text-white/45">
                            {m.label}
                          </div>
                          <div className="mt-1 font-mono text-xs font-semibold text-white">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProjectId(project.id);
                        }}
                        className="flex flex-1 items-center justify-center gap-2 border border-white bg-white px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] text-black transition-colors hover:bg-transparent hover:text-white"
                      >
                        <span>DETALHES TÉCNICOS</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center justify-center gap-2 border border-white/25 px-5 py-3 font-mono text-[11px] tracking-[0.16em] text-white transition-colors hover:border-white hover:bg-white hover:text-black"
                      >
                        <Github className="h-4 w-4" />
                        <span>GITHUB</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: Live Project Visualization */}
                <div className="lg:col-span-7">
                  <ProjectVisual id={project.id} />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom horizontal progress indicator (desktop) */}
        <div className="hidden lg:block px-10 pb-8">
          <div className="h-[2px] w-full bg-white/15">
            <div
              ref={horizontalBarRef}
              className="h-full w-full origin-left bg-white will-change-transform"
              style={{ transform: 'scaleX(0.05)' }}
            />
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 05 — SECOND CONTRAST CUT (PURE WHITE) + EXPLOSIVE HOVER STACK
         =================================================================== */}
      <section
        id="stack"
        className="relative z-20 bg-[#F5F5F3] px-5 py-24 text-[#060608] md:px-10 md:py-32"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-black/20 pb-6">
            <div>
              <div className="font-mono text-[10px] tracking-[0.22em] text-black/55">
                03 // CAPACIDADES &amp; STACK
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold leading-[0.92] tracking-tight md:text-6xl">
                ENGENHARIA COMPLETA.
              </h2>
            </div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-black/55">
              PASSE O MOUSE PARA EXPLORAR
            </span>
          </div>

          <div className="divide-y divide-black/20 border-b border-black/20">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.index}
                data-cursor="STACK"
                className="capability-row group relative overflow-hidden py-8 transition-colors duration-300 md:py-10"
              >
                {/* Instant bottom-up black curtain wipe on hover */}
                <div className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-[#060608] transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-y-100" />

                <div className="relative z-10 grid grid-cols-1 items-center gap-6 px-2 transition-colors duration-200 group-hover:text-white md:grid-cols-12 md:px-5">
                  <div className="font-mono text-xs tracking-[0.2em] text-black/45 group-hover:text-white/55 md:col-span-1">
                    {cap.index}
                  </div>

                  <div className="md:col-span-5">
                    <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight transition-transform duration-300 ease-out group-hover:translate-x-3 md:text-4xl">
                      {cap.title}
                    </h3>
                    <p className="mt-2 max-w-md text-xs leading-relaxed text-black/65 group-hover:text-white/75 md:text-sm">
                      {cap.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 md:col-span-5">
                    {cap.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-black/25 px-3 py-1 font-mono text-[10px] tracking-[0.12em] transition-colors group-hover:border-white/35 group-hover:bg-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="hidden justify-end md:col-span-1 md:flex">
                    <ArrowUpRight className="h-6 w-6 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:rotate-12" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          SCENE 06 — MONUMENTAL CONTACT FINALE (WebGL Sculpture Reassembles!)
         =================================================================== */}
      <section
        id="contato"
        className="relative z-10 flex min-h-screen flex-col justify-between px-5 pb-16 pt-28 md:px-10 md:pb-20"
      >
        <div className="contact-reveal flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-white/55">
          <span>04 // CONTATO · PRÓXIMO PROJETO</span>
          <span>{AUTHOR.location}</span>
        </div>

        <div className="my-auto py-12 text-center">
          <h2 className="contact-reveal font-[family-name:var(--font-display)] text-[clamp(3.2rem,10.5vw,9.5rem)] font-bold leading-[0.86] tracking-[-0.04em] text-white">
            VAMOS
            <br />
            <span className="text-outline-white">CONSTRUIR</span>
            <br />
            ALGO.
          </h2>

          <p className="contact-reveal mx-auto mt-6 max-w-lg text-xs leading-relaxed text-white/70 md:text-sm">
            Disponível para projetos Fullstack, pipelines de Machine Learning, sistemas preditivos e
            interfaces interativas de alta performance.
          </p>

          <div className="contact-reveal mt-10 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              onClick={handleCopyEmail}
              cursorText={copiedEmail ? 'COPIADO ✓' : 'COPIAR'}
              className="items-center gap-3 border border-white bg-white px-7 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-black transition-colors hover:bg-transparent hover:text-white"
            >
              <Mail className="h-4 w-4" />
              <span>{copiedEmail ? 'E-MAIL COPIADO ✓' : AUTHOR.email}</span>
              {copiedEmail ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </MagneticButton>

            <MagneticButton
              href={AUTHOR.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              cursorText="ABRIR ↗"
              className="items-center gap-2.5 border border-white/30 bg-[#060608]/80 px-6 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <Github className="h-4 w-4" />
              <span>GITHUB</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              href={AUTHOR.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              cursorText="ABRIR ↗"
              className="items-center gap-2.5 border border-white/30 bg-[#060608]/80 px-6 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <Linkedin className="h-4 w-4" />
              <span>LINKEDIN</span>
            </MagneticButton>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-5 font-mono text-[10px] tracking-[0.2em] text-white/50">
          <span>© {new Date().getFullYear()} {AUTHOR.name}</span>
          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            data-cursor="TOPO ↑"
            className="flex items-center gap-2 text-white/80 transition-colors hover:text-white"
          >
            <span>VOLTAR AO TOPO</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* PROJECT DETAILS DRAWER */}
      <ProjectDrawer project={selectedProject} onClose={() => setSelectedProjectId(null)} />
    </div>
  );
}

export default App;
