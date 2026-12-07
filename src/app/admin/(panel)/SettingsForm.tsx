'use client';

import { useActionState, useEffect, useState } from 'react';
import { saveSettingsAction, type SettingsState } from '../actions';
import type { Settings } from '@/lib/settings';

type FieldDef = { name: keyof Settings; label: string; type?: string; hint?: string; multiline?: boolean; placeholder?: string; max: number };

const GROUPS: { title: string; text: string; fields: FieldDef[] }[] = [
  {
    title: 'Contact details',
    text: 'Shown in the header, footer, contact page and calls to action.',
    fields: [
      { name: 'business_phone', label: 'Phone number', type: 'tel', placeholder: '(910) 227-9618', max: 32 },
      { name: 'business_email', label: 'Email', type: 'email', placeholder: 'info@jthauling2llc.com', max: 254 },
      { name: 'business_address', label: 'Address', multiline: true, hint: 'Optional. Shown in the footer and contact page.', max: 240 },
      { name: 'business_hours', label: 'Business hours', multiline: true, hint: 'One line per entry, e.g. “Mon–Fri · 7:00 AM – 7:00 PM ET”.', max: 400 },
    ],
  },
  {
    title: 'Lead notifications',
    text: 'Where contact form and Dispatch Fit submissions are emailed.',
    fields: [
      { name: 'lead_email', label: 'Send submissions to', type: 'email', hint: 'Optional. When empty, submissions go to the CONTACT_EMAIL server setting.', max: 254 },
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
  const [preview, setPreview] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const updated = values.updated_at ? new Date(values.updated_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : null;

  // Reset the local preview after a successful save (the saved logo is shown instead).
  useEffect(() => {
    if (state.status === 'saved') {
      setPreview(null);
      setRemoveLogo(false);
    }
  }, [state]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const shownLogo = removeLogo ? '' : preview ?? values.logo_url;
  const err = (k: string) => (state.errors as Record<string, string | undefined>)[k];

  return (
    <form action={action} className="admin-form admin-settings" noValidate>
      <input type="hidden" name="_csrf" value={csrf} />
      {state.status !== 'idle' && (
        <div className={`admin-alert ${state.status === 'saved' ? 'admin-alert--ok' : 'admin-alert--error'}`} role={state.status === 'saved' ? 'status' : 'alert'}>
          {state.message}
        </div>
      )}

      <fieldset className="admin-group" key={`brand-${values.updated_at}`}>
        <legend>Brand</legend>
        <p className="admin-muted">Your business name and logo appear in the header, footer, page titles and emails.</p>
        <div className="admin-grid">
          <div className="admin-field admin-field--wide">
            <label htmlFor="s-business_name">Business name</label>
            <input id="s-business_name" name="business_name" type="text" maxLength={60} required defaultValue={values.business_name}
              aria-invalid={err('business_name') ? true : undefined} aria-describedby={err('business_name') ? 's-name-err' : undefined} />
            {err('business_name') && <small id="s-name-err" className="admin-error">{err('business_name')}</small>}
          </div>

          <div className="admin-field admin-field--wide">
            <label htmlFor="s-logo">Logo</label>
            <div className="admin-logo">
              <div className="admin-logo__preview" aria-live="polite">
                {shownLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local preview of the admin's logo
                  <img src={shownLogo} alt="Logo preview" />
                ) : (
                  <span className="admin-muted">Default road mark</span>
                )}
              </div>
              <div className="admin-logo__controls">
                <input id="s-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  aria-invalid={err('logo') ? true : undefined} aria-describedby="s-logo-hint"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    setPreview(f ? URL.createObjectURL(f) : null);
                    if (f) setRemoveLogo(false);
                  }} />
                <small id="s-logo-hint">PNG, JPG, WebP or SVG, up to 1.5 MB. A wide logo on a transparent background looks best.</small>
                {err('logo') && <small className="admin-error">{err('logo')}</small>}
                {values.logo_url && (
                  <label className="admin-check">
                    <input type="checkbox" name="remove_logo" value="1" checked={removeLogo} onChange={(e) => setRemoveLogo(e.target.checked)} />
                    Remove uploaded logo (use the default mark)
                  </label>
                )}
                <label className="admin-check">
                  <input type="checkbox" name="show_name_with_logo" value="1" defaultChecked={values.show_name_with_logo === '1'} />
                  Show business name next to the logo
                </label>
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      {GROUPS.map((g) => (
        <fieldset key={`${g.title}-${values.updated_at}`} className="admin-group">
          <legend>{g.title}</legend>
          <p className="admin-muted">{g.text}</p>
          <div className="admin-grid">
            {g.fields.map((f) => {
              const e = err(f.name);
              const id = `s-${f.name}`;
              const common = {
                id,
                name: f.name,
                defaultValue: values[f.name],
                maxLength: f.max,
                placeholder: f.placeholder,
                'aria-invalid': e ? true : undefined,
                'aria-describedby': e ? `${id}-err` : f.hint ? `${id}-hint` : undefined,
              };
              return (
                <div key={f.name} className={`admin-field${f.multiline ? ' admin-field--wide' : ''}`}>
                  <label htmlFor={id}>{f.label}</label>
                  {f.multiline ? <textarea rows={3} {...common} /> : <input type={f.type ?? 'text'} {...common} />}
                  {f.hint && !e && <small id={`${id}-hint`}>{f.hint}</small>}
                  {e && <small id={`${id}-err`} className="admin-error">{e}</small>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div className="admin-savebar">
        <span className="admin-muted">{updated ? `Last saved ${updated}` : 'Not saved yet'}</span>
        <button className="admin-btn" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save changes'}</button>
      </div>
    </form>
  );
}
