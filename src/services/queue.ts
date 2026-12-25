/**
 * Queue ordering. An in-memory sort is enough for the prototype; a production
 * backend can replace this module with a heap keyed by (rank, arrivedAt).
 */
import type { Patient, Urgency } from '../types';

export const URGENCY_RANK: Record<Urgency, number> = { Immediate: 0, Urgent: 1, Verify: 2, Routine: 3 };

/** Demo recheck intervals in minutes. A real hospital would set these. */
export const RECHECK_MINUTES: Record<Urgency, number> = { Immediate: 5, Urgent: 30, Verify: 15, Routine: 90 };

export const isPending = (p: Patient) => p.reviewStatus === 'Pending' || p.reviewStatus === 'Info requested';
export const isActive = (p: Patient) => p.status !== 'Completed';
export const needsReassessment = (p: Patient) => p.reassessments.some((r) => !r.resolvedAt);

/** The tier staff have approved, otherwise the suggestion (shown as "suggested"). */
export const effectiveUrgency = (p: Patient): Urgency => p.approvedUrgency ?? p.suggestion.urgency;

/** While a review is pending, a newer and more severe suggestion can only raise priority. */
export function priorityRank(p: Patient): number {
  const current = URGENCY_RANK[effectiveUrgency(p)];
  return isPending(p) ? Math.min(current, URGENCY_RANK[p.suggestion.urgency]) : current;
}

export const displayUrgency = (p: Patient): Urgency =>
  (Object.keys(URGENCY_RANK) as Urgency[]).find((u) => URGENCY_RANK[u] === priorityRank(p))!;

/** Emergency warning signs alert staff and go to the top without waiting for review. */
export const isAlert = (p: Patient) => isActive(p) && p.status === 'Waiting' && priorityRank(p) === 0;

export const byArrival = (a: Patient, b: Patient) => a.arrivedAt.localeCompare(b.arrivedAt);

export const byPriority = (a: Patient, b: Patient) =>
  priorityRank(a) - priorityRank(b) || Number(needsReassessment(b)) - Number(needsReassessment(a)) || byArrival(a, b);

/** Waiting patients in the chosen order, followed by those already in consultation. */
export const activeQueue = (patients: Patient[], mode: 'priority' | 'arrival' = 'priority') => {
  const order = mode === 'priority' ? byPriority : byArrival;
  const seen = (p: Patient) => Number(p.status === 'In consultation');
  return patients.filter(isActive).sort((a, b) => seen(a) - seen(b) || order(a, b));
};

export const waitingMinutes = (p: Patient, now: number) =>
  Math.max(0, Math.round(((p.calledAt ? Date.parse(p.calledAt) : now) - Date.parse(p.arrivedAt)) / 60000));

export const recheckDue = (p: Patient, now: number) =>
  p.status === 'Waiting' && waitingMinutes(p, now) > RECHECK_MINUTES[displayUrgency(p)];
