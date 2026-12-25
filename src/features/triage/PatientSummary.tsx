/** Patient information blocks shared by the drawer, review screen and registration result. */
import type { Patient } from '../../types';
import { UrgencyTag } from '../../components/ui';

export function PatientFacts({ p, extra = [] }: { p: Patient; extra?: [string, string][] }) {
  const rows: [string, string][] = [
    ['Patient ID', p.id],
    ['Age / gender', `${p.age} · ${p.gender}`],
    ['Contact', p.phone || 'Not provided'],
    ['Language', `${p.language} · ${p.inputMethod} intake`],
    ['Medical history', p.history || 'None provided'],
    ...extra,
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-[11.5px] text-ink-muted">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SymptomSummary({ p }: { p: Patient }) {
  return (
    <div>
      <h3 className="mb-1.5 font-semibold">Original description</h3>
      <blockquote className="rounded bg-app px-3 py-2 leading-relaxed">{p.transcript}</blockquote>
      <h3 className="mb-1.5 mt-4 font-semibold">Structured summary</h3>
      <table className="w-full text-[12.5px]">
        <tbody className="[&_td]:border-b [&_td]:border-line [&_td]:py-1.5 [&_td:first-child]:w-36 [&_td:first-child]:text-ink-muted">
          <tr>
            <td>Symptoms</td>
            <td>{p.extraction.symptoms.length ? p.extraction.symptoms.map((s) => s.label + (s.negated ? ' (negated, verify)' : '')).join(', ') : 'Not recognised'}</td>
          </tr>
          <tr><td>Duration</td><td>{p.extraction.duration ?? 'Not stated'}</td></tr>
          <tr><td>Severity (patient)</td><td>{p.extraction.severity}</td></tr>
        </tbody>
      </table>
      <p className="mt-1 text-[11px] text-ink-faint">{p.extraction.provider}</p>
    </div>
  );
}

export function Explanation({ p }: { p: Patient }) {
  const s = p.suggestion;
  return (
    <div className="rounded border border-line">
      <div className="border-b border-line px-3 py-2 font-semibold">Why was this patient flagged?</div>
      <div className="space-y-2.5 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-x-2">
          <UrgencyTag urgency={s.urgency} />
          <span className="text-ink-muted">suggested · {s.department}</span>
        </div>
        <ul className="list-disc space-y-0.5 pl-4">{s.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        <div>
          <span className="text-ink-muted">Matched demonstration rule {s.ruleId}: </span>{s.ruleText}
        </div>
        {s.missing.length > 0 && (
          <div className="rounded bg-warn-soft px-3 py-2">
            <div className="font-medium">Missing or uncertain</div>
            <ul className="list-disc pl-4">{s.missing.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}
