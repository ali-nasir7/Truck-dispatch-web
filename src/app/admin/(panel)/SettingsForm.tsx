'use client';

import { useActionState } from 'react';
import { saveSettingsAction, type SettingsState } from '../actions';
import type { Settings } from '@/lib/settings';

type FieldDef = { name: keyof Settings; label: string; type?: string; hint?: string; multiline?: boolean; placeholder?: string; max: number };

const GROUPS: { title: string; text: string; fields: FieldDef[] }[] = [
  {
    title: 'Contact details',
    text: 'Shown in the header, footer, contact page and calls to action.',
    fields: [
      { name: 'business_phone', label: 'Business phone', type: 'tel', placeholder: '(555) 123-4567', max: 32 },
      { name: 'business_email', label: 'Business email', type: 'email', placeholder: 'dispatch@jthauling2llc.com', max: 254 },
      { name: 'business_address', label: 'Business address', multiline: true, hint: 'Optional. Shown in the footer and contact page.', max: 240 },
      { name: 'business_hours', label: 'Business hours', multiline: true, hint: 'One line per entry, e.g. “Mon–Fri · 7:00 AM – 7:00 PM ET”.', max: 400 },
    ],
  },
  {
    title: 'Lead notifications',
    text: 'Where contact form and Dispatch Fit submissions are emailed.',
    fields: [
      { name: 'lead_email', label: 'Send submissions to', type: 'email', hint: 'Optional override. When empty, submissions go to the CONTACT_EMAIL server setting.', max: 254 },
    ],
  },
  {
    title: 'Calls to action & footer',
    text: 'Short supporting text near the main call to action and in the footer.',
    fields: [
      { name: 'cta_note', label: 'CTA note', placeholder: 'Call or text. We answer during business hours.', max: 160 },
      { name: 'footer_note', label: 'Footer description', multiline: true, hint: 'Leave empty to use the default description.', max: 280 },
      { name: 'mc_number', label: 'MC number', hint: 'Optional. Only add numbers you can verify; shown in the footer.', max: 20 },
      { name: 'usdot_number', label: 'USDOT number', hint: 'Optional. Shown in the footer.', max: 20 },
    ],
  },
  {
    title: 'Social media',
    text: 'Full profile links. Empty fields are hidden.',
    fields: [
      { name: 'social_facebook', label: 'Facebook', type: 'url', placeholder: 'https://facebook.com/…', max: 300 },
      { name: 'social_instagram', label: 'Instagram', type: 'url', placeholder: 'https://instagram.com/…', max: 300 },
      { name: 'social_linkedin', label: 'LinkedIn', type: 'url', placeholder: 'https://linkedin.com/company/…', max: 300 },
      { name: 'social_x', label: 'X (Twitter)', type: 'url', placeholder: 'https://x.com/…', max: 300 },
      { name: 'social_youtube', label: 'YouTube', type: 'url', placeholder: 'https://youtube.com/@…', max: 300 },
      { name: 'social_tiktok', label: 'TikTok', type: 'url', placeholder: 'https://tiktok.com/@…', max: 300 },
    ],
  },
];

export function SettingsForm({ initial, csrf }: { initial: Settings; csrf: string }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettingsAction, {
    status: 'idle',
    message: '',
    errors: {},
    values: initial,
  });
  const values = state.values;
  const updated = values.updated_at ? new Date(values.updated_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : null;

  return (
    <form action={action} className="admin-form admin-settings" noValidate>
      <input type="hidden" name="_csrf" value={csrf} />
      {state.status !== 'idle' && (
        <div className={`admin-alert ${state.status === 'saved' ? 'admin-alert--ok' : 'admin-alert--error'}`} role={state.status === 'saved' ? 'status' : 'alert'}>
          {state.message}
        </div>
      )}
      {GROUPS.map((g) => (
        <fieldset key={g.title} className="admin-group">
          <legend>{g.title}</legend>
          <p className="admin-muted">{g.text}</p>
          <div className="admin-grid">
            {g.fields.map((f) => {
              const err = state.errors[f.name];
              const id = `s-${f.name}`;
              const common = {
                id,
                name: f.name,
                // key forces the uncontrolled input to pick up normalised values after save
                defaultValue: values[f.name],
                maxLength: f.max,
                placeholder: f.placeholder,
                'aria-invalid': err ? true : undefined,
                'aria-describedby': err ? `${id}-err` : f.hint ? `${id}-hint` : undefined,
              };
              return (
                <div key={`${f.name}-${values.updated_at}`} className={`admin-field${f.multiline ? ' admin-field--wide' : ''}`}>
                  <label htmlFor={id}>{f.label}</label>
                  {f.multiline ? <textarea rows={3} {...common} /> : <input type={f.type ?? 'text'} {...common} />}
                  {f.hint && !err && <small id={`${id}-hint`}>{f.hint}</small>}
                  {err && <small id={`${id}-err`} className="admin-error">{err}</small>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div className="admin-savebar">
        <span className="admin-muted">{updated ? `Last saved ${updated}` : 'Not saved yet'}</span>
        <button className="admin-btn" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save settings'}</button>
      </div>
    </form>
  );
}
