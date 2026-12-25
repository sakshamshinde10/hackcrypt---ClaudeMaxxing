import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Empty, Field, Modal, PageHeader, Panel, PatientUrgency, ReviewTag } from '../components/ui';
import { CLINICIANS, DEPARTMENTS } from '../data/seed';
import { activeQueue, isAlert, waitingMinutes } from '../services/queue';
import { useDrawer, useStore } from '../store/useStore';
import type { Department, Patient } from '../types';
import { cx, duration, useNow } from '../utils';
import { useT } from '../utils/i18n';

export default function Departments() {
  const { patients, override } = useStore();
  const openPatient = useDrawer((s) => s.open);
  const now = useNow();
  const t = useT();
  const [params, setParams] = useSearchParams();
  const selected = (params.get('open') as Department | null) ?? 'General Medicine';
  const [moving, setMoving] = useState<Patient | null>(null);
  const [target, setTarget] = useState<Department>('General Medicine');
  const [reason, setReason] = useState('');

  const rows = DEPARTMENTS.map((name) => {
    const mine = activeQueue(patients).filter((p) => p.department === name);
    const waiting = mine.filter((p) => p.status === 'Waiting').length;
    const clinicians = CLINICIANS[name];
    const load = Math.min(100, Math.round((waiting / (clinicians * 3)) * 100));
    const status = mine.some(isAlert) ? ['Alert', 'text-crit'] : load >= 75 ? ['Busy', 'text-warn'] : ['Normal', 'text-ok'];
    return { name, waiting, consulting: mine.length - waiting, clinicians, load, status };
  });
  const queue = activeQueue(patients).filter((p) => p.department === selected);

  return (
    <>
      <PageHeader title={t('Departments')} sub="Clinician numbers are synthetic. Load = waiting patients against three per clinician." />
      <Panel>
        <div className="overflow-x-auto">
          <table className="table min-w-[720px]">
            <thead><tr><th>Department</th><th>Waiting</th><th>In consultation</th><th>Clinicians available</th><th className="w-56">Estimated load</th><th>Status</th><th className="text-right">Queue</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className={cx(r.name === selected && 'bg-brand-soft/60')}>
                  <td className="font-medium">{r.name}</td>
                  <td className="tabular-nums">{r.waiting}</td>
                  <td className="tabular-nums">{r.consulting}</td>
                  <td className="tabular-nums">{r.clinicians}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="h-1 flex-1 rounded-full bg-app"><div className="h-1 rounded-full bg-brand" style={{ width: `${r.load}%` }} /></div>
                      <span className="w-9 text-right tabular-nums text-ink-muted">{r.load}%</span>
                    </div>
                  </td>
                  <td className={cx('font-medium', r.status[1])}>{r.status[0]}</td>
                  <td className="text-right"><button className={`btn !h-7 ${r.name === selected ? 'btn-primary' : 'btn-outline'}`} onClick={() => setParams({ open: r.name })}>Open</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel className="mt-4" title={`${selected} queue`} note={`${queue.length} patients`}>
        {queue.length ? (
          <div className="overflow-x-auto">
            <table className="table min-w-[720px]">
              <thead><tr><th>Token</th><th>Patient</th><th>Urgency</th><th>Waiting</th><th>Review</th><th className="text-right">Action</th></tr></thead>
              <tbody>
                {queue.map((p) => (
                  <tr key={p.token}>
                    <td className="font-medium">{p.token}</td>
                    <td><button className="hover:text-brand-hover" onClick={() => openPatient(p.token)}>{p.name}</button></td>
                    <td><PatientUrgency p={p} /></td>
                    <td className="tabular-nums">{p.status === 'Waiting' ? duration(waitingMinutes(p, now)) : p.status}</td>
                    <td><ReviewTag p={p} /></td>
                    <td className="text-right"><button className="btn btn-outline !h-7" onClick={() => { setMoving(p); setTarget(selected); setReason(''); }}>Reassign</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="No patients assigned to this department." />}
      </Panel>

      {moving && (
        <Modal title={`Reassign ${moving.token}`} onClose={() => setMoving(null)}>
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); override(moving.token, { department: target }, reason.trim()); setMoving(null); }}>
            <Field label="New department">
              <select className="input" value={target} onChange={(e) => setTarget(e.target.value as Department)}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select>
            </Field>
            <Field label="Reason (required)"><textarea rows={2} className="input" value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
            <p className="text-ink-muted">Move {moving.name} from {moving.department} to {target}?</p>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn btn-outline" onClick={() => setMoving(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={target === moving.department || !reason.trim()}>Confirm reassignment</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
