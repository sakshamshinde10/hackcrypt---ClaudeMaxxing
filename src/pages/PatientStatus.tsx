/** Patient-facing screen. It deliberately does not show the urgency level. */
import { TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Logo } from '../layouts/AppShell';
import { activeQueue, needsReassessment } from '../services/queue';
import { useStore } from '../store/useStore';
import type { Language } from '../types';
import { useT } from '../utils/i18n';

export default function PatientStatus() {
  const { token } = useParams();
  const { patients, settings, requestReassessment, updateSettings } = useStore();
  const navigate = useNavigate();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const p = patients.find((x) => x.token === token);
  const active = activeQueue(patients);
  const line = p ? active.filter((x) => x.department === p.department && x.status === 'Waiting') : [];
  const position = p ? line.findIndex((x) => x.token === p.token) + 1 : 0;
  const reassess = p ? needsReassessment(p) : false;

  return (
    <div className="mx-auto min-h-screen max-w-md px-4 py-5">
      <header className="mb-4 flex items-center justify-between">
        <Link to="/" aria-label="TRIAGE.AI home"><Logo /></Link>
        <select aria-label="Language" className="input !h-8 !w-auto" value={settings.uiLanguage} onChange={(e) => updateSettings({ uiLanguage: e.target.value as Language })}>
          <option value="English">English</option><option value="Hindi">हिन्दी</option><option value="Marathi">मराठी</option>
        </select>
      </header>

      <div className="panel p-5">
        <label className="label" htmlFor="tk">Token number (demo selector)</label>
        <select id="tk" className="input" value={p?.token ?? ''} onChange={(e) => { setOpen(false); setSent(false); navigate(`/patient/status/${e.target.value}`); }}>
          <option value="">Select your token…</option>
          {active.map((x) => x.token).sort().map((x) => <option key={x}>{x}</option>)}
        </select>

        {p ? (
          <>
            <div className="mt-5 text-center">
              <div className="text-[12px] text-ink-muted">{t('Your token')}</div>
              <div className="text-[40px] font-semibold leading-tight tabular-nums">{p.token}</div>
            </div>
            <dl className="mt-3 border-t border-line [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&>div]:border-b [&>div]:border-line [&>div]:py-2.5 [&_dt]:text-ink-muted">
              <div><dt>{t('Department')}</dt><dd>{p.department}</dd></div>
              <div><dt>{t('Review')}</dt><dd>{reassess ? 'Reassessment requested' : p.approvedUrgency && p.reviewStatus !== 'Pending' && p.reviewStatus !== 'Info requested' ? 'Reviewed by staff' : p.reviewStatus === 'Info requested' ? 'Staff need more information' : 'Awaiting staff review'}</dd></div>
              <div><dt>{t('Queue position')}</dt><dd className="tabular-nums">{p.status === 'Waiting' ? `${position} of ${line.length}` : '—'}</dd></div>
              <div><dt>{t('Status')}</dt><dd>{p.status === 'Waiting' ? 'Waiting' : p.status === 'Completed' ? 'Visit completed' : 'Called for consultation'}</dd></div>
            </dl>
          </>
        ) : <p className="py-8 text-center text-ink-muted">{token ? 'That token was not found.' : 'Choose a token to see its status.'}</p>}

        <div role="note" className="mt-4 flex gap-2.5 rounded bg-crit-soft px-3 py-2.5 text-crit">
          <TriangleAlert size={17} className="mt-0.5 shrink-0" />
          <span>{t('Severe or rapidly worsening symptoms? Alert hospital staff immediately. Do not wait for a response from this app.')}</span>
        </div>

        {p && p.status !== 'Completed' && (
          sent ? (
            <p role="status" className="mt-4 rounded bg-ok-soft px-3 py-2.5 text-ok">Your update has been sent. Staff need to reassess you. If you feel worse, tell them now.</p>
          ) : open ? (
            <form className="mt-4" onSubmit={(e) => { e.preventDefault(); requestReassessment(p.token, note.trim(), 'Patient'); setNote(''); setOpen(false); setSent(true); }}>
              <label className="label" htmlFor="note">{t('Describe what has changed')}</label>
              <textarea id="note" autoFocus rows={3} className="input" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="mt-3 flex gap-2">
                <button className="btn btn-primary !h-9 flex-1" disabled={note.trim().length < 3}>{t('Send to staff')}</button>
                <button type="button" className="btn btn-outline !h-9" onClick={() => setOpen(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <button className="btn btn-primary mt-4 !h-11 w-full !text-[14px]" onClick={() => setOpen(true)}>{t('My Symptoms Have Worsened')}</button>
          )
        )}
      </div>
      <p className="mt-4 text-center text-[11.5px] text-ink-muted">Demonstration screen · {settings.hospital.name} · <Link to="/patient/register" className="underline">New registration</Link> · <Link to="/" className="underline">Home</Link></p>
    </div>
  );
}
