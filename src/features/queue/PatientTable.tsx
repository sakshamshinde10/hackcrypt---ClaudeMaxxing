import { ArrowDown, ArrowUp, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Empty, ReviewTag, UrgencyTag } from '../../components/ui';
import { displayUrgency, isAlert, isPending, recheckDue, waitingMinutes } from '../../services/queue';
import { useDrawer } from '../../store/useStore';
import type { Patient } from '../../types';
import { cx, duration, useNow } from '../../utils';

interface Props {
  patients: Patient[];
  /** Places moved compared with arrival order (positive = moved up). */
  moved?: Record<string, number>;
  showPosition?: boolean;
  emptyText?: string;
}

export function PatientTable({ patients, moved, showPosition, emptyText = 'No patients match.' }: Props) {
  const now = useNow();
  const open = useDrawer((s) => s.open);
  const navigate = useNavigate();
  if (!patients.length) return <Empty text={emptyText} />;
  return (
    <div className="overflow-x-auto">
      <table className="table min-w-[820px] [&_td]:!px-2 [&_th]:!px-2 [&_tr>*:first-child]:!pl-5 [&_tr>*:last-child]:!pr-5">
        <thead>
          <tr>
            {showPosition && <th>#</th>}
            <th>Token</th><th>Patient</th><th>Reported symptoms</th><th>Urgency</th><th>Department</th><th>Waiting</th><th>Review</th><th className="text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p, i) => {
            const delta = moved?.[p.token] ?? 0;
            return (
              <tr key={p.token} tabIndex={0} onClick={() => open(p.token)} onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && open(p.token)}
                className={cx('cursor-pointer', isAlert(p) && isPending(p) ? 'bg-crit-soft/60 hover:bg-crit-soft' : 'hover:bg-[#FAFBFC]')}>
                {showPosition && (
                  <td className="whitespace-nowrap tabular-nums text-ink-muted">
                    {i + 1}
                    {delta !== 0 && (
                      <span className={cx('ml-1.5 inline-flex items-center text-[11px]', delta > 0 ? 'text-ok' : 'text-ink-faint')} title={`${Math.abs(delta)} places ${delta > 0 ? 'earlier' : 'later'} than arrival order`}>
                        {delta > 0 ? <ArrowUp size={11} /> : <ArrowDown size={11} />}{Math.abs(delta)}
                      </span>
                    )}
                  </td>
                )}
                <td className="whitespace-nowrap font-medium tabular-nums">{p.token}</td>
                <td className="whitespace-nowrap">
                  {p.name}
                  <div className="text-[11.5px] text-ink-muted">{p.age} · {p.gender} · {p.language}</div>
                </td>
                <td><div className="max-w-[124px] truncate 2xl:max-w-[300px]" title={p.transcript}>{p.extraction.symptoms.filter((s) => !s.negated).map((s) => s.label).join(', ') || p.transcript}</div></td>
                <td><UrgencyTag urgency={displayUrgency(p)} />{isPending(p) && <div className="pl-[13px] text-[11.5px] text-ink-muted">suggested</div>}</td>
                <td className="whitespace-nowrap">{p.department}</td>
                <td className="whitespace-nowrap tabular-nums">
                  {p.status === 'In consultation' ? <span className="text-ink-muted">In consultation</span> : (
                    <span className="inline-flex items-center gap-1">
                      {duration(waitingMinutes(p, now))}
                      {recheckDue(p, now) && <span title="Recheck due"><Clock size={12} className="text-warn" /></span>}
                    </span>
                  )}
                </td>
                <td><ReviewTag p={p} /></td>
                <td className="text-right" onClick={(e) => e.stopPropagation()}>
                  {isPending(p)
                    ? <button className="btn btn-primary !h-7" onClick={() => navigate(`/triage?token=${p.token}`)}>Review</button>
                    : <button className="btn btn-outline !h-7" onClick={() => open(p.token)}>Open</button>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
