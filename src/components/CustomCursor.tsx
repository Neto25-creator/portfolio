import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    document.body.classList.add('has-custom-cursor');

    let tx = window.innerWidth * 0.5;
    let ty = window.innerHeight * 0.5;
    let cx = tx;
    let cy = ty;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const labeled = target?.closest('[data-cursor]') as HTMLElement | null;
      if (labeled?.dataset.cursor) {
        setLabel(labeled.dataset.cursor);
        setExpanded(true);
        return;
      }
      setLabel(null);
      setExpanded(Boolean(target?.closest('a, button')));
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseleave', onLeave);
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={cursorRef}
      className="pointer-events-none fixed left-0 top-0 z-[80] -translate-x-1/2 -translate-y-1/2 mix-blend-difference will-change-transform"
    >
      {label ? (
        <div className="border border-white bg-white px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-black">
          {label}
        </div>
      ) : (
        <div
          className={`flex items-center justify-center border border-white transition-all duration-150 ${
            expanded ? 'h-9 w-9 bg-white/15' : 'h-4 w-4 bg-transparent'
          }`}
        >
          <div className="h-[3px] w-[3px] bg-white" />
        </div>
      )}
    </div>
  );
}
