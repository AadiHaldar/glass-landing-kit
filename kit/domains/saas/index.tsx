'use client';

import React, { useState } from 'react';
import { GlassBadge } from '../../glass/glass-badge';
import { GlassButton } from '../../glass/glass-button';
import { RangeSlider } from '../../glass/controls/RangeSlider';
import { Switch } from '../../glass/controls/Switch';
import { SpotlightCard } from '../../motion/extras';
import { Section, money, type Head } from '../../sections/Section';

export function IntegrationGrid({ items, ...head }: Head & { items: { name: string; text: string; connected?: boolean }[] }) {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(items.map((i) => [i.name, !!i.connected])));
  return (
    <Section {...head}>
      <div className="gl-grid">
        {items.map((i) => (
          <SpotlightCard key={i.name} className="gl-card">
            <h3>{i.name}</h3><p>{i.text}</p>
            <Switch label={on[i.name] ? 'On' : 'Off'} checked={on[i.name]} onChange={(v) => setOn((c) => ({ ...c, [i.name]: v }))} />
          </SpotlightCard>
        ))}
      </div>
    </Section>
  );
}

export function UsagePricing({ unit, min, max, step, pricePerUnit, base = 0, currency = 'USD', cta, ...head }: Head & { unit: string; min: number; max: number; step: number; pricePerUnit: number; base?: number; currency?: string; cta: { label: string; href: string } }) {
  const [n, setN] = useState(min);
  return (
    <Section {...head}>
      <div className="gl-card gl-narrow gl-calc">
        <RangeSlider label={unit} min={min} max={max} step={step} value={n} onChange={setN} />
        <p className="gl-calc__big" aria-live="polite">{money(base + n * pricePerUnit, currency)}<small> / month for {n.toLocaleString('en-US')} {unit.toLowerCase()}</small></p>
        <GlassButton material="tinted" className="gl-accent-btn" asChild><a href={cta.href}>{cta.label}</a></GlassButton>
      </div>
    </Section>
  );
}

export function Changelog({ entries, ...head }: Head & { entries: { date: string; title: string; text: string; isNew?: boolean }[] }) {
  return (
    <Section {...head}>
      <ol className="gl-timeline">
        {entries.map((e) => (
          <li key={e.date + e.title}>
            <time>{e.date}</time>
            <div><h3>{e.title} {e.isNew && <span className="gl-inline-badge"><GlassBadge>New</GlassBadge></span>}</h3><p>{e.text}</p></div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
