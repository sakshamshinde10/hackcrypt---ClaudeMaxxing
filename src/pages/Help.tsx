import { Link } from 'react-router-dom';
import { PageHeader, Panel } from '../components/ui';
import { RECHECK_MINUTES } from '../services/queue';
import { RULES } from '../services/triage';
import { useStore } from '../store/useStore';
import { useT } from '../utils/i18n';

const STEPS: [string, string, string][] = [
  ['/dashboard', 'Overview', 'See the session, open alerts and the live queue.'],
  ['/register', 'Register', 'Enter a fictional patient by text or voice and analyse.'],
  ['/triage', 'Review', 'Approve or override. Overrides need a reason.'],
  ['/queue', 'Compare', 'Switch between arrival order and priority order.'],
  ['/patient/status', 'Reassess', 'On the patient screen, report worsening symptoms.'],
  ['/activity', 'Audit', 'Check the log and the staff alert.'],
];

export default function Help() {
  const t = useT();
  const first = useStore((s) => s.patients.find((p) => p.status === 'Waiting')?.token);
  return (
    <div className="max-w-4xl">
      <PageHeader title={t('Help & Documentation')} />
      <Panel title="Demonstration walkthrough">
        <ol className="px-5 pb-3">
          {STEPS.map(([to, title, text], i) => (
            <li key={to} className="flex items-center gap-3 border-t border-line py-2.5">
              <span className="w-4 tabular-nums text-ink-muted">{i + 1}</span>
              <span className="w-20 font-medium">{title}</span>
              <span className="flex-1">{text}</span>
              <Link className="btn btn-outline !h-7" to={to === '/patient/status' && first ? `/patient/status/${first}` : to}>Open</Link>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel className="mt-4" title="What is simulated">
        <ul className="list-disc space-y-1 px-9 pb-4">
          <li>Symptom extraction is a phrase list in English, Hindi and Marathi. It is not AI and will miss many phrasings.</li>
          <li>Triage rules are illustrative and have not been reviewed by clinicians.</li>
          <li>Data lives in this browser only. There is no server, login, encryption or real notification delivery.</li>
          <li>Patients, clinicians and figures are fictional.</li>
        </ul>
      </Panel>

      <Panel className="mt-4" title="Demonstration triage rules" note="first match wins">
        <div className="overflow-x-auto">
          <table className="table">
            <thead><tr><th>Rule</th><th>Condition</th><th>Tier</th><th>Department</th></tr></thead>
            <tbody>{RULES.map((r) => <tr key={r.id}><td className="whitespace-nowrap text-ink-muted">{r.id}</td><td>{r.text}</td><td>{r.urgency}</td><td>{r.department}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-ink-muted">
          Anything unrecognised, incomplete or negated that would otherwise be routine becomes “Needs verification”. Recheck reminders:
          Immediate {RECHECK_MINUTES.Immediate} min, Urgent {RECHECK_MINUTES.Urgent} min, Needs verification {RECHECK_MINUTES.Verify} min, Routine {RECHECK_MINUTES.Routine} min.
          A long wait never moves a patient above an emergency.
        </p>
      </Panel>
    </div>
  );
}
