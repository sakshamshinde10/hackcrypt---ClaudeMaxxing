import { useState } from 'react';
import { Bars, TrendChart } from '../components/charts';
import { PageHeader, Panel, Segmented } from '../components/ui';
import { DEPARTMENTS } from '../data/seed';
import { arrivalsByDay, arrivalsByHour } from '../features/analytics/series';
import { displayUrgency, isActive, waitingMinutes } from '../services/queue';
import { useStore } from '../store/useStore';
import type { Language, Patient, Urgency } from '../types';
import { inSession, useNow } from '../utils';
import { useT } from '../utils/i18n';

const TIERS: [Urgency, string, string][] = [['Immediate', 'Immediate', '#DC4C4C'], ['Urgent', 'Urgent', '#D99A28'], ['Verify', 'Verify', '#B4B7C0'], ['Routine', 'Routine', '#249B70']];

export default function Analytics() {
  const { patients, activities } = useStore();
  const now = useNow();
  const t = useT();
  const [range, setRange] = useState<'Today' | 'Week'>('Today');
  const set = patients.filter((p) => (range === 'Today' ? inSession(p.arrivedAt, now) : now - Date.parse(p.arrivedAt) < 7 * 86400000));
  const since = now - (range === 'Today' ? 12 * 3600000 : 7 * 86400000);
  const logs = activities.filter((a) => Date.parse(a.at) >= since);

  const tierOf = (p: Patient) => displayUrgency(p);
  const waits = TIERS.map(([tier, label, color]) => {
    const group = set.filter((p) => tierOf(p) === tier);
    return { label, color, value: group.length ? Math.round(group.reduce((s, p) => s + waitingMinutes(p, now), 0) / group.length) : 0 };
  });
  const count = (type: string) => logs.filter((a) => a.type === type).length;

  return (
    <>
      <PageHeader title={t('Analytics')} sub="Demonstration data only. These figures do not show real clinical or operational improvement.">
        <Segmented options={['Today', 'Week'] as const} value={range} onChange={setRange} />
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="lg:col-span-2" title={range === 'Today' ? 'Hourly patient arrivals' : 'Daily patient arrivals'} note={`${set.length} registrations`}>
          <div className="px-3 pb-3"><TrendChart name="Arrivals" data={range === 'Today' ? arrivalsByHour(patients, now) : arrivalsByDay(patients, now)} /></div>
        </Panel>
        <Panel title="Patients by urgency" note="count">
          <div className="px-3 pb-3"><Bars name="Patients" data={TIERS.map(([tier, label, color]) => ({ label, color, value: set.filter((p) => tierOf(p) === tier).length }))} /></div>
        </Panel>
        <Panel title="Average waiting time by urgency" note="minutes until called">
          <div className="px-3 pb-3"><Bars name="Minutes" data={waits} /></div>
        </Panel>
        <Panel title="Department workload" note="active patients">
          <div className="px-3 pb-3">
            <Bars name="Patients" data={DEPARTMENTS.map((d) => ({ label: d === 'General Medicine' ? 'Medicine' : d === 'Orthopaedics' ? 'Ortho' : d === 'Dermatology' ? 'Derma' : d, value: patients.filter((p) => isActive(p) && p.department === d).length }))} />
          </div>
        </Panel>
        <Panel title="Registration volume by language" note="count">
          <div className="px-3 pb-3"><Bars name="Registrations" data={(['English', 'Hindi', 'Marathi'] as Language[]).map((l) => ({ label: l, value: set.filter((p) => p.language === l).length }))} /></div>
        </Panel>
        <Panel className="lg:col-span-2" title="Clinical review" note="from the activity log">
          <div className="grid grid-cols-2 divide-x divide-line border-t border-line sm:grid-cols-4">
            {([['Approvals', count('Approval')], ['Priority overrides', count('Override')], ['Department changes', count('Department change')], ['Reassessment requests', count('Reassessment')]] as const).map(([label, value]) => (
              <div key={label} className="px-5 py-3.5">
                <div className="text-[12px] text-ink-muted">{label}</div>
                <div className="text-[26px] font-semibold tabular-nums">{value}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
