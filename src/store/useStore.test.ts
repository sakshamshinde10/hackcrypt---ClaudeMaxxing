import { beforeAll, describe, expect, it, vi } from 'vitest';
import { priorityRank } from '../services/queue';

const memory = new Map<string, string>();
const storage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
  removeItem: (k: string) => void memory.delete(k),
};
vi.stubGlobal('window', { addEventListener: () => {}, localStorage: storage });

let store: typeof import('./useStore').useStore;
beforeAll(async () => { store = (await import('./useStore')).useStore; });
const get = (token: string) => store.getState().patients.find((p) => p.token === token)!;

describe('staff workflow', () => {
  it('will not approve a case that needs verification', () => {
    store.getState().approve('A-110');
    expect(get('A-110').reviewStatus).toBe('Pending');
  });
  it('raises priority on worsening symptoms and moves to Emergency once approved', () => {
    store.getState().requestReassessment('A-105', 'now I cannot breathe', 'Patient');
    expect(priorityRank(get('A-105'))).toBe(0);
    expect(get('A-105').approvedUrgency).toBe('Routine'); // nothing finalised automatically
    store.getState().approve('A-105');
    expect(get('A-105')).toMatchObject({ approvedUrgency: 'Immediate', department: 'Emergency' });
  });
  it('never lowers priority from a patient update', () => {
    store.getState().requestReassessment('A-112', 'mild cough now', 'Patient');
    expect(priorityRank(get('A-112'))).toBe(0);
  });
  it('logs the reason for an override', () => {
    store.getState().override('A-111', { urgency: 'Routine' }, 'Walking comfortably');
    expect(store.getState().activities[0]).toMatchObject({ type: 'Override', token: 'A-111', reason: 'Walking comfortably' });
  });
});
