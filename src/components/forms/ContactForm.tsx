'use client';

import { useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { fitOptions } from '@/content/fit-options';
import { useFormToken, validators } from './useFormToken';

type Values = { name: string; company: string; email: string; phone: string; mc: string; equipment: string; contact_method: string; message: string };
type Field = keyof Values;
const EMPTY: Values = { name: '', company: '', email: '', phone: '', mc: '', equipment: '', contact_method: '', message: '' };

function validate(v: Values): Partial<Record<Field, string>> {
  const e: Partial<Record<Field, string>> = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!validators.email(v.email)) e.email = 'Please enter a valid email address.';
  if (!validators.phone(v.phone)) e.phone = 'Please enter a phone number with area code.';
  if (!validators.mc(v.mc)) e.mc = 'Enter an MC or USDOT number, e.g. MC-123456.';
  if (v.message.trim().length < 10) e.message = 'Please tell us a little more (at least 10 characters).';
  return e;
}

export function ContactForm() {
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const { ensure, refresh } = useFormToken('contact');
  const hp = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const set = (f: Field, value: string) => {
    setV((c) => ({ ...c, [f]: value }));
    if (errors[f]) setErrors((c) => ({ ...c, [f]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(v);
    setErrors(errs);
    if (Object.keys(errs).length) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setStatus('sending');
    setMessage('');
    try {
      const send = async (t: string) =>
        fetch('/api/leads/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...v, _token: t, website: hp.current?.value ?? '' }),
        });
      let res = await send(await ensure());
      if (res.status === 419) res = await send(await refresh());
      const data = (await res.json()) as { ok: boolean; message: string; errors?: Partial<Record<Field, string>> };
      if (data.ok) {
        setStatus('done');
        setMessage(data.message);
        setV(EMPTY);
        void refresh();
        return;
      }
      if (data.errors) setErrors(data.errors);
      setStatus('error');
      setMessage(data.message || 'Something went wrong. Please try again.');
    } catch {
      setStatus('error');
      setMessage('We could not reach our server. Check your connection and try again.');
    }
  };

  const err = (f: Field) => (errors[f] ? <p className="field__error" id={`c-err-${f}`}>{errors[f]}</p> : null);
  const inv = (f: Field) => (errors[f] ? { 'aria-invalid': true as const, 'aria-describedby': `c-err-${f}` } : {});

  if (status === 'done') {
    return (
      <div className="contact-form" role="status">
        <div className="alert alert--success">{message}</div>
        <button className="btn btn--ghost" type="button" onClick={() => setStatus('idle')}>
          <span>Send another message</span>
          <Icon name="arrow" />
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} className="contact-form" noValidate onSubmit={onSubmit} aria-labelledby="contact-form-title">
      <h2 id="contact-form-title" className="display display--md" style={{ color: 'var(--color-petrol)' }}>Send us a message</h2>
      <div className="hp" aria-hidden="true">
        <label>Website <input ref={hp} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="field-row">
        <div className="field">
          <label className="field__label" htmlFor="c-name">Your name</label>
          <input className="field__input" id="c-name" type="text" maxLength={80} autoComplete="name" value={v.name} onChange={(e) => set('name', e.target.value)} {...inv('name')} />
          {err('name')}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="c-company">Company <span className="optional">optional</span></label>
          <input className="field__input" id="c-company" type="text" maxLength={120} autoComplete="organization" value={v.company} onChange={(e) => set('company', e.target.value)} />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label className="field__label" htmlFor="c-email">Email</label>
          <input className="field__input" id="c-email" type="email" maxLength={254} autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} {...inv('email')} />
          {err('email')}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="c-phone">Phone</label>
          <input className="field__input" id="c-phone" type="tel" inputMode="tel" maxLength={32} autoComplete="tel" value={v.phone} onChange={(e) => set('phone', e.target.value)} {...inv('phone')} />
          {err('phone')}
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label className="field__label" htmlFor="c-equipment">Equipment <span className="optional">optional</span></label>
          <select className="field__input" id="c-equipment" value={v.equipment} onChange={(e) => set('equipment', e.target.value)}>
            <option value="">Select equipment</option>
            {Object.entries(fitOptions.equipment).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="c-mc">MC or USDOT <span className="optional">optional</span></label>
          <input className="field__input" id="c-mc" type="text" maxLength={24} placeholder="e.g. MC-123456" value={v.mc} onChange={(e) => set('mc', e.target.value)} {...inv('mc')} />
          {err('mc')}
        </div>
      </div>
      <div className="field">
        <span className="field__label" id="c-method-label">Preferred contact method <span className="optional">optional</span></span>
        <div className="chips" role="radiogroup" aria-labelledby="c-method-label">
          {Object.entries(fitOptions.contact_method).map(([k, text]) => (
            <label className="chip" key={k}>
              <input type="radio" name="c-method" checked={v.contact_method === k} onChange={() => set('contact_method', k)} />
              <span>{text}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="c-message">How can we help?</label>
        <textarea className="field__input" id="c-message" rows={5} maxLength={3000} placeholder="Tell us about your truck, your lanes and what you need from a dispatcher." value={v.message} onChange={(e) => set('message', e.target.value)} {...inv('message')} />
        {err('message')}
      </div>
      {status === 'error' && message && <div className="alert alert--error" role="alert">{message}</div>}
      <div>
        <button className="btn btn--signal btn--lg" type="submit" disabled={status === 'sending'}>
          <span>{status === 'sending' ? 'Sending…' : 'Send message'}</span>
          <Icon name="arrow" />
        </button>
      </div>
      <p style={{ fontSize: '.85rem', color: 'rgb(14 34 41 / .6)' }}>
        We use your details only to respond to your inquiry. See our <a href="/privacy-policy" style={{ textDecoration: 'underline' }}>privacy policy</a>.
      </p>
    </form>
  );
}
