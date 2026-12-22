'use client';

import React, { useEffect, useRef } from 'react';

/**
 * "Taken apart": the section pins to the screen and, as you scroll, one stack of glossy isometric slabs comes apart
 * into 3 to 5 pieces. Each piece lifts out of the stack (tumbling a little), lands in its own spot, and gets a numbered
 * title, a line of text and a dotted line back to the middle. Use it to explain how something is made of parts: the
 * steps of a service, the layers of a product, what goes into one order.
 *
 * Scroll position only sets one number per piece (`--k`, 0 to 1). The spots, the tumble and the phone layout (a plain
 * list) are CSS in motion.css. The slabs are drawn in SVG (`IsoSlab`): pick one of the built-in details with `art`, or
 * pass your own node to `art` to draw on the slab's top face (a 100x100 square mapped onto the diamond).
 */

export type SlabKind = 'wave' | 'chip' | 'card' | 'ticket' | 'speaker' | 'chart' | 'lock';
export type ExplodePiece = { title: string; text: string; art?: SlabKind | React.ReactNode; tone?: number };

const TONES = [
  ['#c98bff', '#8a2be2', '#5b13a8'],
  ['#8fb0ff', '#3f6fe0', '#27479a'],
  ['#d9a6ff', '#9b3fe0', '#6a1fae'],
  ['#9bc2ff', '#3a86e8', '#255aa8'],
  ['#e0b3ff', '#a24af0', '#6b22b4'],
];

const DEFAULT_ART: SlabKind[] = ['wave', 'chip', 'card', 'ticket', 'speaker'];

function Detail({ kind }: { kind: SlabKind }) {
  const w = 'rgb(255 255 255 / 0.92)', w2 = 'rgb(255 255 255 / 0.5)';
  switch (kind) {
    case 'wave':
      return <g>{[10, 22, 36, 18, 44, 28, 50, 24, 38, 16, 26, 12].map((h, k) => <rect key={k} x={11 + k * 7} y={50 - h / 2} width="4" height={h} rx="2" fill={w} />)}</g>;
    case 'chip':
      return (
        <g>
          {[0, 1, 2, 3, 4].map((k) => <g key={k}><rect x={32 + k * 9} y="20" width="3" height="10" rx="1" fill={w2} /><rect x={32 + k * 9} y="70" width="3" height="10" rx="1" fill={w2} /><rect x="20" y={32 + k * 9} width="10" height="3" rx="1" fill={w2} /><rect x="70" y={32 + k * 9} width="10" height="3" rx="1" fill={w2} /></g>)}
          <rect x="30" y="30" width="40" height="40" rx="7" fill={w} /><rect x="38" y="38" width="24" height="24" rx="4" fill="rgb(63 111 224 / 0.9)" />
          <path d="M50 41 L52.5 47.5 L59 50 L52.5 52.5 L50 59 L47.5 52.5 L41 50 L47.5 47.5Z" fill={w} />
        </g>
      );
    case 'card':
      return (
        <g>
          <rect x="14" y="22" width="72" height="56" rx="8" fill={w} />
          <circle cx="32" cy="42" r="9" fill="rgb(155 63 224 / 0.85)" /><rect x="46" y="35" width="30" height="5" rx="2.5" fill="rgb(155 63 224 / 0.55)" /><rect x="46" y="45" width="20" height="4" rx="2" fill="rgb(155 63 224 / 0.35)" />
          <rect x="22" y="60" width="56" height="4" rx="2" fill="rgb(155 63 224 / 0.3)" /><rect x="22" y="68" width="40" height="4" rx="2" fill="rgb(155 63 224 / 0.3)" />
        </g>
      );
    case 'ticket':
      return (
        <g>
          <path d="M14 26 H86 V42 a8 8 0 0 0 0 16 V74 H14 V58 a8 8 0 0 0 0 -16 Z" fill={w} />
          <path d="M34 50 L45 61 L67 38" fill="none" stroke="rgb(58 134 232)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M72 30 V70" stroke="rgb(58 134 232 / 0.4)" strokeWidth="2" strokeDasharray="3 4" />
        </g>
      );
    case 'chart':
      return (
        <g>
          <rect x="14" y="22" width="72" height="56" rx="8" fill={w} />
          {[16, 30, 22, 40].map((h, k) => <rect key={k} x={24 + k * 15} y={68 - h} width="9" height={h} rx="2.5" fill={`rgb(155 63 224 / ${0.45 + k * 0.15})`} />)}
        </g>
      );
    case 'lock':
      return (
        <g>
          <path d="M36 46 V38 a14 14 0 0 1 28 0 V46" fill="none" stroke={w} strokeWidth="7" strokeLinecap="round" />
          <rect x="27" y="44" width="46" height="34" rx="8" fill={w} />
          <circle cx="50" cy="59" r="5" fill="rgb(155 63 224 / 0.85)" /><rect x="48" y="61" width="4" height="9" rx="2" fill="rgb(155 63 224 / 0.85)" />
        </g>
      );
    default:
      return (
        <g>
          {[40, 30, 20].map((r, k) => <circle key={k} cx="50" cy="50" r={r} fill="none" stroke={k === 2 ? 'none' : w2} strokeWidth="3" />)}
          <circle cx="50" cy="50" r="13" fill={w} />
          {Array.from({ length: 8 }, (_, k) => <circle key={k} cx={50 + 28 * Math.cos((k * Math.PI) / 4)} cy={50 + 28 * Math.sin((k * Math.PI) / 4)} r="2.6" fill={w} />)}
        </g>
      );
  }
}

