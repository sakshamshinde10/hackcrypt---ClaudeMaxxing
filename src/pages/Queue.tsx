import { Search, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { PageHeader, Panel, Segmented } from '../components/ui';
import { DEPARTMENTS } from '../data/seed';
import { PatientTable } from '../features/queue/PatientTable';
import { activeQueue, displayUrgency, isAlert, isPending } from '../services/queue';
import { useDrawer, useStore } from '../store/useStore';
import type { Patient, Urgency } from '../types';
import { cx } from '../utils';
import { useT } from '../utils/i18n';

type Tile = 'all' | Urgency | 'pending';

const TILES: [Tile, string, (p: Patient) => boolean][] = [
  ['all', 'All patients', () => true],
  ['Immediate', 'Immediate review', (p) => displayUrgency(p) === 'Immediate'],
  ['Urgent', 'Urgent review', (p) => displayUrgency(p) === 'Urgent'],
  ['Routine', 'Routine', (p) => displayUrgency(p) === 'Routine'],
  ['pending', 'Awaiting verification', (p) => isPending(p)],
];

export default function Queue() {
  const patients = useStore((s) => s.patients);
  const open = useDrawer((s) => s.open);
  const t = useT();
  const [mode, setMode] = useState<'Arrival Order' | 'Approved Priority Order'>('Approved Priority Order');
  const [tile, setTile] = useState<Tile>('all');
  const [dept, setDept] = useState('');
  const [urgency, setUrgency] = useState('');
  const [review, setReview] = useState('');
  const [q, setQ] = useState('');

  const all = activeQueue(patients);
  const byArrival = activeQueue(patients, 'arrival');
  const arrivalIndex = Object.fromEntries(byArrival.map((p, i) => [p.token, i]));
  const moved = Object.fromEntries(all.map((p, i) => [p.token, arrivalIndex[p.token] - i]));
  const priority = mode === 'Approved Priority Order';
  const alerts = patients.filter(isAlert);
  const tileTest = TILES.find((x) => x[0] === tile)![2];

  const rows = (priority ? all : byArrival).filter((p) =>
    tileTest(p)
    && (!dept || p.department === dept)
    && (!urgency || displayUrgency(p) === urgency)
    && (!review || p.reviewStatus === review)
    && `${p.token} ${p.name}`.toLowerCase().includes(q.trim().toLowerCase()));

  const filtered = tile !== 'all' || dept || urgency || review || q;

  return (
    <>
      <PageHeader title={t('Live Queue')} sub="Priority: approved urgency first, then arrival time. Unreviewed tiers are marked “suggested”.">
        <Segmented options={['Arrival Order', 'Approved Priority Order'] as const} value={mode} onChange={setMode} />
      </PageHeader>

      {alerts.length > 0 && (
        <div role="alert" className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-crit/30 bg-crit-soft px-4 py-2.5">
          <TriangleAlert size={16} className="text-crit" />
          <span className="font-semibold text-crit">Immediate staff attention</span>
          {alerts.map((p) => <button key={p.token} className="underline underline-offset-2" onClick={() => open(p.token)}>{p.token} · {p.name}</button>)}
          <span className="text-ink-muted">These bypass ordinary queue processing.</span>
        </div>
      )}

      <div className="panel mb-4 grid grid-cols-2 divide-x divide-line sm:grid-cols-5">
        {TILES.map(([id, label, test]) => (
          <button key={id} onClick={() => setTile(id)} aria-pressed={tile === id} className={cx('px-5 py-3 text-left', tile === id && 'bg-brand-soft')}>
            <div className="text-[12px] text-ink-muted">{label}</div>
            <div className={cx('text-[26px] font-semibold tabular-nums', id === 'Immediate' && all.some(test) && 'text-crit')}>{all.filter(test).length}</div>
          </button>
        ))}
      </div>

      <Panel>
        <div className="flex flex-wrap gap-2 px-5 py-3">
          <div className="relative w-56">
            <Search size={14} className="absolute left-2.5 top-2.5 text-ink-faint" />
            <input className="input !h-8 !pl-8" placeholder="Token or patient name" aria-label="Search queue" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select aria-label="Department" className="input !h-8 !w-auto" value={dept} onChange={(e) => setDept(e.target.value)}>
            <option value="">All departments</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select aria-label="Urgency" className="input !h-8 !w-auto" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
            <option value="">All urgency levels</option><option value="Immediate">Immediate</option><option value="Urgent">Urgent</option><option value="Verify">Needs verification</option><option value="Routine">Routine</option>
          </select>
          <select aria-label="Review status" className="input !h-8 !w-auto" value={review} onChange={(e) => setReview(e.target.value)}>
            <option value="">All review statuses</option><option value="Pending">Awaiting review</option><option>Approved</option><option>Overridden</option><option>Info requested</option>
          </select>
          {filtered && <button className="btn btn-ghost" onClick={() => { setTile('all'); setDept(''); setUrgency(''); setReview(''); setQ(''); }}>Clear filters</button>}
          <span className="ml-auto self-center text-[12px] text-ink-muted">
            {priority ? 'Arrows show places gained or lost against a plain token queue.' : 'Conventional token queue: served strictly by arrival.'}
          </span>
        </div>
        <PatientTable patients={rows} showPosition moved={priority && !filtered ? moved : undefined} />
      </Panel>
    </>
  );
}
