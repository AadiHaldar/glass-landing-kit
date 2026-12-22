'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/* New effects written for this kit. Each is small, holds still under reduced motion, and works without script. */

/**
 * MagneticArea: whatever you wrap leans toward the pointer while it is near, then settles back. Wrap a button or a card.
 * Pointer devices only (touch never sees it). `pull` is how far it may travel, in px.
 */
export function MagneticArea({ children, pull = 10, reach = 90, className = '' }: { children: React.ReactNode; pull?: number; reach?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const loop = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      const d = Math.hypot(dx, dy), near = Math.max(0, 1 - Math.max(0, d - Math.max(b.width, b.height) / 2) / reach);
      tx = (dx / (d || 1)) * pull * near; ty = (dy / (d || 1)) * pull * near;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [pull, reach, reduce]);
  return <span ref={ref} className={`gl-magnet ${className}`}>{children}</span>;
}

/**
 * SpotlightCard: a card with a soft light that follows the pointer across it (and lights the border). The light is
 * a CSS radial gradient placed by two variables, so it costs almost nothing.
 */
export function SpotlightCard({ children, className = '', as: Tag = 'div' }: { children: React.ReactNode; className?: string; as?: 'div' | 'li' | 'article' }) {
  const ref = useRef<HTMLElement | null>(null);
  const C = Tag as React.ElementType;
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - b.left}px`);
    el.style.setProperty('--my', `${e.clientY - b.top}px`);
  };
  return <C ref={ref} className={`gl-spot ${className}`} onPointerMove={move}>{children}</C>;
}

/**
 * Marquee: a row that drifts sideways forever (logos, quotes, tags). Pauses on hover and focus, holds still under
 * reduced motion, and the duplicate copy is hidden from screen readers. `speed` is seconds per loop.
 */
export function Marquee({ children, speed = 40, className = '', label }: { children: React.ReactNode; speed?: number; className?: string; label?: string }) {
  return (
    <div className={`gl-marquee ${className}`} role="group" aria-label={label} style={{ ['--gl-speed' as string]: `${speed}s` }}>
      <div className="gl-marquee__track">
        <div className="gl-marquee__set">{children}</div>
        <div className="gl-marquee__set" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}

/**
 * ScrambleText: when it scrolls into view, the letters flicker through random characters and settle left to right on
 * the real text. The real text is in the markup the whole time (for screen readers, search and no-script).
 */
export function ScrambleText({ text, className = '', as: Tag = 'span', duration = 900 }: { text: string; className?: string; as?: 'span' | 'h1' | 'h2' | 'h3' | 'p'; duration?: number }) {
  const ref = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(text);
  const C = Tag as React.ElementType;
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789#%&*+=?';
    let raf = 0;
    const play = () => {
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min((now - t0) / duration, 1);
        const settled = Math.floor(p * text.length);
        setShown(text.split('').map((ch, i) => (ch === ' ' || i < settled ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''));
        if (p < 1) raf = requestAnimationFrame(step); else setShown(text);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [text, duration, reduce]);
  return (
    <C ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </C>
  );
}

/** ScrollProgress: a thin bar across the top that fills as the page is read. Decorative, so hidden from screen readers. */
export function ScrollProgress({ className = '' }: { className?: string }) {
  const bar = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return <span ref={bar} className={`gl-progress ${className}`} aria-hidden="true" />;
}
