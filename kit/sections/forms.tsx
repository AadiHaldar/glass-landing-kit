'use client';

import React, { useId, useState } from 'react';
import { GlassInput } from '../glass/glass-input';
import { GlassSelect } from '../glass/glass-select';
import { GlassDateReel } from '../glass/glass-date-reel';
import { GlassActionButton } from '../glass/glass-action-button';
import { Section, type Head } from './Section';

export type Field =
  | { name: string; label: string; type?: 'text' | 'email' | 'tel' | 'number'; required?: boolean }
  | { name: string; label: string; type: 'select'; options: { value: string; label: string }[]; required?: boolean }
  | { name: string; label: string; type: 'date'; required?: boolean };

/**
 * A form made of glass controls. `onSubmit` receives the values and returns a promise; the button shows the result.
 * The kit sends nothing anywhere itself: validate again on your server.
 */
export function GlassForm({ fields, submitLabel = 'Send', onSubmit }: { fields: Field[]; submitLabel?: string; onSubmit: (values: Record<string, string>) => Promise<unknown> }) {
  const uid = useId();
  const today = new Date().toISOString().slice(0, 10);
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.filter((f) => f.type === 'date').map((f) => [f.name, today])));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (name: string, v: string) => { setValues((c) => ({ ...c, [name]: v })); setErrors((c) => ({ ...c, [name]: '' })); };

  const send = async () => {
    const bad: Record<string, string> = {};
    for (const f of fields) {
      const v = (values[f.name] ?? '').trim();
      if (f.required && !v) bad[f.name] = `${f.label} is needed`;
      else if (f.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) bad[f.name] = 'Check the email address';
    }
    setErrors(bad);
    if (Object.keys(bad).length) throw new Error('invalid');
    await onSubmit(values);
  };

  return (
    <form className="gl-form" noValidate onSubmit={(e) => { e.preventDefault(); send().catch(() => {}); }}>
      {fields.map((f) => (
        <div key={f.name} className="gl-field">
          {f.type === 'select' ? (
            <GlassSelect label={f.label} options={f.options} placeholder="Pick one" className="!w-full" value={values[f.name] ?? null} onValueChange={(v) => set(f.name, v ?? '')} />
          ) : f.type === 'date' ? (
            <>
              <span className="gl-field__label">{f.label}</span>
              <GlassDateReel aria-label={f.label} mode="date" min={today} defaultValue={today} onValueChange={(v) => set(f.name, v ? String(v) : '')} />
            </>
          ) : (
            <>
              <label className="gl-field__label" htmlFor={`${uid}-${f.name}`}>{f.label}</label>
              <GlassInput id={`${uid}-${f.name}`} className="!w-full min-w-0" type={f.type ?? 'text'} value={values[f.name] ?? ''} onValueChange={(v) => set(f.name, v)} clearLabel={`Clear ${f.label.toLowerCase()}`} aria-invalid={errors[f.name] ? true : undefined} />
            </>
          )}
          {errors[f.name] && <p className="gl-field__err" role="alert">{errors[f.name]}</p>}
        </div>
      ))}
      <GlassActionButton material="tinted" size="lg" className="gl-accent-btn" pendingLabel="Sending" successLabel="Sent" errorLabel="Not sent" onAction={send}>{submitLabel}</GlassActionButton>
    </form>
  );
}

export function ContactForm({ fields, submitLabel, onSubmit, ...head }: Head & React.ComponentProps<typeof GlassForm>) {
  return (
    <Section {...head}>
      <div className="gl-narrow"><GlassForm fields={fields} submitLabel={submitLabel} onSubmit={onSubmit} /></div>
    </Section>
  );
}
