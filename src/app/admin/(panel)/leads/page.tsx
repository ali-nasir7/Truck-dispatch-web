import type { RowDataPacket } from 'mysql2/promise';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { fitOptions, label, labels } from '@/content/fit-options';
import { deleteLeadAction } from '../../actions';

export const metadata = { title: 'Leads' };

type LeadRow = RowDataPacket & { id: number; kind: string; name: string; email: string; phone: string; company: string; payload: string; delivery: string; created_at: Date };

const DELIVERY: Record<string, [string, string]> = {
  sent: ['Emailed', 'ok'],
  pending: ['Pending', 'warn'],
  not_configured: ['Saved · email not configured', 'warn'],
  delivery_failed: ['Saved · email failed', 'error'],
};

function detailRows(kind: string, p: Record<string, unknown>): [string, string][] {
  const s = (k: string) => (typeof p[k] === 'string' ? (p[k] as string) : '');
  const a = (k: string) => (Array.isArray(p[k]) ? (p[k] as string[]) : []);
  if (kind === 'fit') {
    return [
      ['Equipment', labels('equipment', a('equipment'))],
      ['Operation', [label('operation', s('operation')), label('fleet_size', s('fleet_size'))].filter(Boolean).join(' · ')],
      ['Authority', label('authority', s('authority'))],
      ['Home base', [s('base_city'), label('states', s('base_state'))].filter(Boolean).join(', ')],
      ['Deadhead', label('deadhead', s('deadhead'))],
      ['Regions', labels('regions', a('regions'))],
      ['Run type', labels('run_type', a('run_type'))],
      ['Lanes', s('lanes')],
      ['Home time', label('home_time', s('home_time'))],
      ['Preferences', labels('prefs', a('prefs'))],
      ['Notes', s('notes')],
      ['MC / USDOT', s('mc')],
      ['Contact by', [label('contact_method', s('contact_method')), label('best_time', s('best_time'))].filter(Boolean).join(' · ')],
    ];
  }
  return [
    ['Equipment', (fitOptions.equipment as Record<string, string>)[s('equipment')] ?? ''],
    ['MC / USDOT', s('mc')],
    ['Contact by', label('contact_method', s('contact_method'))],
    ['Message', s('message')],
  ];
}

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAdmin();
  const sp = await searchParams;
  const rows = await query<LeadRow>('SELECT id, kind, name, email, phone, company, payload, delivery, created_at FROM leads ORDER BY created_at DESC, id DESC LIMIT 200');

  return (
    <>
      <header className="admin-head">
        <div>
          <h1>Leads</h1>
          <p className="admin-muted">The latest 200 submissions from the contact form and Dispatch Fit. Every submission is saved here, even if the email notification fails.</p>
        </div>
      </header>
      {sp.deleted && <div className="admin-alert admin-alert--ok" role="status">Lead deleted.</div>}
      {sp.error && <div className="admin-alert admin-alert--error" role="alert">Your session token expired. Please try again.</div>}
      {rows.length === 0 ? (
        <div className="admin-empty">No submissions yet. When carriers use the contact form or Dispatch Fit, they’ll appear here.</div>
      ) : (
        <ul className="admin-leads">
          {rows.map((r) => {
            let payload: Record<string, unknown> = {};
            try { payload = JSON.parse(r.payload) as Record<string, unknown>; } catch { /* ignore */ }
            const [dLabel, dTone] = DELIVERY[r.delivery] ?? [r.delivery, 'warn'];
            const when = new Date(r.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/New_York' });
            return (
              <li key={r.id}>
                <details className="admin-lead">
                  <summary>
                    <span className={`admin-tag admin-tag--${r.kind}`}>{r.kind === 'fit' ? 'Dispatch Fit' : 'Contact'}</span>
                    <strong>{r.name}</strong>
                    <span className="admin-muted">{r.company}</span>
                    <span className={`admin-pill admin-pill--${dTone}`}>{dLabel}</span>
                    <time className="admin-muted">{when} ET</time>
                  </summary>
                  <div className="admin-lead__body">
                    <dl>
                      <div><dt>Email</dt><dd><a href={`mailto:${r.email}`}>{r.email}</a></dd></div>
                      <div><dt>Phone</dt><dd><a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`}>{r.phone}</a></dd></div>
                      {detailRows(r.kind, payload).filter(([, v]) => v).map(([k, v]) => (
                        <div key={k}><dt>{k}</dt><dd style={{ whiteSpace: 'pre-line' }}>{v}</dd></div>
                      ))}
                    </dl>
                    <form action={deleteLeadAction} className="admin-lead__delete">
                      <input type="hidden" name="_csrf" value={session.csrf} />
                      <input type="hidden" name="id" value={r.id} />
                      <button type="submit" className="admin-btn admin-btn--danger">Delete this lead</button>
                    </form>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
