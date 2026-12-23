'use client';

import React, { useEffect, useState } from 'react';
import { GlassTabs } from '../../glass/glass-tabs';
import { GlassActionButton } from '../../glass/glass-action-button';
import { GlassSlideToConfirm } from '../../glass/glass-slide-to-confirm';
import { SpotlightCard } from '../../motion/extras';
import { Section, money, type Head } from '../../sections/Section';

export type Product = { id: string; name: string; price: number; category: string; image?: string; note?: string };

export function ProductGrid({ products, currency = 'USD', onAdd, ...head }: Head & { products: Product[]; currency?: string; onAdd: (p: Product) => Promise<unknown> }) {
  const cats = ['All', ...new Set(products.map((p) => p.category))];
  const [cat, setCat] = useState('All');
  return (
    <Section {...head}>
      <GlassTabs aria-label="Category" value={cat} onValueChange={setCat} options={cats.map((c) => ({ value: c, label: c }))} />
      <div className="gl-grid gl-grid--top">
        {products.filter((p) => cat === 'All' || p.category === cat).map((p) => (
          <SpotlightCard key={p.id} className="gl-card">
            {p.image ? <img className="gl-card__img" src={p.image} alt={p.name} loading="lazy" /> : <div className="gl-card__img gl-card__img--blank" aria-hidden="true" />}
            <h3>{p.name}</h3>{p.note && <p>{p.note}</p>}
            <div className="gl-row gl-row--between"><b>{money(p.price, currency)}</b>
              <GlassActionButton size="sm" pendingLabel="Adding" successLabel="Added" onAction={() => onAdd(p)}>Add</GlassActionButton>
            </div>
          </SpotlightCard>
        ))}
      </div>
    </Section>
  );
}

export function CheckoutBar({ items, total, currency = 'USD', onPay }: { items: number; total: number; currency?: string; onPay: () => Promise<unknown> }) {
  return (
    <div className="gl-checkout gl-container">
      <p><b>{items}</b> {items === 1 ? 'item' : 'items'} · <b>{money(total, currency)}</b></p>
      <GlassSlideToConfirm pendingLabel="Placing order" successLabel="Ordered" errorLabel="Not placed, slide to retry" onConfirm={onPay}>Slide to order</GlassSlideToConfirm>
    </div>
  );
}

/** Counts down to a real deadline; shows nothing once it has passed (no fake urgency). */
export function PromoCountdown({ until, label }: { until: string; label: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (now === null) return null;
  const left = Math.floor((new Date(until).getTime() - now) / 1000);
  if (!(left > 0)) return null;
  const parts = [[Math.floor(left / 86400), 'days'], [Math.floor(left / 3600) % 24, 'hours'], [Math.floor(left / 60) % 60, 'min'], [left % 60, 'sec']] as const;
  return (
    <div className="gl-countdown gl-container"><span>{label}</span>
      {parts.map(([v, u]) => <span key={u} className="gl-countdown__unit"><b>{String(v).padStart(2, '0')}</b> {u}</span>)}
    </div>
  );
}
