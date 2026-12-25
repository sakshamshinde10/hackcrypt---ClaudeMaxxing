import { X, type LucideIcon } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import type { Patient, Urgency } from '../types';
import { displayUrgency, isPending, needsReassessment } from '../services/queue';
import { cx } from '../utils';

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.01em]">{title}</h1>
        {sub && <p className="mt-0.5 text-[12.5px] text-ink-muted">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, note, actions, children, className }: { title?: string; note?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('panel min-w-0', className)}>
      {title && (
        <div className="panel-head">
          <div className="flex items-baseline gap-2">
            <h2 className="panel-title">{title}</h2>
            {note && <span className="text-[11.5px] text-ink-muted">{note}</span>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Metric({ icon: Icon, label, value, note, tone }: { icon: LucideIcon; label: string; value: ReactNode; note: ReactNode; tone?: 'crit' }) {
  return (
    <div className="panel px-5 py-4">
      <div className="flex items-center gap-2 text-[13px]">
        <Icon size={15} strokeWidth={1.6} className={tone === 'crit' ? 'text-crit' : 'text-ink-muted'} />
        {label}
      </div>
      <div className={cx('mt-2 text-[27px] font-semibold leading-none tabular-nums', tone === 'crit' && 'text-crit')}>{value}</div>
      <div className="mt-2 text-[12px] text-ink-muted">{note}</div>
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded border border-line bg-white p-0.5">
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}
          className={cx('h-7 rounded px-2.5 text-[12px]', o === value ? 'bg-brand font-medium text-white shadow-active' : 'text-ink-muted hover:text-ink')}>
          {o}
        </button>
      ))}
    </div>
  );
}

const URGENCY_STYLE: Record<Urgency, [string, string, string]> = {
  Immediate: ['bg-crit', 'text-crit', 'Immediate'],
  Urgent: ['bg-warn', 'text-[#A8741A]', 'Urgent'],
  Verify: ['border border-ink-muted bg-white', 'text-ink', 'Needs verification'],
  Routine: ['bg-ok', 'text-ok', 'Routine'],
};

export function UrgencyTag({ urgency, suggested }: { urgency: Urgency; suggested?: boolean }) {
  const [dot, text, label] = URGENCY_STYLE[urgency];
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap font-medium', text)}>
      <i className={cx('size-[7px] rounded-full', dot)} />
      {label}
      {suggested && <span className="font-normal text-ink-muted">· suggested</span>}
    </span>
  );
}

export const PatientUrgency = ({ p }: { p: Patient }) => <UrgencyTag urgency={displayUrgency(p)} suggested={isPending(p)} />;

export function ReviewTag({ p }: { p: Patient }) {
  if (needsReassessment(p)) return <span className="whitespace-nowrap rounded bg-crit-soft px-1.5 py-0.5 text-[11.5px] font-medium text-crit">Reassess</span>;
  const style = p.reviewStatus === 'Approved' ? 'bg-ok-soft text-ok' : p.reviewStatus === 'Overridden' ? 'bg-brand-soft text-brand-hover' : 'bg-app text-ink-muted';
  return <span className={cx('whitespace-nowrap rounded px-1.5 py-0.5 text-[11.5px] font-medium', style)}>{p.reviewStatus === 'Pending' ? 'Awaiting' : p.reviewStatus}</span>;
}

export const Empty = ({ text }: { text: string }) => <div className="px-5 py-10 text-center text-[12.5px] text-ink-muted">{text}</div>;

export const Field = ({ label, error, children }: { label: string; error?: string; children: ReactNode }) => (
  <label className="block">
    <span className="label">{label}</span>
    {children}
    {error && <span className="error block">{error}</span>}
  </label>
);

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-md rounded-lg bg-white shadow-pop">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="panel-title">{title}</h2>
          <button className="btn btn-ghost !px-1.5" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
