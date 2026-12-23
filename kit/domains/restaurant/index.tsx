'use client';

import React, { useState } from 'react';
import { GlassTabs } from '../../glass/glass-tabs';
import { GlassForm } from '../../sections/forms';
import { Section, money, type Head } from '../../sections/Section';

export function MenuTabs({ courses, currency = 'USD', ...head }: Head & { currency?: string; courses: { name: string; dishes: { name: string; text: string; price: number; tags?: string[] }[] }[] }) {
  const [course, setCourse] = useState(courses[0]?.name ?? '');
  const current = courses.find((c) => c.name === course);
  return (
    <Section {...head}>
      <GlassTabs aria-label="Course" value={course} onValueChange={setCourse} options={courses.map((c) => ({ value: c.name, label: c.name }))} />
      <ul className="gl-menu">
        {current?.dishes.map((d) => (
          <li key={d.name}>
            <div><h3>{d.name} {d.tags?.map((t) => <small key={t} className="gl-tag">{t}</small>)}</h3><p>{d.text}</p></div>
            <b>{money(d.price, currency)}</b>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Reservation({ times, maxGuests = 8, onReserve, ...head }: Head & { times: string[]; maxGuests?: number; onReserve: (v: Record<string, string>) => Promise<unknown> }) {
  return (
    <Section {...head}>
      <div className="gl-narrow">
        <GlassForm submitLabel="Reserve a table" onSubmit={onReserve} fields={[
          { name: 'name', label: 'Your name', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true },
          { name: 'date', label: 'Date', type: 'date', required: true },
          { name: 'time', label: 'Time', type: 'select', required: true, options: times.map((t) => ({ value: t, label: t })) },
          { name: 'guests', label: 'Guests', type: 'select', required: true, options: Array.from({ length: maxGuests }, (_, i) => ({ value: String(i + 1), label: String(i + 1) })) },
        ]} />
      </div>
    </Section>
  );
}

export function OpeningHours({ days, address, mapHref, ...head }: Head & { days: { day: string; hours: string }[]; address: string; mapHref?: string }) {
  return (
    <Section {...head}>
      <div className="gl-card gl-narrow">
        <dl className="gl-rows">{days.map((d) => <div key={d.day}><dt>{d.day}</dt><dd>{d.hours}</dd></div>)}</dl>
        <p>{address} {mapHref && <a href={mapHref}>Directions</a>}</p>
      </div>
    </Section>
  );
}
