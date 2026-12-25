import { ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, PatientUrgency, ReviewTag } from '../../components/ui';
import { isPending, waitingMinutes } from '../../services/queue';
import { useDrawer, useStore } from '../../store/useStore';
import { dateTime, duration, useNow } from '../../utils';
import { Explanation, PatientFacts, SymptomSummary } from '../triage/PatientSummary';

export function PatientDrawer() {
  const { token, open } = useDrawer();
  const { patients, activities, callPatient, complete, requestReassessment } = useStore();
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState('');
  const navigate = useNavigate();
  const now = useNow();
  const p = patients.find((x) => x.token === token);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && !asking && open(null);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [asking, open]);

  if (!p) return null;
  const timeline = activities.filter((a) => a.token === p.token);

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/20" onMouseDown={(e) => e.target === e.currentTarget && open(null)}>
      <aside className="flex w-full max-w-[460px] flex-col bg-white shadow-pop" aria-label="Patient details">
        <div className="flex items-start justify-between border-b border-line px-5 py-3.5">
          <div>
            <div className="text-[15px] font-semibold">{p.token} · {p.name}</div>
            <div className="mt-1 flex items-center gap-2 text-[12px]"><PatientUrgency p={p} /><ReviewTag p={p} /></div>
          </div>
          <button className="btn btn-ghost !px-1.5" aria-label="Close" onClick={() => open(null)}><X size={16} /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <PatientFacts p={p} extra={[
            ['Waiting time', p.status === 'Completed' ? 'Visit completed' : duration(waitingMinutes(p, now))],
            ['Visit status', p.status],
            ['Department', p.department],
            ['Arrived', dateTime(p.arrivedAt)],
          ]} />
          <SymptomSummary p={p} />
          <Explanation p={p} />
          <div>
            <h3 className="mb-2 font-semibold">Reassessment history</h3>
            {p.reassessments.length ? p.reassessments.map((r) => (
              <div key={r.id} className="mb-2 rounded border border-line px-3 py-2">
                <div>{r.note}</div>
                <div className="mt-1 text-[11.5px] text-ink-muted">{r.source} · {dateTime(r.requestedAt)} · {r.resolvedAt ? 'Reviewed' : 'Open'}</div>
              </div>
            )) : <p className="text-ink-muted">No reassessment requested.</p>}
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Visit timeline</h3>
            {timeline.length ? (
              <ol className="ml-1 border-l border-line">
                {timeline.map((a) => (
                  <li key={a.id} className="relative pb-3 pl-4 last:pb-0">
                    <i className="absolute -left-[4px] top-1.5 size-[7px] rounded-full bg-brand" />
                    <div>{a.detail}</div>
                    <div className="text-[11.5px] text-ink-muted">{dateTime(a.at)} · {a.staff}{a.reason ? ` · ${a.reason}` : ''}</div>
                  </li>
                ))}
              </ol>
            ) : <p className="text-ink-muted">Visit on {dateTime(p.arrivedAt)}{p.completedAt ? `, completed ${dateTime(p.completedAt)}` : ''}.</p>}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
          {p.status !== 'Completed' && (
            <>
              <button className={`btn ${isPending(p) ? 'btn-primary' : 'btn-outline'}`} onClick={() => { open(null); navigate(`/triage?token=${p.token}`); }}>Review patient</button>
              <button className={`btn ${isPending(p) ? 'btn-outline' : 'btn-primary'}`} disabled={p.status !== 'Waiting'} onClick={() => callPatient(p.token)}>Call patient</button>
              <button className="btn btn-outline" onClick={() => setAsking(true)}>Request reassessment</button>
              <button className="btn btn-outline" onClick={() => complete(p.token)}>Mark consultation complete</button>
              <a className="btn btn-ghost" href={`/patient/status/${p.token}`} target="_blank" rel="noreferrer">Patient screen <ExternalLink size={13} /></a>
            </>
          )}
          {p.status === 'Completed' && <span className="text-ink-muted">Consultation completed{p.completedAt ? ` · ${dateTime(p.completedAt)}` : ''}</span>}
        </div>
      </aside>

      {asking && (
        <Modal title={`Request reassessment · ${p.token}`} onClose={() => setAsking(false)}>
          <form onSubmit={(e) => { e.preventDefault(); requestReassessment(p.token, note.trim(), 'Staff'); setNote(''); setAsking(false); }}>
            <label className="label" htmlFor="ra">What should be rechecked?</label>
            <textarea id="ra" autoFocus required rows={3} className="input" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="btn btn-outline" onClick={() => setAsking(false)}>Cancel</button>
              <button className="btn btn-primary" disabled={!note.trim()}>Request</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
