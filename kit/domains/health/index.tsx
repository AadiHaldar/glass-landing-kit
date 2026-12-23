'use client';

import React, { useState } from 'react';
import { GlassButton } from '../../glass/glass-button';
import { GlassSelect } from '../../glass/glass-select';
import { GlassTabs } from '../../glass/glass-tabs';
import { GlassDateReel } from '../../glass/glass-date-reel';
import { GlassSlideToConfirm } from '../../glass/glass-slide-to-confirm';
import { SpotlightCard } from '../../motion/extras';
import { Section, type Head } from '../../sections/Section';

export function ClinicianCards({ people, bookHref, ...head }: Head & { bookHref: string; people: { name: string; role: string; bio: string; photo?: string }[] }) {
  return (
    <Section {...head}>
      <div className="gl-grid">
        {people.map((p) => (
          <SpotlightCard key={p.name} className="gl-card">
            {p.photo && <img className="gl-card__img" src={p.photo} alt={p.name} loading="lazy" />}
            <h3>{p.name}</h3><p><b>{p.role}</b></p><p>{p.bio}</p>
            <GlassButton size="sm" asChild><a href={bookHref}>Book with {p.name}</a></GlassButton>
          </SpotlightCard>
        ))}
      </div>
    </Section>
  );
}

export function SlotPicker({ slots, onBook, ...head }: Head & { slots: string[]; onBook: (date: string, slot: string) => Promise<unknown> }) {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState(slots[0] ?? '');
  return (
    <Section {...head}>
      <div className="gl-card gl-narrow gl-calc">
        <GlassDateReel aria-label="Appointment date" mode="date" min={today} defaultValue={today} onValueChange={(v) => setDate(v ? String(v) : today)} />
        <GlassTabs aria-label="Time" value={slot} onValueChange={setSlot} options={slots.map((s) => ({ value: s, label: s }))} />
        <GlassSlideToConfirm key={date + slot} pendingLabel="Booking" successLabel="Requested" errorLabel="Not booked, slide to retry" onConfirm={() => onBook(date, slot)}>{`Slide to book ${slot}`}</GlassSlideToConfirm>
      </div>
    </Section>
  );
}

/** States only what the clinic's own list says; it never promises cover. */
export function InsuranceCheck({ insurers, contactHref, ...head }: Head & { insurers: { name: string; accepted: boolean }[]; contactHref: string }) {
  const [name, setName] = useState<string | null>(null);
  const hit = insurers.find((i) => i.name === name);
  return (
    <Section {...head}>
      <div className="gl-card gl-narrow gl-calc">
        <GlassSelect label="Your insurer" placeholder="Pick one" className="!w-full" value={name} onValueChange={setName} options={insurers.map((i) => ({ value: i.name, label: i.name }))} />
        <p aria-live="polite">{hit ? (hit.accepted ? `${hit.name} is on our list. Cover depends on your plan.` : `${hit.name} is not on our list.`) : 'Choose an insurer to check.'} <a href={contactHref}>Ask us</a></p>
      </div>
    </Section>
  );
}
