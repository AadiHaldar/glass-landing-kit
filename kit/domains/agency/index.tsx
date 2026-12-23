'use client';

import React, { useState } from 'react';
import { GlassTabs } from '../../glass/glass-tabs';
import { GlassButton } from '../../glass/glass-button';
import { Checkbox } from '../../glass/controls/Checkbox';
import { Reveal } from '../../motion/basics';
import { Section, money, type Head } from '../../sections/Section';

export function WorkGrid({ projects, ...head }: Head & { projects: { title: string; kind: string; text: string; image?: string; href: string }[] }) {
  const kinds = ['All', ...new Set(projects.map((p) => p.kind))];
  const [kind, setKind] = useState('All');
  return (
    <Section {...head}>
      <GlassTabs aria-label="Kind of work" value={kind} onValueChange={setKind} options={kinds.map((k) => ({ value: k, label: k }))} />
      <div className="gl-work">
        {projects.filter((p) => kind === 'All' || p.kind === kind).map((p) => (
          <a key={p.title} className="gl-work__item" href={p.href}>
            {p.image ? <img src={p.image} alt="" loading="lazy" /> : <span className="gl-card__img--blank" aria-hidden="true" />}
            <span><b>{p.title}</b> {p.text}</span>
          </a>
        ))}
      </div>
    </Section>
  );
}

export function ProcessTimeline({ phases, ...head }: Head & { phases: { when: string; title: string; text: string }[] }) {
  return (
    <Section {...head}>
      <ol className="gl-timeline">
        {phases.map((p, i) => (
          <li key={p.title}><time>{p.when}</time><Reveal delay={i * 80}><h3>{p.title}</h3><p>{p.text}</p></Reveal></li>
        ))}
      </ol>
    </Section>
  );
}

export function ScopeEstimator({ options, currency = 'USD', cta, ...head }: Head & { options: { name: string; from: number }[]; currency?: string; cta: { label: string; href: string } }) {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const total = options.reduce((t, o) => t + (on[o.name] ? o.from : 0), 0);
  return (
    <Section {...head}>
      <div className="gl-card gl-narrow gl-calc">
        {options.map((o) => <Checkbox key={o.name} label={`${o.name} (from ${money(o.from, currency)})`} checked={!!on[o.name]} onChange={(v) => setOn((c) => ({ ...c, [o.name]: v }))} />)}
        <p className="gl-calc__big" aria-live="polite">{total ? `From ${money(total, currency)}` : 'Pick what you need'}<small> · a starting point, not a quote</small></p>
        <GlassButton material="tinted" className="gl-accent-btn" asChild><a href={cta.href}>{cta.label}</a></GlassButton>
      </div>
    </Section>
  );
}
