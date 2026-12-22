'use client';

import React, { useEffect, useMemo, useRef } from 'react';

/**
 * Text that rises in word by word (sliding up out of a blur) as the page scrolls.
 *
 * Put it inside a tall element with `data-gl-pin` that holds a sticky, full-screen child. The element's scroll
 * progress runs from 0 (its top reaches the top of the screen) to 1 (its bottom reaches the bottom), so the words have
 * room to appear while the sticky child stays on screen:
 *
 *   <div data-gl-pin className="gl-pin" style={{ height: '260svh' }}>
 *     <div className="gl-pin__sticky"> <ScrollWords lines={[...]} /> </div>
 *   </div>
 *
 * Every word is in the page from the start (hidden), so nothing reflows while it plays; screen readers get each whole
 * line; under reduced motion everything is shown. `from` and `to` are the part of the scroll (0-1) the reveal uses.
 */

export type WordLine = { as?: 'h1' | 'h2' | 'h3' | 'p'; text: string; className?: string; id?: string; label?: string };

export function ScrollWords({ lines, from = 0.08, to = 0.78 }: { lines: WordLine[]; from?: number; to?: number }) {
  const root = useRef<HTMLDivElement | null>(null);
  const total = useMemo(() => lines.reduce((n, l) => n + l.text.split(' ').length, 0), [lines]);

  useEffect(() => {
    const box = root.current;
    const pin = box?.closest('[data-gl-pin]') as HTMLElement | null;
    if (!box || !pin) return;
    const words = Array.from(box.querySelectorAll<HTMLElement>('[data-w]'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = -1, raf = 0;
    const paint = (n: number) => {
      if (n === shown) return;
      const lo = Math.min(n, shown < 0 ? 0 : shown), hi = Math.max(n, shown < 0 ? words.length : shown);
      for (let i = Math.max(0, lo - 1); i <= Math.min(words.length - 1, hi + 1); i++) words[i].classList.toggle('on', i < n);
      shown = n;
    };
    const update = () => {
      raf = 0;
      if (reduce) { paint(words.length); return; }
      const r = pin.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / Math.max(r.height - window.innerHeight, 1), 0), 1);
      paint(Math.round(Math.min(Math.max((p - from) / (to - from), 0), 1) * words.length));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [from, to, total]);

  return (
    <div ref={root} className="gl-sw">
      {lines.map((l, li) => {
        const Tag = l.as ?? 'p';
        return (
          <Tag key={li} id={l.id} className={l.className} aria-label={l.label ?? l.text}>
            {l.text.split(' ').map((word, wi, all) => (
              <React.Fragment key={wi}>
                <span className="gl-sw__w" data-w="" aria-hidden="true">{word}</span>
                {wi < all.length - 1 ? ' ' : null}
              </React.Fragment>
            ))}
          </Tag>
        );
      })}
    </div>
  );
}
