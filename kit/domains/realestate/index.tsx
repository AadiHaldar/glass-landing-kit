'use client';

import React, { useState } from 'react';
import { GlassTabs } from '../../glass/glass-tabs';
import { GlassButton } from '../../glass/glass-button';
import { RangeSlider } from '../../glass/controls/RangeSlider';
import { SpotlightCard } from '../../motion/extras';
import { GlassForm } from '../../sections/forms';
import { Section, money, type Head } from '../../sections/Section';

export type Listing = { id: string; title: string; price: number; beds: number; baths: number; area: string; deal: 'Buy' | 'Rent'; image?: string; href: string };

export function ListingGrid({ listings, currency = 'USD', ...head }: Head & { listings: Listing[]; currency?: string }) {
  const [deal, setDeal] = useState('Buy');
  return (
    <Section {...head}>
      <GlassTabs aria-label="Buy or rent" value={deal} onValueChange={setDeal} options={[{ value: 'Buy', label: 'Buy' }, { value: 'Rent', label: 'Rent' }]} />
      <div className="gl-grid gl-grid--top">
        {listings.filter((l) => l.deal === deal).map((l) => (
          <SpotlightCard key={l.id} className="gl-card">
            {l.image ? <img className="gl-card__img" src={l.image} alt={l.title} loading="lazy" /> : <div className="gl-card__img gl-card__img--blank" aria-hidden="true" />}
            <h3>{l.title}</h3><p>{l.beds} bed · {l.baths} bath · {l.area}</p>
            <div className="gl-row gl-row--between"><b>{money(l.price, currency)}{l.deal === 'Rent' && ' / month'}</b><GlassButton size="sm" asChild><a href={l.href}>View</a></GlassButton></div>
          </SpotlightCard>
        ))}
      </div>
    </Section>
  );
}

export function MortgageCalculator({ rate, currency = 'USD', disclaimer, ...head }: Head & { rate: number; currency?: string; disclaimer: string }) {
  const [loan, setLoan] = useState(250000);
  const [years, setYears] = useState(25);
  const r = rate / 100 / 12, n = years * 12;
  const monthly = r ? (loan * r) / (1 - Math.pow(1 + r, -n)) : loan / n;
  return (
    <Section {...head}>
      <div className="gl-card gl-narrow gl-calc">
        <RangeSlider label="Loan amount" min={50000} max={1000000} step={5000} value={loan} onChange={setLoan} />
        <RangeSlider label="Years" min={5} max={35} step={1} value={years} onChange={setYears} />
        <p className="gl-calc__big" aria-live="polite">{money(monthly, currency)}<small> / month on {money(loan, currency)} at {rate}%</small></p>
        <p className="gl-fine">{disclaimer}</p>
      </div>
    </Section>
  );
}

export function ViewingRequest({ onRequest, ...head }: Head & { onRequest: (v: Record<string, string>) => Promise<unknown> }) {
  return (
    <Section {...head}>
      <div className="gl-narrow">
        <GlassForm submitLabel="Request a viewing" onSubmit={onRequest} fields={[
          { name: 'name', label: 'Your name', required: true },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'date', label: 'Preferred day', type: 'date', required: true },
        ]} />
      </div>
    </Section>
  );
}
