'use client';

import React from 'react';
import { Reveal } from './basics';

/**
 * Brings its children in one after another, `step` ms apart. By default as they scroll into view. Use `onLoad` for
 * anything on the first screen: a scroll trigger never fires for what sits at the very bottom edge, which would leave it
 * hidden until the visitor scrolls.
 */
export function Stagger({ children, step = 90, onLoad = false, className = '', itemClassName = '' }: { children: React.ReactNode; step?: number; onLoad?: boolean; className?: string; itemClassName?: string }) {
  return (
    <div className={className}>
      {React.Children.toArray(children).map((child, i) => onLoad ? (
        <div key={i} className={`gl-rise ${itemClassName}`} style={{ animationDelay: `${i * step}ms` }}>{child}</div>
      ) : (
        <Reveal key={i} delay={i * step} className={itemClassName}>{child}</Reveal>
      ))}
    </div>
  );
}
