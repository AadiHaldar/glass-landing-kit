'use client';
import React, { useEffect, useRef } from 'react';
import { isSlow } from './PondRipple';

// Pour scroll: scrolling into a section fills it with liquid, waves and all.
// The layer sits above the section's own text and below any form. `children` is a light copy of the text that should
// change colour at the waterline: both are cut by the same wave. Put it as the last child of a `position: relative`
// section that has its normal content before it:
//   <section className="gl-pour-section"> ...content... <PourScroll><h2>Same heading</h2></PourScroll> </section>
// Colours come from CSS variables in motion.css (--gl-pour-1, --gl-pour-2, --gl-pour-ink).
//
// Frames run only while the level is moving or a surface is showing. Slow phones, data saver, reduced motion, or
// frames that cannot keep up leave the section as it is without the liquid.

const STEP = 24; // pixels between points on the surface

export function PourScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layer = ref.current;
    const section = layer?.parentElement;
    if (!layer || !section || isSlow()) return;
    const back = layer.querySelector<HTMLElement>('.gl-pour__back')!;
    const front = layer.querySelector<HTMLElement>('.gl-pour__front')!;

    let raf = 0, last = 0, frames = 0, slow = 0, stopped = false;
    let shown = 0, slosh = 0, scrolled = window.scrollY;

    // 0 as the section's top reaches the foot of the screen, 1 once it is near the top of it
    const target = () => {
      const vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh * 0.9 - section.getBoundingClientRect().top) / (vh * 0.75)));
    };

    const surface = (w: number, h: number, level: number, amp: number, t: number, phase: number) => {
      const points: string[] = [];
      const n = Math.ceil(w / STEP);
      for (let i = 0; i <= n; i++) {
        const x = Math.min(i * STEP, w);
        const y = level + amp * Math.sin(x * 0.0085 + t * 1.9 + phase) + amp * 0.45 * Math.sin(x * 0.021 - t * 2.7 + phase * 2);
        points.push(`${x.toFixed(0)}px ${y.toFixed(1)}px`);
      }
      points.push(`${w}px ${h + 2}px`, `0px ${h + 2}px`);
      return `polygon(${points.join(',')})`;
    };

    const draw = (now: number) => {
      const w = section.clientWidth, h = section.clientHeight;
      const calm = Math.max(0, Math.min(1, shown * 6, (1 - shown) * 6)); // the surface settles when empty or full
      const amp = (13 + slosh) * calm;
      // measured against the screen, so the surface is seen rising: from just below it to just above the section
      const below = window.innerHeight + 40 - section.getBoundingClientRect().top;
      const level = Math.min(h + 40, below * (1 - shown) - 50 * shown);
      const t = now / 1000;
      front.style.clipPath = surface(w, h, level, amp, t, 0);
      back.style.clipPath = surface(w, h, level - 16 * calm, amp * 1.15, t * 0.8, 2.4);
      layer.style.visibility = shown > 0.002 ? 'visible' : 'hidden';
    };

    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      section.removeAttribute('data-pour');
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = last ? (now - last) / 1000 : 1 / 60;
      if (last && dt < 0.25 && frames < 120) { // a longer gap means the tab was away, not that the phone is slow
        frames++;
        if (dt > 0.034) slow++;
        if (frames === 120 && slow > frames * 0.35) { stop(); return; }
      }
      const to = target();
      shown += (to - shown) * (1 - Math.exp(-Math.min(dt, 0.05) * 7)); // the liquid lags the scroll a little
      if (Math.abs(to - shown) < 0.001) shown = to;
      slosh *= Math.exp(-Math.min(dt, 0.05) * 2.2);
      draw(now);
      const box = section.getBoundingClientRect();
      const onScreen = box.bottom > 0 && box.top < window.innerHeight;
      if (shown !== to || (onScreen && shown > 0 && shown < 1)) { last = now; raf = requestAnimationFrame(tick); } else last = 0;
    };

    const wake = () => { if (!stopped && !raf) raf = requestAnimationFrame(tick); };
    const scroll = () => {
      slosh = Math.min(22, slosh + Math.abs(window.scrollY - scrolled) * 0.07); // faster scrolling, bigger waves
      scrolled = window.scrollY;
      wake();
    };
    const resize = () => { if (!stopped) { draw(performance.now()); wake(); } };

    section.setAttribute('data-pour', '');
    shown = target(); // arriving mid-page: start at the right level, no catching up
    const ro = new ResizeObserver(resize);
    ro.observe(section);
    resize();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);

    return () => {
      stop();
      ro.disconnect();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div ref={ref} className="gl-pour" aria-hidden="true">
      <div className="gl-pour__back" />
      <div className="gl-pour__front">
        <div className="gl-container">{children}</div>
      </div>
    </div>
  );
}
