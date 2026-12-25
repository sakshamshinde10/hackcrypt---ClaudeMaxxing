/**
 * ILLUSTRATIVE demonstration rules. They are not clinical guidance and have not
 * been reviewed by clinicians. Output is always a suggestion for staff review.
 */
import type { Department, Extraction, Suggestion, Urgency } from '../types';

interface Rule {
  id: string;
  text: string;
  urgency: Exclude<Urgency, 'Verify'>;
  department: Department;
  when: (has: (id: string) => boolean, x: Extraction) => boolean;
}

/** Ordered from most to least urgent; the first match wins. */
export const RULES: Rule[] = [
  { id: 'DEMO-IMM-01', text: 'Chest pain together with sweating or breathing difficulty', urgency: 'Immediate', department: 'Emergency', when: (h) => h('chest_pain') && (h('sweating') || h('breathless')) },
  { id: 'DEMO-IMM-02', text: 'Breathing difficulty reported', urgency: 'Immediate', department: 'Emergency', when: (h) => h('breathless') },
  { id: 'DEMO-IMM-03', text: 'Fainting, seizure, or sudden face, limb or speech change', urgency: 'Immediate', department: 'Emergency', when: (h) => h('fainting') || h('seizure') || h('stroke_signs') },
  { id: 'DEMO-IMM-04', text: 'Heavy bleeding reported', urgency: 'Immediate', department: 'Emergency', when: (h) => h('bleeding') },
  { id: 'DEMO-URG-01', text: 'Chest pain or palpitations', urgency: 'Urgent', department: 'Cardiology', when: (h) => h('chest_pain') || h('palpitations') },
  { id: 'DEMO-URG-02', text: 'Fever with weakness, or fever for 3 days or more', urgency: 'Urgent', department: 'General Medicine', when: (h, x) => h('fever') && (h('weakness') || (x.durationDays ?? 0) >= 3) },
  { id: 'DEMO-URG-03', text: 'Vomiting with abdominal pain', urgency: 'Urgent', department: 'General Medicine', when: (h) => h('vomiting') && h('abdominal') },
  { id: 'DEMO-URG-04', text: 'Recent injury or fall', urgency: 'Urgent', department: 'Orthopaedics', when: (h, x) => h('injury') && (x.durationDays === null || x.durationDays <= 3) },
  { id: 'DEMO-ROU-01', text: 'Joint or back pain without warning signs', urgency: 'Routine', department: 'Orthopaedics', when: (h) => h('joint_pain') || h('injury') },
  { id: 'DEMO-ROU-02', text: 'Skin complaint without warning signs', urgency: 'Routine', department: 'Dermatology', when: (h) => h('skin') },
  { id: 'DEMO-ROU-03', text: 'Ear or throat complaint without warning signs', urgency: 'Routine', department: 'ENT', when: (h) => h('ear') || h('throat') },
  { id: 'DEMO-ROU-04', text: 'Common general complaint without warning signs', urgency: 'Routine', department: 'General Medicine', when: (h) => ['fever', 'cough', 'headache', 'weakness', 'vomiting', 'abdominal', 'dizziness', 'sweating'].some(h) },
];

export function evaluate(x: Extraction): Suggestion {
  const present = new Set(x.symptoms.filter((s) => !s.negated).map((s) => s.id));
  const has = (id: string) => present.has(id);
  const rule = RULES.find((r) => r.when(has, x));

  const missing: string[] = [];
  if (!x.symptoms.length) missing.push('No symptom recognised in the description');
  if (!x.duration) missing.push('Symptom duration not stated');
  if (x.severity === 'Not stated') missing.push('Severity not stated');
  for (const s of x.symptoms.filter((s) => s.negated)) missing.push(`"${s.label}" mentioned with a negation: confirm with patient`);

  const redFlag = rule?.urgency === 'Immediate';
  if (redFlag && x.severity === 'Mild') missing.push('Severity reported as mild but a warning sign is present: confirm');

  let urgency: Urgency = rule?.urgency ?? 'Verify';
  // Doubt never lowers priority: an otherwise routine case with gaps goes to a human.
  if (urgency === 'Routine' && (missing.length > 0 || x.severity === 'Severe')) urgency = 'Verify';

  const reasons = x.symptoms.filter((s) => !s.negated).map((s) => `Patient reported "${s.matched}" (${s.label})`);
  if (x.duration) reasons.push(`Duration: ${x.duration}`);
  if (x.severity !== 'Not stated') reasons.push(`Patient-reported severity: ${x.severity}`);
  if (urgency === 'Verify' && rule) reasons.push(x.severity === 'Severe' ? 'Severe by patient report: needs a staff check' : 'Information is incomplete: not safe to mark as routine');

  return {
    urgency,
    department: rule?.department ?? 'General Medicine',
    ruleId: rule?.id ?? 'DEMO-VER-00',
    ruleText: rule?.text ?? 'No rule matched: staff verification required',
    reasons,
    missing,
    redFlag,
  };
}
