import { useState } from 'react';
import { Field, Modal } from '../../components/ui';
import { DEPARTMENTS } from '../../data/seed';
import { useStore } from '../../store/useStore';
import type { Department, Patient, Urgency } from '../../types';

type Mode = 'urgency' | 'department' | 'info' | 'escalate';
const TITLES: Record<Mode, string> = { urgency: 'Modify urgency', department: 'Change department', info: 'Request additional information', escalate: 'Escalate for immediate assessment' };

export function ReviewActions({ p, onDone }: { p: Patient; onDone: (message: string) => void }) {
  const { approve, override, requestInfo } = useStore();
  const [mode, setMode] = useState<Mode | null>(null);
  const [urgency, setUrgency] = useState<Urgency | ''>('');
  const [department, setDepartment] = useState<Department>(p.department);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const verify = p.suggestion.urgency === 'Verify';

  const start = (m: Mode) => { setMode(m); setUrgency(''); setDepartment(p.department); setReason(''); setError(''); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'urgency' && !urgency) return setError('Choose an urgency level.');
    if (mode === 'department' && department === p.department) return setError('Choose a different department.');
    if (!reason.trim()) return setError(mode === 'info' ? 'Enter the information needed.' : 'A reason is required and will be logged.');
    if (mode === 'urgency') { override(p.token, { urgency: urgency as Urgency }, reason.trim()); onDone(`${p.token}: urgency set to ${urgency}. Queue updated.`); }
    if (mode === 'department') { override(p.token, { department }, reason.trim()); onDone(`${p.token} moved to ${department}.`); }
    if (mode === 'info') { requestInfo(p.token, reason.trim()); onDone(`${p.token}: information requested.`); }
    if (mode === 'escalate') { override(p.token, { urgency: 'Immediate' }, reason.trim()); onDone(`${p.token} escalated for immediate assessment.`); }
    setMode(null);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={verify} onClick={() => { approve(p.token); onDone(`${p.token} approved. Queue updated.`); }}>Approve recommendation</button>
        <button className={`btn ${verify ? 'btn-primary' : 'btn-outline'}`} onClick={() => start('urgency')}>Modify urgency</button>
        <button className="btn btn-outline" onClick={() => start('department')}>Change department</button>
        <button className="btn btn-outline" onClick={() => start('info')}>Request information</button>
        <button className="btn btn-outline !border-crit/40 !text-crit" onClick={() => start('escalate')}>Escalate now</button>
      </div>
      {verify && <p className="mt-2 text-[12px] text-ink-muted">This case needs verification: choose the urgency level yourself after checking with the patient.</p>}

      {mode && (
        <Modal title={`${TITLES[mode]} · ${p.token}`} onClose={() => setMode(null)}>
          <form onSubmit={submit} className="space-y-3">
            {mode === 'urgency' && (
              <Field label="New urgency level">
                <select autoFocus className="input" value={urgency} onChange={(e) => setUrgency(e.target.value as Urgency)}>
                  <option value="">Select…</option>
                  <option value="Immediate">Immediate clinical review</option>
                  <option value="Urgent">Urgent clinical review</option>
                  <option value="Routine">Routine</option>
                </select>
              </Field>
            )}
            {mode === 'department' && (
              <Field label="Department">
                <select autoFocus className="input" value={department} onChange={(e) => setDepartment(e.target.value as Department)}>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
            )}
            <Field label={mode === 'info' ? 'Information needed' : 'Reason (required)'} error={error}>
              <textarea rows={3} className="input" value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn btn-outline" onClick={() => setMode(null)}>Cancel</button>
              <button className={`btn ${mode === 'escalate' ? 'btn-danger' : 'btn-primary'}`}>Confirm</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
