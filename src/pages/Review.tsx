import { Check } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Empty, PageHeader, Panel, PatientUrgency, ReviewTag } from '../components/ui';
import { Explanation, PatientFacts, SymptomSummary } from '../features/triage/PatientSummary';
import { ReviewActions } from '../features/triage/ReviewActions';
import { activeQueue, isPending, needsReassessment, waitingMinutes } from '../services/queue';
import { useStore } from '../store/useStore';
import { cx, duration, useNow } from '../utils';
import { useT } from '../utils/i18n';

export default function Review() {
  const patients = useStore((s) => s.patients);
  const [params, setParams] = useSearchParams();
  const [message, setMessage] = useState('');
  const now = useNow();
  const t = useT();

  const pending = activeQueue(patients).filter(isPending);
  const asked = patients.find((p) => p.token === params.get('token') && p.status !== 'Completed');
  const selected = asked ?? pending[0];
  const select = (token: string) => { setParams({ token }); setMessage(''); };

  const done = (text: string) => {
    setMessage(text);
    // Stay on this patient so the outcome is visible.
    if (selected) setParams({ token: selected.token });
  };

  return (
    <>
      <PageHeader title={t('Triage Review')} sub="Suggestions stay provisional until a staff member decides." />
      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Panel title="Awaiting review" note={String(pending.length)} className="self-start overflow-hidden">
          <div className="max-h-[calc(100vh-200px)] overflow-y-auto border-t border-line">
            {pending.length ? pending.map((p) => (
              <button key={p.token} onClick={() => select(p.token)} aria-current={p.token === selected?.token}
                className={cx('block w-full border-b border-line px-5 py-2.5 text-left last:border-0', p.token === selected?.token ? 'bg-brand-soft' : 'hover:bg-app')}>
                <div className="flex justify-between gap-2">
                  <span className="truncate"><b className="font-medium">{p.token}</b> · {p.name}</span>
                  <span className="shrink-0 text-[11.5px] text-ink-muted">{duration(waitingMinutes(p, now))}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-[12px]">
                  <PatientUrgency p={p} />
                  {needsReassessment(p) && <ReviewTag p={p} />}
                </div>
              </button>
            )) : <Empty text="Nothing is waiting for review." />}
          </div>
        </Panel>

        <Panel className="self-start">
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
                <div>
                  <div className="text-[16px] font-semibold">{selected.token} · {selected.name}</div>
                  <div className="mt-1 flex items-center gap-2 text-[12px]"><PatientUrgency p={selected} /><ReviewTag p={selected} /></div>
                </div>
                <div className="text-right text-[12px] text-ink-muted">Current department<div className="text-[13px] text-ink">{selected.department}</div></div>
              </div>

              {message && <div role="status" className="flex items-center gap-2 border-b border-line bg-ok-soft px-5 py-2.5 text-ok"><Check size={15} /> {message}</div>}
              {needsReassessment(selected) && (
                <div className="border-b border-line bg-crit-soft px-5 py-2.5">
                  <b className="font-semibold text-crit">Reassessment requested: </b>
                  {selected.reassessments.filter((r) => !r.resolvedAt).map((r) => r.note).join(' · ')}
                </div>
              )}

              <div className="border-b border-line px-5 py-4"><ReviewActions key={selected.token} p={selected} onDone={done} /></div>

              <div className="grid gap-5 p-5 xl:grid-cols-2">
                <div className="space-y-4">
                  <PatientFacts p={selected} extra={[['Duration', selected.extraction.duration ?? 'Not stated'], ['Severity', selected.extraction.severity]]} />
                  <SymptomSummary p={selected} />
                </div>
                <div><Explanation p={selected} /></div>
              </div>
            </>
          ) : <Empty text="All recommendations have been reviewed." />}
        </Panel>
      </div>
    </>
  );
}
