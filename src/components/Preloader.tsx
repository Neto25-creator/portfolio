import { useEffect, useState } from 'react';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [closing, setClosing] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 950;
    let raf = 0;

    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - raw, 3);
      setPercent(Math.round(eased * 100));

      if (raw < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setClosing(true);
        onComplete();
        window.setTimeout(() => setHidden(true), 680);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex flex-col justify-between bg-[#060608] p-6 md:p-12 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        closing ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-white/55">
        <span>ENIO NETO // PORTFOLIO</span>
        <span>FULLSTACK &amp; MACHINE LEARNING</span>
      </div>

      <div className="space-y-5">
        <div className="flex items-end justify-between border-b border-white/15 pb-4">
          <span className="font-mono text-[11px] tracking-[0.22em] text-white/45">
            INICIALIZANDO EXPERIÊNCIA
          </span>
          <span className="font-[family-name:var(--font-display)] text-7xl font-bold leading-none tracking-tighter tabular-nums md:text-9xl">
            {String(percent).padStart(2, '0')}
            <span className="ml-1 text-2xl text-white/35 md:text-4xl">%</span>
          </span>
        </div>

        <div className="h-[2px] w-full bg-white/15 overflow-hidden">
          <div className="h-full bg-white" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-white/40">
        <span>BRASIL</span>
        <span>60FPS // WEBGL + GSAP</span>
      </div>
    </div>
  );
}
