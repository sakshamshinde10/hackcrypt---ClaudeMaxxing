/**
 * A scaled, non-interactive rendering of the real dashboard components, fed with
 * fresh synthetic seed data (never with anything entered in this browser).
 */
import { Clock3, Hourglass, TriangleAlert, Users } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { TrendChart } from '../../components/charts';
import { Metric, Panel } from '../../components/ui';
import { createSeed } from '../../data/seed';
import { Logo, NAV } from '../../layouts/AppShell';
import { activeQueue, isAlert, waitingMinutes } from '../../services/queue';
import { cx, inSession } from '../../utils';
import { arrivalsByHour } from '../analytics/series';
import { DepartmentLoad } from '../departments/DepartmentLoad';
import { PatientTable } from '../queue/PatientTable';

const WIDTH = 1200;
const HEIGHT = 790;

export function DashboardPreview() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const { patients, now } = useMemo(() => ({ patients: createSeed().patients, now: Date.now() }), []);
  const queue = activeQueue(patients);
  const waiting = queue.filter((p) => p.status === 'Waiting');

  useEffect(() => {
    const el = box.current!;
    el.setAttribute('inert', '');
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / WIDTH));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="min-w-0">
      <div ref={box} role="img" aria-label="Preview of the TRIAGE.AI staff dashboard with synthetic patients" className="pointer-events-none select-none overflow-hidden whitespace-normal rounded-lg text-[13px] border border-line bg-app shadow-pop" style={{ height: HEIGHT * scale }}>
        <div className="flex origin-top-left" style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})` }}>
          <div className="w-[210px] shrink-0 border-r border-line bg-white px-2.5 py-4">
            <div className="px-2.5 pb-3"><Logo /></div>
            {NAV.flatMap(([, items]) => items).map(([to, label, Icon]) => (
              <div key={to} className={cx('mb-0.5 flex h-9 items-center gap-2.5 rounded-lg px-3', to === '/dashboard' ? 'bg-brand text-white shadow-active' : 'text-[#6B7080]')}>
                <Icon size={16} strokeWidth={1.6} /> {label}
              </div>
            ))}
          </div>
          <div className="min-w-0 flex-1 space-y-4 p-5">
            <div className="text-[23px] font-semibold">Overview</div>
            <div className="grid grid-cols-4 gap-4">
              <Metric icon={Users} label="Patients today" value={patients.filter((p) => inSession(p.arrivedAt, now)).length} note="current session" />
              <Metric icon={Hourglass} label="Patients waiting" value={waiting.length} note="across departments" />
              <Metric icon={TriangleAlert} tone="crit" label="Immediate alerts" value={patients.filter(isAlert).length} note="see patient now" />
              <Metric icon={Clock3} label="Average waiting" value={Math.round(waiting.reduce((s, p) => s + waitingMinutes(p, now), 0) / waiting.length)} note="minutes" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Panel className="col-span-2" title="Patient Flow Analytics" note="registrations"><div className="px-3 pb-2"><TrendChart name="Registrations" height={196} data={arrivalsByHour(patients, now)} /></div></Panel>
              <DepartmentLoad waiting={waiting} />
            </div>
            <Panel title="Live Patient Queue" note="priority order"><PatientTable patients={queue.slice(0, 4)} /></Panel>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-[12px] text-ink-muted">The working application, shown with synthetic demonstration data.</figcaption>
    </figure>
  );
}
