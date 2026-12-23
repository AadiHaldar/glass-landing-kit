'use client';

import React, { useState } from 'react';
import { GlassButton } from '../glass/glass-button';
import { GlassCard } from '../glass/glass-card';
import { GlassTabs } from '../glass/glass-tabs';
import { GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionTrigger } from '../glass/glass-accordion';
import { CountUp, Reveal } from '../motion/basics';
import { Marquee, MagneticArea, SpotlightCard } from '../motion/extras';
import { Section, money, type Head } from './Section';

type Action = { label: string; href: string };

export function Hero({ title, lead, primary, secondary, children }: { title: string; lead: string; primary: Action; secondary?: Action; children?: React.ReactNode }) {
  return (
    <section className="gl-herob gl-container">
      <h1 className="gl-herob__title">{title}</h1>
      <p className="gl-herob__lead">{lead}</p>
      <div className="gl-row">
        <MagneticArea><GlassButton size="lg" material="tinted" className="gl-accent-btn" asChild><a href={primary.href}>{primary.label}</a></GlassButton></MagneticArea>
        {secondary && <GlassButton size="lg" asChild><a href={secondary.href}>{secondary.label}</a></GlassButton>}
      </div>
      {children}
    </section>
  );
}

export function FeatureGrid({ items, ...head }: Head & { items: { title: string; text: string; icon?: React.ReactNode }[] }) {
  return (
    <Section {...head}>
      <div className="gl-grid">
        {items.map((f, i) => (
          <Reveal key={f.title} delay={i * 60}>
            <SpotlightCard className="gl-card">
              {f.icon && <span className="gl-card__icon" aria-hidden="true">{f.icon}</span>}
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function Stats({ items, ...head }: Head & { items: { value: number; suffix?: string; label: string }[] }) {
  return (
    <Section {...head}>
      <dl className="gl-stats">
        {items.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd><CountUp to={s.value} />{s.suffix}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function Steps({ items, ...head }: Head & { items: { title: string; text: string }[] }) {
  return (
    <Section {...head}>
      <ol className="gl-steps">
        {items.map((s, i) => (
          <li key={s.title}>
            <Reveal delay={i * 90}>
              <span className="gl-steps__n">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export type Plan = { name: string; monthly: number; yearly: number; blurb: string; features: string[]; href: string; cta: string; featured?: boolean };

export function Pricing({ plans, currency = 'USD', ...head }: Head & { plans: Plan[]; currency?: string }) {
  const [cycle, setCycle] = useState('monthly');
  return (
    <Section {...head}>
      <div className="gl-row gl-row--center">
        <GlassTabs aria-label="Billing period" value={cycle} onValueChange={setCycle} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} />
      </div>
      <div className="gl-grid gl-grid--plans">
        {plans.map((p) => (
          <SpotlightCard key={p.name} className={`gl-card gl-plan${p.featured ? ' gl-plan--on' : ''}`}>
            <h3>{p.name}</h3>
            <p className="gl-plan__price">{money(cycle === 'monthly' ? p.monthly : p.yearly, currency)}<small>{cycle === 'monthly' ? ' / month' : ' / year'}</small></p>
            <p>{p.blurb}</p>
            <ul className="gl-list">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <GlassButton material={p.featured ? 'tinted' : undefined} className={p.featured ? 'gl-accent-btn' : ''} asChild><a href={p.href}>{p.cta}</a></GlassButton>
          </SpotlightCard>
        ))}
      </div>
    </Section>
  );
}

/** Only real quotes from real people. If there are none, leave the section out. */
export function Testimonials({ items, ...head }: Head & { items: { quote: string; name: string; role: string }[] }) {
  return (
    <Section {...head}>
      <Marquee label="What people say" speed={50}>
        {items.map((t) => (
          <figure key={t.name} className="gl-card gl-quote">
            <blockquote>{t.quote}</blockquote>
            <figcaption><b>{t.name}</b> {t.role}</figcaption>
          </figure>
        ))}
      </Marquee>
    </Section>
  );
}

export function FAQ({ items, ...head }: Head & { items: { q: string; a: string }[] }) {
  return (
    <Section {...head}>
      <GlassAccordion variant="tiles" className="gl-narrow">
        {items.map((f, i) => (
          <GlassAccordionItem key={f.q} value={String(i)}>
            <GlassAccordionTrigger>{f.q}</GlassAccordionTrigger>
            <GlassAccordionContent>{f.a}</GlassAccordionContent>
          </GlassAccordionItem>
        ))}
      </GlassAccordion>
    </Section>
  );
}

export function CTABanner({ title, lead, action }: { title: string; lead?: string; action: Action }) {
  return (
    <section className="gl-sec gl-container">
      <div className="gl-banner">
        <GlassCard className="gl-banner__glass">
          <h2 className="gl-sec__title">{title}</h2>
          {lead && <p>{lead}</p>}
          <GlassButton size="lg" asChild><a href={action.href}>{action.label}</a></GlassButton>
        </GlassCard>
      </div>
    </section>
  );
}

export function Footer({ brand, columns, note }: { brand: string; columns: { title: string; links: Action[] }[]; note?: string }) {
  return (
    <footer className="gl-foot gl-container">
      <strong>{brand}</strong>
      {columns.map((c) => (
        <nav key={c.title} aria-label={c.title}>
          <h2>{c.title}</h2>
          <ul>{c.links.map((l) => <li key={l.label}><a href={l.href}>{l.label}</a></li>)}</ul>
        </nav>
      ))}
      {note && <p>{note}</p>}
    </footer>
  );
}
