import { Link } from 'react-router-dom';
import { Panel } from '../../components/ui';
import { DEPARTMENTS } from '../../data/seed';
import type { Patient } from '../../types';

export function DepartmentLoad({ waiting }: { waiting: Patient[] }) {
  const load = DEPARTMENTS.map((name) => ({ name, count: waiting.filter((p) => p.department === name).length }));
  const max = Math.max(1, ...load.map((l) => l.count));
  return (
    <Panel title="Department Load" note="waiting">
      <ul className="space-y-3 px-5 pb-4">
        {load.map((l) => (
          <li key={l.name}>
            <Link to={`/departments?open=${encodeURIComponent(l.name)}`} className="group block">
              <div className="mb-1 flex justify-between"><span className="group-hover:text-brand-hover">{l.name}</span><span className="tabular-nums text-ink-muted">{l.count}</span></div>
              <div className="h-1 rounded-full bg-app"><div className="h-1 rounded-full bg-brand" style={{ width: `${(l.count / max) * 100}%` }} /></div>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
