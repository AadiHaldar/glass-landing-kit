'use client';

import React, { useState } from 'react';
import { GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionTrigger } from '../../glass/glass-accordion';
import { GlassButton } from '../../glass/glass-button';
import { Checkbox } from '../../glass/controls/Checkbox';
import { SpotlightCard } from '../../motion/extras';
import { Section, money, type Head } from '../../sections/Section';

export function Curriculum({ modules, ...head }: Head & { modules: { title: string; lessons: string[] }[] }) {
  return (
    <Section {...head}>
      <GlassAccordion variant="tiles" className="gl-narrow">
        {modules.map((m, i) => (
          <GlassAccordionItem key={m.title} value={String(i)}>
            <GlassAccordionTrigger>{`${i + 1}. ${m.title}`}</GlassAccordionTrigger>
            <GlassAccordionContent><ul className="gl-list">{m.lessons.map((l) => <li key={l}>{l}</li>)}</ul></GlassAccordionContent>
          </GlassAccordionItem>
        ))}
      </GlassAccordion>
    </Section>
  );
}

export function SkillCheck({ skills, lowText, highText, ...head }: Head & { skills: string[]; lowText: string; highText: string }) {
  const [have, setHave] = useState<Record<string, boolean>>({});
  const n = skills.filter((s) => have[s]).length;
  return (
    <Section {...head}>
      <div className="gl-card gl-narrow gl-calc">
        {skills.map((s) => <Checkbox key={s} label={s} checked={!!have[s]} onChange={(v) => setHave((c) => ({ ...c, [s]: v }))} />)}
        <div className="gl-meter" role="progressbar" aria-label="Skills you have" aria-valuemin={0} aria-valuemax={skills.length} aria-valuenow={n}><span style={{ width: `${(n / skills.length) * 100}%` }} /></div>
        <p aria-live="polite">{n < skills.length / 2 ? lowText : highText}</p>
      </div>
    </Section>
  );
}

export function Cohorts({ cohorts, currency = 'USD', ...head }: Head & { currency?: string; cohorts: { name: string; starts: string; length: string; price: number; href: string; full?: boolean }[] }) {
  return (
    <Section {...head}>
      <div className="gl-grid">
        {cohorts.map((c) => (
          <SpotlightCard key={c.name} className="gl-card">
            <h3>{c.name}</h3><p>Starts {c.starts} · {c.length}</p><p className="gl-plan__price">{money(c.price, currency)}</p>
            {c.full ? <p><b>Full</b></p> : <GlassButton asChild><a href={c.href}>Apply</a></GlassButton>}
          </SpotlightCard>
        ))}
      </div>
    </Section>
  );
}
