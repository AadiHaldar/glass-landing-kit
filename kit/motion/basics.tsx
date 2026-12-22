'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';


/**
 * "Built for ___": one word at a time, swapped automatically (the new word rises out of a blur while the old one leaves
 * upward). Pauses on hover and focus, has a visible pause button, holds still under reduced motion, and screen readers
 * get the whole list once instead of a word every two seconds.
 */
export function WordWheel({ lead, words, every = 2200, pauseLabel = 'Pause the list', playLabel = 'Play the list' }: { lead: string; words: string[]; every?: number; pauseLabel?: string; playLabel?: string }) {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [hover, setHover] = useState(false);
  const reduce = useReducedMotion();
  const box = useRef<HTMLParagraphElement | null>(null);
  const seen = useInView(box);
  const running = !held && !hover && !reduce && seen;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), every);
    return () => clearInterval(t);
  }, [running, every, words.length]);

  return (
    <p ref={box} className="gl-wheel" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <span className="gl-sr">{lead} {words.join(', ')}.</span>
      <span aria-hidden="true" className="gl-wheel__lead">{lead}</span>{' '}
      <span aria-hidden="true" className="gl-wheel__slot">
        <span className="gl-wheel__ghost">{words.reduce((a, b) => (b.length > a.length ? b : a), '')}</span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={words[i]}
            className="gl-wheel__word"
            initial={{ opacity: 0, y: '0.6em', filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: '-0.6em', filter: 'blur(8px)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {words[i]}
          </motion.span>
        </AnimatePresence>
      </span>
      {!reduce && (
        <button
          type="button"
          className="gl-wheel__toggle"
          onClick={() => setHeld((h) => !h)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          aria-label={held ? playLabel : pauseLabel}
        >
          {held ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
      )}
    </p>
  );
}

/** Rises into place the first time it scrolls into view. `delay` (ms) staggers siblings. */
export function Reveal({ children, as: Tag = 'div', delay = 0, className = '' }: { children: React.ReactNode; as?: 'div' | 'li' | 'section' | 'figure' | 'p'; delay?: number; className?: string }) {
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const C = Tag as React.ElementType;
  return (
    <C ref={ref} data-gl-reveal="" className={`${inView ? 'is-in ' : ''}${className}`} style={{ ['--d' as string]: `${delay}ms` } as React.CSSProperties}>
      {children}
    </C>
  );
}

/** Counts up to `to` the first time it is seen; shows the final number without script or under reduced motion. */
export function CountUp({ to, className = '', format }: { to: number; className?: string; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });
  const reduce = useReducedMotion();
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, to]);
  return <span ref={ref} className={className}>{format ? format(n) : n}</span>;
}
