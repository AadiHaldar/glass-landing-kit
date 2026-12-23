'use client';

import React from 'react';
import { Reveal } from '../motion/basics';

/** The frame every section and domain block uses: eyebrow, heading, optional lead, then content. */
export function Section({ eyebrow, title, lead, id, children, className = '' }: { eyebrow?: string; title?: string; lead?: string; id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`gl-sec ${className}`} aria-labelledby={id && title ? `${id}-title` : undefined}>
      <div className="gl-container">
        {(eyebrow || title || lead) && (
          <Reveal>
            <header className="gl-sec__head">
              {eyebrow && <p className="gl-eyebrow">{eyebrow}</p>}
              {title && <h2 id={id ? `${id}-title` : undefined} className="gl-sec__title">{title}</h2>}
              {lead && <p className="gl-sec__lead">{lead}</p>}
            </header>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

export const money = (n: number, currency = 'USD', locale = 'en-US') =>
  new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);

export type Head = { eyebrow?: string; title?: string; lead?: string; id?: string };
