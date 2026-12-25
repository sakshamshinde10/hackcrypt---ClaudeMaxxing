import { Download, Search } from 'lucide-react';
import { useState } from 'react';
import { Empty, PageHeader, Panel } from '../components/ui';
import { useDrawer, useStore } from '../store/useStore';
import type { ActivityType } from '../types';
import { dateTime } from '../utils';
import { useT } from '../utils/i18n';

const TYPES: ActivityType[] = ['Registration', 'Recommendation', 'Approval', 'Override', 'Department change', 'Reassessment', 'Information request', 'Call', 'Completion'];

export default function ActivityLogs() {
  const activities = useStore((s) => s.activities);
  const open = useDrawer((s) => s.open);
  const t = useT();
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(20);
  const rows = activities.filter((a) => (!type || a.type === type) && `${a.token} ${a.staff} ${a.detail} ${a.reason ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()));

  const exportCsv = () => {
    // Prefix formula characters so spreadsheet apps treat patient text as text.
    const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
    const csv = [['Time', 'Action', 'Token', 'Staff', 'Detail', 'Reason'], ...rows.map((a) => [a.at, a.type, a.token, a.staff, a.detail, a.reason ?? ''])]
      .map((r) => r.map(cell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'triage-ai-activity.csv' });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader title={t('Activity Logs')} sub="Audit trail of registrations, recommendations and staff decisions.">
        <button className="btn btn-outline" onClick={exportCsv} disabled={!rows.length}><Download size={14} /> Export CSV</button>
      </PageHeader>
      <Panel>
        <div className="flex flex-wrap gap-2 px-5 py-3">
          <div className="relative w-64">
            <Search size={14} className="absolute left-2.5 top-2.5 text-ink-faint" />
            <input className="input !h-8 !pl-8" placeholder="Token, staff or reason" aria-label="Search activity" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select aria-label="Action type" className="input !h-8 !w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="">All actions</option>{TYPES.map((x) => <option key={x}>{x}</option>)}</select>
        </div>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="table min-w-[860px]">
              <thead><tr><th>Time</th><th>Action</th><th>Token</th><th>Staff member</th><th>Detail</th><th>Reason / note</th></tr></thead>
              <tbody>
                {rows.slice(0, limit).map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap tabular-nums text-ink-muted">{dateTime(a.at)}</td>
                    <td className="whitespace-nowrap font-medium">{a.type}</td>
                    <td><button className="hover:text-brand-hover" onClick={() => open(a.token)}>{a.token}</button></td>
                    <td className="whitespace-nowrap">{a.staff}</td>
                    <td>{a.detail}</td>
                    <td className="max-w-[260px] text-ink-muted">{a.reason ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="No activity matches." />}
        {rows.length > limit && (
          <div className="border-t border-line px-5 py-2.5 text-center"><button className="btn btn-ghost" onClick={() => setLimit(limit + 20)}>Show more ({rows.length - limit} left)</button></div>
        )}
      </Panel>
    </>
  );
}
