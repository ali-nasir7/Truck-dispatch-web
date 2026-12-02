'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Icon } from '@/components/ui/Icon';
import { Rig } from '@/components/ui/Rig';
import { validators, useFormToken } from '@/components/forms/useFormToken';
import { fitOptions, label, labels, type StateCode } from '@/content/fit-options';
import { equipment, equipmentKeys, type EquipmentKey, type RegionKey } from '@/content/site';
import { pad2 } from '@/lib/format';

/**
 * FIND YOUR DISPATCH FIT: a multi-step lead qualification and preference tool.
 * It is NOT a load board: it never shows loads, rates or earnings.
 */

type Values = {
  equipment: string[]; operation: string; fleet_size: string; authority: string;
  base_state: string; base_city: string; deadhead: string;
  regions: string[]; run_type: string[]; lanes: string;
  home_time: string; prefs: string[]; notes: string;
  name: string; company: string; phone: string; email: string; mc: string; contact_method: string; best_time: string;
};
type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;

const EMPTY: Values = {
  equipment: [], operation: '', fleet_size: '', authority: '', base_state: '', base_city: '', deadhead: '',
  regions: [], run_type: [], lanes: '', home_time: '', prefs: [], notes: '',
  name: '', company: '', phone: '', email: '', mc: '', contact_method: '', best_time: '',
};
const DRAFT_KEY = 'jt-fit-draft-v1';
const DRAFT_FIELDS: Field[] = ['equipment', 'operation', 'fleet_size', 'authority', 'base_state', 'base_city', 'deadhead', 'regions', 'run_type', 'lanes', 'home_time', 'prefs', 'notes'];

const STEPS = ['Equipment', 'Operation', 'Home base', 'Lanes', 'Preferences', 'Contact', 'Review'] as const;

function validateStep(step: number, v: Values): Errors {
  const e: Errors = {};
  if (step === 0 && v.equipment.length === 0) e.equipment = 'Choose at least one equipment type.';
  if (step === 1) {
    if (!v.operation) e.operation = 'Tell us if you are an owner-operator or a fleet.';
    if (v.operation === 'fleet' && !v.fleet_size) e.fleet_size = 'Choose your fleet size.';
  }
  if (step === 2 && !v.base_state) e.base_state = 'Choose the state you usually pick up from.';
  if (step === 3 && v.regions.length === 0) e.regions = 'Pick at least one region, or choose “Anywhere”.';
  if (step === 5) {
    if (v.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!validators.phone(v.phone)) e.phone = 'Please enter a phone number with area code.';
    if (!validators.email(v.email)) e.email = 'Please enter a valid email address.';
    if (!validators.mc(v.mc)) e.mc = 'Enter an MC or USDOT number, e.g. MC-123456.';
    if (!v.contact_method) e.contact_method = 'Choose how you would like us to contact you.';
  }
  return e;
}

const FIELD_STEP: Partial<Record<Field, number>> = {
  equipment: 0, operation: 1, fleet_size: 1, base_state: 2, regions: 3, name: 5, phone: 5, email: 5, mc: 5, contact_method: 5,
};

type Geo = { states: Record<StateCode, [number, number]>; regions: Record<RegionKey, [number, number]> };

