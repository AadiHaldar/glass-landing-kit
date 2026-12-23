'use client';

import React, { useState } from 'react';
import { RangeSlider } from '../../glass/controls/RangeSlider';
import { SpotlightCard } from '../../motion/extras';
import { Section, money, type Head } from '../../sections/Section';

/** Compound growth with monthly deposits. `rate` is the yearly rate in percent, supplied by the business. */
export function GrowthCalculator({ rate, currency = 'USD', disclaimer, ...head }: Head & { rate: number; currency?: string; disclaimer: string }) {
  const [monthly, setMonthly] = useState(200);
  const [years, setYears] = useState(10);
  const r = rate / 100 / 12, n = years * 12;
  const total = r ? monthly * ((Math.pow(1 + r, n) - 1) / r) : monthly * n;
  return (
    <Section {...head}>
      <div className="gl-card gl-narrow gl-calc">
        <RangeSlider label="Every month" min={20} max={2000} step={20} value={monthly} onChange={setMonthly} />
        <RangeSlider label="Years" min={1} max={40} step={1} value={years} onChange={setYears} />
        <p className="gl-calc__big" aria-live="polite">{money(total, currency)}<small> after {years} years at {rate}% a year ({money(monthly * n, currency)} paid in)</small></p>
        <p className="gl-fine">{disclaimer}</p>
      </div>
    </Section>
  );
}

export function RateTable({ columns, rows, note, ...head }: Head & { columns: string[]; rows: string[][]; note?: string }) {
  return (
    <Section {...head}>
      <div className="gl-card gl-table">
        <table>
          <thead><tr>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}</tr>)}</tbody>
        </table>
        {note && <p className="gl-fine">{note}</p>}
      </div>
    </Section>
  );
}

/** List only protections and certifications the business really holds. */
export function TrustList({ items, ...head }: Head & { items: { title: string; text: string }[] }) {
  return (
    <Section {...head}>
      <div className="gl-grid">{items.map((i) => <SpotlightCard key={i.title} className="gl-card"><h3>{i.title}</h3><p>{i.text}</p></SpotlightCard>)}</div>
    </Section>
  );
}
