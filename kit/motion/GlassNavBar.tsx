'use client';

import React, { useEffect, useId, useRef, useState } from 'react';

/**
 * The glass behind a floating nav pill. Three levels, picked for the device:
 *   lens  : bends what scrolls under the edges (Chrome and Edge: an SVG displacement map inside backdrop-filter)
 *   frost : blurred glass (Safari, Firefox)
 *   still : a plain, nearly solid bar (slow phones, data saver, reduced transparency, or scrolling that drops frames)
 *
 * Put it as the first child of a `position: relative` nav: it fills the nav and sits behind its content.
 *   <nav className="gl-nav"><GlassNavBar /> ...links... </nav>
 */
type Level = 'lens' | 'frost' | 'still';

const BEZEL = 24;   // px from the edge over which the glass curves
const SCALE = 44;   // feDisplacementMap scale: at the very edge the backdrop shifts by half of this

/** A displacement map for a pill w x h: red = shift across, green = shift down, 128 = none. */
function lensMap(w: number, h: number): string {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (!g) return '';
  const img = g.createImageData(w, h);
  const r = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - Math.min(Math.max(x + 0.5, r), w - r);
      const dy = y + 0.5 - r;
      const len = Math.hypot(dx, dy) || 1;
      const k = Math.max(0, 1 - Math.max(0, r - len) / BEZEL) ** 2;
      const i = (y * w + x) * 4;
      img.data[i] = 128 - (dx / len) * k * 127;
      img.data[i + 1] = 128 - (dy / len) * k * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}

function pickLevel(): Level {
  const nav = navigator as Navigator & { deviceMemory?: number; userAgentData?: unknown; connection?: { saveData?: boolean } };
  const weakPhone = matchMedia('(pointer: coarse)').matches && ((nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4);
  if (weakPhone || nav.connection?.saveData || matchMedia('(prefers-reduced-transparency: reduce)').matches) return 'still';
  return nav.userAgentData ? 'lens' : 'frost';
}

export function GlassNavBar() {
  const el = useRef<HTMLSpanElement | null>(null);
  const filter = 'gl-lens-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [level, setLevel] = useState<Level>('frost');
  const [map, setMap] = useState<{ w: number; h: number; url: string } | null>(null);

  useEffect(() => { setLevel(pickLevel()); }, []);

  useEffect(() => {
    const node = el.current;
    if (level !== 'lens' || !node) return;
    const draw = () => {
      const w = Math.round(node.offsetWidth), h = Math.round(node.offsetHeight);
      if (w && h) setMap((m) => (m && m.w === w && m.h === h ? m : { w, h, url: lensMap(w, h) }));
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(node);
    return () => ro.disconnect();
  }, [level]);

  // watch the first scrolling: if the device cannot keep up (many frames slower than 30 fps), stop the effect
  useEffect(() => {
    if (level === 'still') return;
    let frames = 0, slow = 0, last = 0, until = 0, raf = 0;
    const tick = (now: number) => {
      if (last) { frames++; if (now - last > 34) slow++; }
      last = now;
      if (frames >= 90) {
        window.removeEventListener('scroll', onScroll);
        if (slow > frames * 0.35) setLevel('still');
        raf = 0;
        return;
      }
      if (now < until) raf = requestAnimationFrame(tick);
      else { raf = 0; last = 0; }
    };
    const onScroll = () => { until = performance.now() + 150; if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [level]);

  const lens = level === 'lens' && map?.url;
  return (
    <>
      <span ref={el} className="gl-nav__glass" data-glass={lens ? 'lens' : level === 'lens' ? 'frost' : level} aria-hidden="true" style={lens ? { backdropFilter: `url(#${filter}) blur(10px) saturate(1.6)`, WebkitBackdropFilter: 'blur(10px) saturate(1.6)' } : undefined} />
      {lens && (
        <svg className="gl-nav__defs" width="0" height="0" aria-hidden="true" focusable="false">
          <filter id={filter} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={SCALE} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
    </>
  );
}