/** One isometric slab: a glossy plate with a drawn detail on its top face. `uid` keeps the gradient ids unique. */
export function IsoSlab({ art, tone = 0, uid }: { art: SlabKind | React.ReactNode; tone?: number; uid: string }) {
  const [hi, mid, lo] = TONES[tone % TONES.length];
  return (
    <svg viewBox="0 0 220 150" width="100%" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-top`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hi} /><stop offset="1" stopColor={mid} /></linearGradient>
        <linearGradient id={`${uid}-l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mid} /><stop offset="1" stopColor={lo} /></linearGradient>
        <linearGradient id={`${uid}-r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lo} /><stop offset="1" stopColor={lo} stopOpacity="0.85" /></linearGradient>
        <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.5" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <ellipse cx="110" cy="128" rx="92" ry="20" fill="rgb(40 20 70 / 0.16)" />
      <polygon points="10,62 110,112 110,128 10,78" fill={`url(#${uid}-l)`} />
      <polygon points="110,112 210,62 210,78 110,128" fill={`url(#${uid}-r)`} />
      <polygon points="110,12 210,62 110,112 10,62" fill={`url(#${uid}-top)`} />
      <polygon points="110,12 210,62 110,112 10,62" fill={`url(#${uid}-g)`} />
      <polyline points="10,62 110,112 210,62" fill="none" stroke="rgb(255 255 255 / 0.45)" strokeWidth="1.2" />
      <g transform="translate(110 12) matrix(0.9 0.45 -0.9 0.45 0 0)">{typeof art === 'string' ? <Detail kind={art as SlabKind} /> : art}</g>
    </svg>
  );
}

// where each piece lands, in percent of the stage: x, y, tumble, which side its text sits, and whether the text is above
type Spot = { x: number; y: number; rot: number; side: 'left' | 'right' | 'center'; above: boolean };
const LAYOUTS: Record<number, Spot[]> = {
  3: [{ x: 16, y: 28, rot: -24, side: 'left', above: true }, { x: 84, y: 28, rot: 30, side: 'right', above: true }, { x: 50, y: 74, rot: 20, side: 'center', above: false }],
  4: [{ x: 15, y: 26, rot: -24, side: 'left', above: true }, { x: 85, y: 26, rot: 30, side: 'right', above: true }, { x: 15, y: 66, rot: 38, side: 'left', above: false }, { x: 85, y: 66, rot: -34, side: 'right', above: false }],
  5: [{ x: 15, y: 24, rot: -24, side: 'left', above: true }, { x: 85, y: 24, rot: 30, side: 'right', above: true }, { x: 15, y: 64, rot: 38, side: 'left', above: false }, { x: 85, y: 64, rot: -34, side: 'right', above: false }, { x: 50, y: 82, rot: 20, side: 'center', above: false }],
};

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function ExplodeScroll({ eyebrow, heading, pieces, id = 'explode', scrollHeight = 380 }: { eyebrow?: string; heading: string; pieces: ExplodePiece[]; id?: string; scrollHeight?: number }) {
  const pin = useRef<HTMLDivElement | null>(null);
  const count = Math.min(5, Math.max(3, pieces.length));
  const spots = LAYOUTS[count];
  const list = pieces.slice(0, 5);

  useEffect(() => {
    const el = pin.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-piece]'));
    const lines = Array.from(el.querySelectorAll<SVGLineElement>('[data-piece-line]'));
    const stage = el.querySelector<HTMLElement>('.gl-ex__stage')!;
    const core = el.querySelector<HTMLElement>('.gl-ex__core')!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = reduce ? 1 : Math.min(Math.max(-r.top / Math.max(r.height - window.innerHeight, 1), 0), 1);
      el.style.setProperty('--p', p.toFixed(4));
      const span = 0.34, gap = Math.min(0.075, (0.8 - span) / Math.max(items.length - 1, 1));
      items.forEach((pc, i) => pc.style.setProperty('--k', (reduce ? 1 : ease(Math.min(Math.max((p - 0.08 - i * gap) / span, 0), 1))).toFixed(4)));
      // a line from the middle of the stack to the middle of each piece's slab, in percent of the stage
      const sr = stage.getBoundingClientRect(), cr = core.getBoundingClientRect();
      const pct = (v: number, base: number, size: number) => (((v - base) / size) * 100).toFixed(2);
      const x1 = pct(cr.left + cr.width / 2, sr.left, sr.width), y1 = pct(cr.top + cr.height / 2, sr.top, sr.height);
      items.forEach((pc, i) => {
        const c = (pc.firstElementChild as HTMLElement).getBoundingClientRect(), ln = lines[i];
        ln.setAttribute('x1', x1); ln.setAttribute('y1', y1);
        ln.setAttribute('x2', pct(c.left + c.width / 2, sr.left, sr.width)); ln.setAttribute('y2', pct(c.top + c.height / 2, sr.top, sr.height));
        ln.style.opacity = String(Math.min(Math.max((Number(pc.style.getPropertyValue('--k')) - 0.55) / 0.45, 0), 1));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [count]);

  return (
    <section className="gl-ex" aria-labelledby={`${id}-h`}>
      <div className="gl-ex__pin" ref={pin} style={{ height: `${scrollHeight}svh` }}>
        <div className="gl-ex__sticky">
          <div className="gl-ex__head">
            {eyebrow && <p className="gl-eyebrow">{eyebrow}</p>}
            <h2 id={`${id}-h`} className="gl-ex__h">{heading}</h2>
          </div>

          <div className="gl-ex__stage" style={{ ['--n' as string]: list.length }}>
            <svg className="gl-ex__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {list.map((_, i) => <line key={i} data-piece-line={i} className="gl-ex__line" vectorEffect="non-scaling-stroke" />)}
            </svg>
            <div className="gl-ex__core" aria-hidden="true"><span className="gl-ex__ring" /><span className="gl-ex__ring gl-ex__ring--2" /></div>

            {list.map((pc, i) => {
              const s = spots[Math.min(i, spots.length - 1)];
              return (
                <div
                  key={pc.title}
                  data-piece
                  className={`gl-ex__piece gl-ex__piece--${s.side}${s.above ? ' gl-ex__piece--above' : ''}`}
                  style={{ ['--px' as string]: s.x, ['--py' as string]: s.y, ['--rot' as string]: `${s.rot}deg`, ['--i' as string]: i }}
                >
                  <span className="gl-ex__slab"><IsoSlab uid={`${id}-${i}`} art={pc.art ?? DEFAULT_ART[i % DEFAULT_ART.length]} tone={pc.tone ?? i} /></span>
                  <span className="gl-ex__label">
                    <b><em>{i + 1}</em>{pc.title}</b>
                    <span>{pc.text}</span>
                  </span>
                </div>
              );
            })}
          </div>
          <span aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
