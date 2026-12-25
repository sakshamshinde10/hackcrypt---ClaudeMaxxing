import { Clock3, TriangleAlert, UserPlus, Users, Hourglass } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendChart } from '../components/charts';
import { Empty, Metric, PageHeader, Panel, Segmented } from '../components/ui';
import { arrivalsByDay, arrivalsByHour } from '../features/analytics/series';
import { DepartmentLoad } from '../features/departments/DepartmentLoad';
import { PatientTable } from '../features/queue/PatientTable';
import { activeQueue, isAlert, isPending, recheckDue, waitingMinutes } from '../services/queue';
import { useDrawer, useStore } from '../store/useStore';
import { inSession, time, useNow } from '../utils';
import { useT } from '../utils/i18n';

export default function Overview() {
  const { patients, activities } = useStore();
  const open = useDrawer((s) => s.open);
  const now = useNow();
  const t = useT();
  const [range, setRange] = useState<'Today' | 'Week'>('Today');

  const today = patients.filter((p) => inSession(p.arrivedAt, now));
  const queue = activeQueue(patients);
  const waiting = queue.filter((p) => p.status === 'Waiting');
  const alerts = patients.filter(isAlert);
  const unreviewed = queue.filter(isPending).length;
  const average = waiting.length ? Math.round(waiting.reduce((s, p) => s + waitingMinutes(p, now), 0) / waiting.length) : 0;

  return (
    <>
      <PageHeader title={t('Overview')} sub="Today's OPD session · demonstration data">
        <Link to="/register" className="btn btn-primary"><UserPlus size={14} /> Register patient</Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric icon={Users} label="Patients today" value={today.length} note={`${today.filter((p) => p.status === 'Completed').length} consultations completed`} />
        <Metric icon={Hourglass} label="Patients waiting" value={waiting.length} note={`${unreviewed} awaiting staff review`} />
        <Metric icon={TriangleAlert} tone={alerts.length ? 'crit' : undefined} label="Immediate review alerts" value={alerts.length}
          note={alerts.length ? <button className="text-crit underline underline-offset-2" onClick={() => open(alerts[0].token)}>See {alerts[0].token} now</button> : 'No open alerts'} />
        <Metric icon={Clock3} label="Average waiting time" value={<>{average}<span className="text-[14px] font-medium text-ink-muted"> min</span></>} note={`${waiting.filter((p) => recheckDue(p, now)).length} patients due for a recheck`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title="Patient Flow Analytics" note="registrations" actions={<Segmented options={['Today', 'Week'] as const} value={range} onChange={setRange} />}>
          <div className="px-3 pb-3"><TrendChart name="Registrations" data={range === 'Today' ? arrivalsByHour(patients, now) : arrivalsByDay(patients, now)} /></div>
        </Panel>
        <DepartmentLoad waiting={waiting} />
      </div>

      <Panel className="mt-4" title="Live Patient Queue" note={`priority order · showing ${Math.min(8, queue.length)} of ${queue.length}`} actions={<Link to="/queue" className="btn btn-outline">Open full queue</Link>}>
        <PatientTable patients={queue.slice(0, 8)} emptyText="The queue is empty." />
      </Panel>

      <Panel className="mt-4" title="Recent Activity" actions={<Link to="/activity" className="btn btn-ghost">View all</Link>}>
        {activities.length ? (
          <ul className="grid gap-x-8 px-5 pb-3 lg:grid-cols-2">
            {activities.filter((a) => a.type !== 'Recommendation').slice(0, 8).map((a) => (
              <li key={a.id} className="flex items-baseline gap-3 border-t border-line py-2">
                <span className="w-16 shrink-0 tabular-nums text-ink-muted">{time(a.at)}</span>
                <button className="w-12 shrink-0 text-left font-medium hover:text-brand-hover" onClick={() => open(a.token)}>{a.token}</button>
                <span className="min-w-0 truncate" title={a.detail}>{a.detail}</span>
              </li>
            ))}
          </ul>
        ) : <Empty text="No activity yet." />}
      </Panel>
    </>
  );
}
