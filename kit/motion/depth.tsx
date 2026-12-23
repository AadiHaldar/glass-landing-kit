'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * TiltReveal: a panel (a screenshot, a card) that starts leaned back in 3D and stands up flat as it scrolls into view.
 * CSS 3D only. Under reduced motion it is simply flat.
 */
export function TiltReveal({ children, angle = 28, className = '' }: { children: React.ReactNode; angle?: number; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const box = ref.current;
    const inner = box?.firstElementChild as HTMLElement | null;
    if (!box || !inner || reduce) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const p = Math.min(Math.max((window.innerHeight - box.getBoundingClientRect().top) / (window.innerHeight * 0.75), 0), 1);
      const e = 1 - Math.pow(1 - p, 3);
      inner.style.transform = `rotateX(${(angle * (1 - e)).toFixed(2)}deg) scale(${(0.9 + 0.1 * e).toFixed(3)})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); inner.style.transform = ''; };
  }, [angle, reduce]);
  return <div ref={ref} className={`gl-tilt ${className}`}><div className="gl-tilt__inner">{children}</div></div>;
}

/**
 * DotGlobe: a sphere of dots in 3D that turns slowly, speeds up with scrolling and can be dragged with a mouse.
 * Plain 2D canvas. Decorative: put the meaning in text beside it. `color` is any CSS colour.
 */
export function DotGlobe({ color, dots = 900, className = '' }: { color?: string; dots?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext('2d');
    if (!cv || !g) return;
    const paint = color || getComputedStyle(cv).getPropertyValue('--gl-accent').trim() || '#888';
    // Fibonacci sphere: evenly spread points
    const pts = Array.from({ length: dots }, (_, i) => {
      const y = 1 - (i / (dots - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
    });
    let w = 0, raf = 0, spin = 0, speed = 0.003, last = window.scrollY, drag: number | null = null, visible = false;
    const size = () => { const d = Math.min(window.devicePixelRatio || 1, 2); w = cv.clientWidth; cv.width = cv.height = Math.round(w * d); g.setTransform(d, 0, 0, d, 0, 0); };
    const draw = () => {
      g.clearRect(0, 0, w, w);
      g.fillStyle = paint;
      const R = w * 0.46, c = w / 2, cos = Math.cos(spin), sin = Math.sin(spin), tc = Math.cos(0.35), ts = Math.sin(0.35);
      for (const [x, y, z] of pts) {
        const x1 = x * cos + z * sin, z1 = z * cos - x * sin, y1 = y * tc - z1 * ts, z2 = y * ts + z1 * tc;
        g.globalAlpha = 0.15 + 0.85 * ((z2 + 1) / 2);
        g.beginPath(); g.arc(c + x1 * R, c + y1 * R, 0.7 + (z2 + 1) * 0.8, 0, 7); g.fill();
      }
    };
    const loop = () => {
      const s = window.scrollY;
      speed += (0.003 + Math.min(Math.abs(s - last) * 0.0006, 0.04) - speed) * 0.08; last = s;
      if (drag === null) spin += speed;
      draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const down = (e: PointerEvent) => { if (e.pointerType === 'mouse') { drag = e.clientX; cv.setPointerCapture(e.pointerId); } };
    const move = (e: PointerEvent) => { if (drag !== null) { spin += (e.clientX - drag) * 0.008; drag = e.clientX; } };
    const up = () => { drag = null; };
    size(); draw();
    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf && !reduce) raf = requestAnimationFrame(loop); });
    io.observe(cv);
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    return () => { visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); };
  }, [color, dots, reduce]);
  return <canvas ref={ref} className={`gl-globe ${className}`} aria-hidden="true" />;
}
