import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';
import { Empty, PageHeader, Panel, UrgencyTag } from '../components/ui';
import { DEPARTMENTS } from '../data/seed';
import { useDrawer, useStore } from '../store/useStore';
import { date } from '../utils';
import { useT } from '../utils/i18n';

const PAGE = 10;

export default function Records() {
  const patients = useStore((s) => s.patients);
  const open = useDrawer((s) => s.open);
  const t = useT();
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('');
  const [status, setStatus] = useState('');
  const [urgency, setUrgency] = useState('');
  const [page, setPage] = useState(0);

  const rows = [...patients]
    .sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt))
    .filter((p) =>
      (!dept || p.department === dept)
      && (!status || p.status === status)
      && (!urgency || (urgency === 'none' ? !p.approvedUrgency : p.approvedUrgency === urgency))
      && `${p.id} ${p.token} ${p.name} ${p.transcript} ${p.extraction.symptoms.map((s) => s.label).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const filter = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { set(e.target.value); setPage(0); };

  return (
    <>
      <PageHeader title={t('Patient Records')} sub="Synthetic visit history. Select a row to see the visit timeline." />
      <Panel>
        <div className="flex flex-wrap gap-2 px-5 py-3">
          <div className="relative w-64">
            <Search size={14} className="absolute left-2.5 top-2.5 text-ink-faint" />
            <input className="input !h-8 !pl-8" placeholder="Name, ID or symptom" aria-label="Search records" value={q} onChange={filter(setQ)} />
          </div>
          <select aria-label="Department" className="input !h-8 !w-auto" value={dept} onChange={filter(setDept)}><option value="">All departments</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select>
          <select aria-label="Urgency" className="input !h-8 !w-auto" value={urgency} onChange={filter(setUrgency)}>
            <option value="">All urgency levels</option><option>Immediate</option><option>Urgent</option><option>Routine</option><option value="none">Not yet approved</option>
          </select>
          <select aria-label="Visit status" className="input !h-8 !w-auto" value={status} onChange={filter(setStatus)}><option value="">All visit statuses</option><option>Waiting</option><option>In consultation</option><option>Completed</option></select>
        </div>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="table min-w-[900px]">
              <thead><tr><th>Patient ID</th><th>Name</th><th>Age</th><th>Visit date</th><th>Reported symptoms</th><th>Department</th><th>Approved urgency</th><th>Visit status</th></tr></thead>
              <tbody>
                {rows.slice(current * PAGE, (current + 1) * PAGE).map((p) => (
                  <tr key={p.id} tabIndex={0} className="cursor-pointer hover:bg-[#FAFBFC]" onClick={() => open(p.token)} onKeyDown={(e) => e.key === 'Enter' && open(p.token)}>
                    <td className="tabular-nums text-ink-muted">{p.id}</td>
                    <td className="whitespace-nowrap font-medium">{p.name}</td>
                    <td className="tabular-nums">{p.age}</td>
                    <td className="whitespace-nowrap">{date(p.arrivedAt)}</td>
                    <td><div className="max-w-[240px] truncate">{p.extraction.symptoms.map((s) => s.label).join(', ') || p.transcript}</div></td>
                    <td className="whitespace-nowrap">{p.department}</td>
                    <td>{p.approvedUrgency ? <UrgencyTag urgency={p.approvedUrgency} /> : <span className="text-ink-muted">Not yet approved</span>}</td>
                    <td className="whitespace-nowrap">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="No records match these filters." />}
        <div className="flex items-center justify-between border-t border-line px-5 py-2.5 text-ink-muted">
          <span>{rows.length ? `${current * PAGE + 1}–${Math.min(rows.length, (current + 1) * PAGE)} of ${rows.length}` : '0 records'}</span>
          <span className="flex items-center gap-2">
            <button className="btn btn-outline !h-7 !px-1.5" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft size={15} /></button>
            Page {current + 1} of {pages}
            <button className="btn btn-outline !h-7 !px-1.5" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}><ChevronRight size={15} /></button>
          </span>
        </div>
      </Panel>
    </>
  );
}