export function DispatchFit({ map, geo, mapSize }: { map: React.ReactNode; geo: Geo; mapSize: [number, number] }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState<Values>(EMPTY);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const { ensure, refresh } = useFormToken('fit');
  const hpRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLLegendElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // Restore draft (non-contact answers only) and ?equipment= preselection.
  useEffect(() => {
    let restored: Partial<Values> = {};
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) restored = JSON.parse(raw) as Partial<Values>;
    } catch { /* storage unavailable */ }
    const pre = new URLSearchParams(window.location.search).get('equipment');
    setV((cur) => {
      const next = { ...cur };
      for (const f of DRAFT_FIELDS) {
        const val = restored[f];
        if (val !== undefined && typeof val === typeof cur[f]) (next as Record<string, unknown>)[f] = val;
      }
      if (pre && (equipmentKeys as string[]).includes(pre) && !next.equipment.includes(pre)) next.equipment = [...next.equipment, pre];
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      const draft = Object.fromEntries(DRAFT_FIELDS.map((f) => [f, v[f]]));
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch { /* ignore */ }
  }, [v]);

  // Move focus to the step heading on step change (not on first render).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    const top = panelRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) panelRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, [step, reduce]);

  // Highlight selected regions on the server-rendered map.
  const activeRegions = useMemo<RegionKey[]>(
    () => (v.regions.includes('anywhere') ? (Object.keys(geo.regions) as RegionKey[]) : (v.regions.filter((r) => r in geo.regions) as RegionKey[])),
    [v.regions, geo.regions],
  );
  useEffect(() => {
    mapRef.current?.querySelectorAll<SVGGElement>('[data-region]').forEach((g) => {
      g.dataset.on = String(activeRegions.includes(g.dataset.region as RegionKey));
    });
  }, [activeRegions]);

  const base = v.base_state ? geo.states[v.base_state as StateCode] : null;
  const routes = useMemo(() => {
    const ends = activeRegions.map((r) => ({ key: r, to: geo.regions[r] }));
    const from = base ?? ends[0]?.to;
    if (!from) return [];
    return ends
      .filter((e) => !(e.to[0] === from[0] && e.to[1] === from[1]))
      .map(({ key, to }) => {
        const [x1, y1] = from;
        const [x2, y2] = to;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.28;
        return { key, d: `M${x1} ${y1} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}` };
      });
  }, [activeRegions, base, geo.regions]);

  const set = <F extends Field>(field: F, value: Values[F]) => {
    setV((cur) => ({ ...cur, [field]: value }));
    setErrors((cur) => {
      if (!cur[field]) return cur;
      const next = { ...cur };
      delete next[field];
      return next;
    });
  };
  const toggle = (field: 'equipment' | 'regions' | 'run_type' | 'prefs', key: string) => {
    let list = v[field].includes(key) ? v[field].filter((k) => k !== key) : [...v[field], key];
    if (field === 'regions') {
      if (key === 'anywhere' && list.includes('anywhere')) list = ['anywhere'];
      else if (key !== 'anywhere') list = list.filter((k) => k !== 'anywhere');
    }
    set(field, list);
  };

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
  };
  const next = () => {
    const e = validateStep(step, v);
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .field__error')?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }));
      return;
    }
    go(Math.min(step + 1, STEPS.length - 1));
  };

  const submit = async () => {
    for (let s = 0; s < STEPS.length - 1; s++) {
      const e = validateStep(s, v);
      if (Object.keys(e).length) {
        setErrors(e);
        go(s);
        return;
      }
    }
    setStatus('sending');
    setMessage('');
    try {
      let token = await ensure();
      const send = async (t: string) =>
        fetch('/api/leads/fit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...v, _token: t, website: hpRef.current?.value ?? '' }),
        });
      let res = await send(token);
      if (res.status === 419) {
        token = await refresh();
        res = await send(token);
      }
      const data = (await res.json()) as { ok: boolean; message: string; errors?: Errors };
      if (data.ok) {
        setStatus('done');
        setMessage(data.message);
        try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
        requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
        return;
      }
      if (data.errors && Object.keys(data.errors).length) {
        setErrors(data.errors);
        const first = Object.keys(data.errors)[0] as Field;
        const s = FIELD_STEP[first];
        if (s !== undefined) go(s);
      }
      setStatus('error');
      setMessage(data.message || 'Something went wrong. Please try again.');
    } catch {
      setStatus('error');
      setMessage('We could not reach our server. Check your connection and try again.');
    }
  };

  const restart = () => {
    setV(EMPTY);
    setErrors({});
    setStatus('idle');
    setMessage('');
    setDir(-1);
    setStep(0);
    void refresh();
  };

  // Live ticket values
  const operation = [label('operation', v.operation), label('fleet_size', v.fleet_size)].filter(Boolean).join(' · ');
  const baseText = [v.base_city, label('states', v.base_state)].filter(Boolean).join(', ');
  const ticket: [string, string][] = [
    ['Equipment', labels('equipment', v.equipment)],
    ['Operation', operation],
    ['Home base', baseText],
    ['Lanes', labels('regions', v.regions)],
    ['Home time', label('home_time', v.home_time)],
    ['Contact', [label('contact_method', v.contact_method), v.name].filter(Boolean).join(' · ')],
  ];

  const err = (f: Field) => (errors[f] ? <p className="field__error" id={`fit-err-${f}`} role="alert">{errors[f]}</p> : null);
  const inv = (f: Field) => (errors[f] ? { 'aria-invalid': true as const, 'aria-describedby': `fit-err-${f}` } : {});

  const variants = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * 48 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * -48 }),
  };

  const radios = (field: 'fleet_size' | 'authority' | 'deadhead' | 'home_time' | 'contact_method' | 'best_time', name = field) => (
    <div className="chips" role="radiogroup">
      {Object.entries(fitOptions[field]).map(([k, text]) => (
        <label className="chip" key={k}>
          <input type="radio" name={`fit-${name}`} value={k} checked={v[field] === k} onChange={() => set(field, k)} />
          <span>{text}</span>
        </label>
      ))}
    </div>
  );
  const checks = (field: 'regions' | 'run_type', cls = '') => (
    <div className={`chips ${cls}`}>
      {Object.entries(fitOptions[field]).map(([k, text]) => (
        <label className="chip" key={k}>
          <input type="checkbox" value={k} checked={v[field].includes(k)} onChange={() => toggle(field, k)} />
          <span>{text}</span>
        </label>
      ))}
    </div>
  );

  const stepBody = (s: number) => {
    switch (s) {
      case 0:
        return (
          <>
            <p className="fit-step__hint">Choose every equipment type you operate.</p>
            <div className="rig-grid">
              {equipmentKeys.map((k: EquipmentKey) => (
                <label className="rig-card" key={k}>
                  <input type="checkbox" checked={v.equipment.includes(k)} onChange={() => toggle('equipment', k)} {...(errors.equipment ? { 'aria-describedby': 'fit-err-equipment' } : {})} />
                  <span className="rig-card__art"><Rig type={k} /></span>
                  <span className="rig-card__name">{equipment[k].name}</span>
                  <span className="rig-card__spec mono">{equipment[k].spec}</span>
                  <span className="rig-card__tick" aria-hidden="true"><Icon name="check" /></span>
                </label>
              ))}
            </div>
            {err('equipment')}
          </>
        );
      case 1:
        return (
          <>
            <div className="choice-row" role="radiogroup" aria-label="Operation type">
              {(['owner-operator', 'fleet'] as const).map((k) => (
                <label className="choice" key={k}>
                  <input type="radio" name="fit-operation" checked={v.operation === k} onChange={() => { set('operation', k); if (k !== 'fleet') set('fleet_size', ''); }} />
                  <span className="choice__title">{k === 'fleet' ? 'Fleet' : 'Owner-operator'}</span>
                  <span className="choice__sub">{k === 'fleet' ? 'Two or more trucks under your authority' : 'One truck, your own authority'}</span>
                </label>
              ))}
            </div>
            {err('operation')}
            {v.operation === 'fleet' && (
              <div className="fit-sub">
                <p className="fit-sub__label">How many trucks?</p>
                {radios('fleet_size')}
                {err('fleet_size')}
              </div>
            )}
            <div className="fit-sub">
              <p className="fit-sub__label">Authority status <span className="optional">optional</span></p>
              {radios('authority')}
            </div>
          </>
        );
      case 2:
        return (
          <>
            <p className="fit-step__hint">Your home base or preferred pickup area. We plan reloads around it.</p>
            <div className="field-row">
              <div className="field">
                <label className="field__label" htmlFor="fit-state">State</label>
                <select className="field__input" id="fit-state" value={v.base_state} onChange={(e) => set('base_state', e.target.value)} {...inv('base_state')}>
                  <option value="">Select a state</option>
                  {Object.entries(fitOptions.states).map(([k, name]) => (
                    <option key={k} value={k}>{name}</option>
                  ))}
                </select>
                {err('base_state')}
              </div>
              <div className="field">
                <label className="field__label" htmlFor="fit-city">City <span className="optional">optional</span></label>
                <input className="field__input" id="fit-city" type="text" maxLength={80} autoComplete="address-level2" placeholder="e.g. Dallas" value={v.base_city} onChange={(e) => set('base_city', e.target.value)} />
              </div>
            </div>
            <div className="fit-sub">
              <p className="fit-sub__label">How far will you deadhead to a pickup?</p>
              {radios('deadhead')}
            </div>
          </>
        );
      case 3:
        return (
          <>
            <p className="fit-step__hint">Pick the freight regions you want to run. Watch your lane network build on the map.</p>
            {checks('regions')}
            {err('regions')}
            <div className="fit-sub">
              <p className="fit-sub__label">Type of runs <span className="optional">optional</span></p>
              {checks('run_type')}
            </div>
            <div className="field">
              <label className="field__label" htmlFor="fit-lanes">Specific lanes <span className="optional">optional</span></label>
              <input className="field__input" id="fit-lanes" type="text" maxLength={300} placeholder="e.g. Dallas → Atlanta, back through Memphis" value={v.lanes} onChange={(e) => set('lanes', e.target.value)} />
            </div>
          </>
        );
      case 4:
        return (
          <>
            <div className="fit-sub">
              <p className="fit-sub__label">Home time</p>
              {radios('home_time')}
            </div>
            <div className="fit-sub">
              <p className="fit-sub__label">Dispatch preferences <span className="optional">optional</span></p>
              <div className="toggles">
                {Object.entries(fitOptions.prefs).map(([k, text]) => (
                  <label className="toggle" key={k}>
                    <input type="checkbox" role="switch" checked={v.prefs.includes(k)} onChange={() => toggle('prefs', k)} />
                    <span className="toggle__track" aria-hidden="true" />
                    <span>{text}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="fit-notes">Anything else your dispatcher should know? <span className="optional">optional</span></label>
              <textarea className="field__input" id="fit-notes" rows={3} maxLength={1500} placeholder="Target weekly gross, states to avoid, preferred pickup days…" value={v.notes} onChange={(e) => set('notes', e.target.value)} />
            </div>
          </>
        );
      case 5:
        return (
          <>
            <div className="field-row">
              <div className="field">
                <label className="field__label" htmlFor="fit-name">Your name</label>
                <input className="field__input" id="fit-name" type="text" maxLength={80} autoComplete="name" value={v.name} onChange={(e) => set('name', e.target.value)} {...inv('name')} />
                {err('name')}
              </div>
              <div className="field">
                <label className="field__label" htmlFor="fit-company">Company <span className="optional">optional</span></label>
                <input className="field__input" id="fit-company" type="text" maxLength={120} autoComplete="organization" value={v.company} onChange={(e) => set('company', e.target.value)} />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label className="field__label" htmlFor="fit-phone">Phone</label>
                <input className="field__input" id="fit-phone" type="tel" inputMode="tel" maxLength={32} autoComplete="tel" value={v.phone} onChange={(e) => set('phone', e.target.value)} {...inv('phone')} />
                {err('phone')}
              </div>
              <div className="field">
                <label className="field__label" htmlFor="fit-email">Email</label>
                <input className="field__input" id="fit-email" type="email" maxLength={254} autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} {...inv('email')} />
                {err('email')}
              </div>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="fit-mc">MC or USDOT number <span className="optional">optional</span></label>
              <input className="field__input" id="fit-mc" type="text" maxLength={24} placeholder="e.g. MC-123456" value={v.mc} onChange={(e) => set('mc', e.target.value)} {...inv('mc')} />
              {err('mc')}
            </div>
            <div className="fit-sub">
              <p className="fit-sub__label">Preferred contact method</p>
              {radios('contact_method')}
              {err('contact_method')}
            </div>
            <div className="fit-sub">
              <p className="fit-sub__label">Best time to reach you <span className="optional">optional</span></p>
              {radios('best_time')}
            </div>
          </>
        );
      default: {
        const rows: [string, string, number][] = [
          ['Equipment', labels('equipment', v.equipment), 0],
          ['Operation', [operation, label('authority', v.authority)].filter(Boolean).join(' · '), 1],
          ['Home base', [baseText, label('deadhead', v.deadhead)].filter(Boolean).join(' · '), 2],
          ['Lanes', [labels('regions', v.regions), labels('run_type', v.run_type), v.lanes].filter(Boolean).join(' · '), 3],
          ['Preferences', [label('home_time', v.home_time), labels('prefs', v.prefs)].filter(Boolean).join(' · '), 4],
          ['Notes', v.notes, 4],
          ['Contact', [v.name, v.company, v.phone, v.email, v.mc].filter(Boolean).join(' · '), 5],
          ['Reach me by', [label('contact_method', v.contact_method), label('best_time', v.best_time)].filter(Boolean).join(' · '), 5],
        ];
        return (
          <>
            <p className="fit-step__hint">Check your answers, then send them straight to our dispatch team.</p>
            <dl className="review">
              {rows.filter(([, val]) => val).map(([k, val, s]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{val}</dd>
                  <button type="button" onClick={() => go(s)}>Edit<span className="visually-hidden"> {k}</span></button>
                </div>
              ))}
            </dl>
            <p className="fit__fine">
              This sends your answers to J&amp;T Hauling 2 LLC so a dispatcher can contact you. Dispatch Fit doesn’t show live loads or promise rates or earnings. See our <Link href="/privacy-policy">privacy policy</Link>.
            </p>
          </>
        );
      }
    }
  };

  const titles = ['What do you run?', 'Owner-operator or fleet?', 'Where do you usually pick up?', 'Which lanes do you prefer?', 'How do you like to run?', 'Where should we reach you?', 'Review your dispatch profile'];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fit">
      <div className="fit__shell">
        <div className="fit__panel" ref={panelRef}>
          <div className="fit__head">
            <p className="label label--signal">Find your dispatch fit</p>
            {status !== 'done' && (
              <>
                <p className="fit__count mono" aria-live="polite">
                  <b>{pad2(step + 1)}</b> / {pad2(STEPS.length)} · {STEPS[step]}
                </p>
                <div className="fit__bar" role="progressbar" aria-label="Dispatch Fit progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
                  <span style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} />
                </div>
              </>
            )}
          </div>

          {status === 'done' ? (
            <motion.div className="fit-success" role="status" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Icon name="check" className="fit-success__icon" />
              <p className="fit-success__title">Profile delivered.</p>
              <p>{message}</p>
              <button className="btn btn--ghost-light" type="button" onClick={restart}>
                <span>Start a new profile</span>
                <Icon name="arrow" />
              </button>
            </motion.div>
          ) : (
            <form className="fit__form" noValidate onSubmit={(e) => { e.preventDefault(); if (isLast) void submit(); else next(); }}>
              <div className="hp" aria-hidden="true">
                <label>Website <input ref={hpRef} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.fieldset
                  key={step}
                  className="fit-step"
                  custom={dir}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <legend className="fit-step__title" tabIndex={-1} ref={headingRef}>{titles[step]}</legend>
                  {stepBody(step)}
                </motion.fieldset>
              </AnimatePresence>

              {message && status === 'error' && <div className="alert alert--error" role="alert">{message}</div>}

              <div className="fit__nav">
                {step > 0 ? (
                  <button className="btn btn--ghost" type="button" onClick={() => go(step - 1)}>
                    <Icon name="arrow-left" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span className="fit__nav-spacer" />
                )}
                <button className="btn btn--signal" type="submit" disabled={status === 'sending'}>
                  <span>{isLast ? (status === 'sending' ? 'Sending…' : 'Send my profile') : 'Continue'}</span>
                  <Icon name="arrow" />
                </button>
              </div>
            </form>
          )}
          <noscript>
            <p className="alert alert--error">Dispatch Fit needs JavaScript. You can also <a href="/contact">contact us directly</a>.</p>
          </noscript>
        </div>

        <aside className="fit__visual" aria-label="Your dispatch profile preview">
          <div className="fit__map" ref={mapRef}>
            {map}
            <svg className="usmap" viewBox={`0 0 ${mapSize[0]} ${mapSize[1]}`} aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
              <AnimatePresence>
                {routes.map((r, i) => (
                  <g key={`${r.key}-${base?.join(',') ?? 'x'}`}>
                    <motion.path className="usmap__route-shadow" d={r.d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 1.1, delay: i * 0.08, ease: [0.65, 0, 0.35, 1] }} />
                    <motion.path id={`fit-route-${r.key}`} className="usmap__route" d={r.d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 1.1, delay: i * 0.08, ease: [0.65, 0, 0.35, 1] }} />
                    {!reduce && (
                      <circle className="usmap__truck" r={5}>
                        <animateMotion dur={`${3.2 + i * 0.4}s`} repeatCount="indefinite" begin={`${1.1 + i * 0.08}s`} path={r.d} />
                      </circle>
                    )}
                  </g>
                ))}
              </AnimatePresence>
              {base && (
                <g transform={`translate(${base[0]} ${base[1]})`}>
                  <circle className="usmap__base-pulse" r={22} />
                  <circle className="usmap__base-dot" r={7} />
                </g>
              )}
            </svg>
          </div>
          <p className="fit__map-caption">
            <span>{baseText ? `Base · ${baseText}` : 'Lower 48'}</span>
            <span>{activeRegions.length ? `${activeRegions.length} region${activeRegions.length > 1 ? 's' : ''}` : 'Pick your lanes'}</span>
          </p>
          <div className="ticket">
            <div className="ticket__head">
              <span className="mono">Dispatch profile</span>
              <span className="mono">{status === 'done' ? 'Sent' : `Step ${pad2(step + 1)}`}</span>
            </div>
            <dl className="ticket__rows">
              {ticket.map(([k, val]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd data-empty={!val}>{val || '—'}</dd>
                </div>
              ))}
            </dl>
            <div className="ticket__foot" aria-hidden="true">
              <span className="ticket__barcode" />
              <span className="mono">J&amp;T · Hauling 2</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
