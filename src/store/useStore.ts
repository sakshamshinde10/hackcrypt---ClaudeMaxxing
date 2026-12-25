import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createSeed, DEFAULT_SETTINGS } from '../data/seed';
import { extractionProvider } from '../services/extraction';
import { displayUrgency, needsReassessment, priorityRank, URGENCY_RANK } from '../services/queue';
import { evaluate } from '../services/triage';
import type { Activity, ActivityType, Department, NewPatientInput, Notification, Patient, Settings, Urgency } from '../types';

export const STORAGE_KEY = 'triage-ai-demo-v1';

interface Data {
  patients: Patient[];
  activities: Activity[];
  notifications: Notification[];
  settings: Settings;
  seededAt: string;
}

interface Actions {
  register(input: NewPatientInput, by?: string): Patient;
  approve(token: string): void;
  override(token: string, change: { urgency?: Urgency; department?: Department }, reason: string): void;
  requestInfo(token: string, question: string): void;
  requestReassessment(token: string, note: string, source: 'Patient' | 'Staff'): void;
  callPatient(token: string): void;
  complete(token: string): void;
  markNotificationsRead(): void;
  updateSettings(patch: Partial<Settings>): void;
  reset(): void;
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const stamp = () => new Date().toISOString();
const initial = (): Data => ({ ...createSeed(), settings: DEFAULT_SETTINGS });

export const useStore = create<Data & Actions>()(
  persist(
    (set, get) => {
      const activity = (type: ActivityType, token: string, detail: string, reason?: string, staff?: string): Activity =>
        ({ id: uid('AC'), at: stamp(), type, token, detail, reason, staff: staff ?? get().settings.staff.name });

      const notify = (level: Notification['level'], token: string, text: string): Notification =>
        ({ id: uid('NT'), at: stamp(), level, token, text, read: false });

      const patch = (token: string, change: (p: Patient) => Partial<Patient>, log: Activity[], alerts: Notification[] = []) =>
        set((s) => ({
          patients: s.patients.map((p) => (p.token === token ? { ...p, ...change(p) } : p)),
          activities: [...log, ...s.activities],
          notifications: [...alerts, ...s.notifications],
        }));

      const find = (token: string) => get().patients.find((p) => p.token === token)!;
      const resolved = (p: Patient) => p.reassessments.map((r) => (r.resolvedAt ? r : { ...r, resolvedAt: stamp() }));

      return {
        ...initial(),

        register(input, by = 'Reception desk') {
          const extraction = extractionProvider.extract(input);
          const suggestion = evaluate(extraction);
          const next = Math.max(100, ...get().patients.filter((p) => p.token.startsWith('A-')).map((p) => Number(p.token.slice(2)))) + 1;
          const patient: Patient = {
            ...input,
            id: `PT-${1000 + next}`,
            token: `A-${next}`,
            arrivedAt: stamp(),
            extraction,
            suggestion,
            department: suggestion.department,
            reviewStatus: 'Pending',
            status: 'Waiting',
            reassessments: [],
          };
          const prefs = get().settings.notifications;
          const alerts: Notification[] = [];
          if (suggestion.redFlag && prefs.critical) alerts.push(notify('critical', patient.token, `Warning signs reported by ${patient.token}. See patient now.`));
          else if (prefs.registrations) alerts.push(notify('info', patient.token, `${patient.token} registered and awaiting review.`));
          set((s) => ({
            patients: [...s.patients, patient],
            activities: [
              activity('Recommendation', patient.token, `Suggested ${suggestion.urgency} · ${suggestion.department} (${suggestion.ruleId})`, undefined, 'Demo rules engine'),
              activity('Registration', patient.token, `${patient.name} registered (${patient.language})`, undefined, by),
              ...s.activities,
            ],
            notifications: [...alerts, ...s.notifications],
          }));
          return patient;
        },

        approve(token) {
          const p = find(token);
          const urgency = p.suggestion.urgency;
          if (urgency === 'Verify') return; // staff must choose a tier themselves
          // A reassessment that raised warning signs also carries a new department.
          const department = needsReassessment(p) && p.suggestion.redFlag ? p.suggestion.department : p.department;
          const log = [activity('Approval', token, `Approved ${urgency} · ${department}`)];
          if (department !== p.department) log.push(activity('Department change', token, `${p.department} → ${department}`, 'Approved after reassessment'));
          patch(token, () => ({ approvedUrgency: urgency, department, reviewStatus: 'Approved', reassessments: resolved(p) }), log);
        },

        override(token, change, reason) {
          const p = find(token);
          const log: Activity[] = [];
          if (change.urgency) log.push(activity('Override', token, `Urgency ${p.approvedUrgency ?? `${p.suggestion.urgency} (suggested)`} → ${change.urgency}`, reason));
          if (change.department && change.department !== p.department) log.push(activity('Department change', token, `${p.department} → ${change.department}`, reason));
          const alerts = change.urgency === 'Immediate' ? [notify('critical', token, `${token} escalated for immediate assessment.`)] : [];
          patch(token, () => ({
            ...(change.urgency ? { approvedUrgency: change.urgency, reviewStatus: 'Overridden' as const, reassessments: resolved(p) } : {}),
            ...(change.department ? { department: change.department } : {}),
          }), log, alerts);
        },

        requestInfo(token, question) {
          patch(token, () => ({ reviewStatus: 'Info requested' }), [activity('Information request', token, 'Additional information requested', question)]);
        },

        requestReassessment(token, note, source) {
          const p = find(token);
          const combined = `${p.transcript}. ${note}`;
          const extraction = extractionProvider.extract({ transcript: combined, duration: p.extraction.duration ?? '', severity: p.extraction.severity });
          const fresh = evaluate(extraction);
          // Only ever raise the suggestion; never lower it automatically.
          const raise = source === 'Patient' && URGENCY_RANK[fresh.urgency] < priorityRank(p);
          const alerts = get().settings.notifications.reassessment
            ? [notify('critical', token, raise && fresh.redFlag ? `${token} reports new warning signs. See patient now.` : `${token} needs reassessment.`)]
            : [];
          patch(token, () => ({
            reviewStatus: 'Pending',
            ...(raise ? { extraction } : {}),
            suggestion: raise ? fresh : { ...p.suggestion, urgency: p.suggestion.urgency === 'Verify' ? 'Verify' : displayUrgency(p) },
            reassessments: [...p.reassessments, { id: uid('RA'), requestedAt: stamp(), note, source }],
          }), [activity('Reassessment', token, source === 'Patient' ? 'Reported worsening symptoms' : 'Reassessment requested by staff', note, source === 'Patient' ? 'Patient' : undefined)], alerts);
        },

        callPatient(token) {
          patch(token, () => ({ status: 'In consultation', calledAt: stamp() }), [activity('Call', token, 'Patient called for consultation')]);
        },

        complete(token) {
          const p = find(token);
          patch(token, () => ({ status: 'Completed', completedAt: stamp(), calledAt: p.calledAt ?? stamp(), reassessments: resolved(p) }),
            [activity('Completion', token, 'Consultation completed')]);
        },

        markNotificationsRead() {
          set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
        },

        updateSettings(p) {
          set((s) => ({ settings: { ...s.settings, ...p } }));
        },

        reset() {
          set(initial());
        },
      };
    },
    { name: STORAGE_KEY },
  ),
);

/** Keeps two open tabs (staff dashboard and patient screen) in step. */
window.addEventListener?.('storage', (e) => {
  if (e.key === STORAGE_KEY) void useStore.persist.rehydrate();
});

/** Which patient the details drawer is showing (not persisted). */
export const useDrawer = create<{ token: string | null; open: (t: string | null) => void }>((set) => ({
  token: null,
  open: (token) => set({ token }),
}));
