/**
 * Queue ordering. An in-memory sort is enough for the prototype; a production
 * backend can replace this module with a heap keyed by (rank, arrivedAt).
 */

export const URGENCY_RANK = { Immediate: 0, Urgent: 1, Verify: 2, Routine: 3 };

/** Demo recheck intervals in minutes. A real hospital would set these. */
export const RECHECK_MINUTES = { Immediate: 5, Urgent: 30, Verify: 15, Routine: 90 };

export const isPending = (p) => p.reviewStatus === 'Pending' || p.reviewStatus === 'Info requested';
export const isActive = (p) => p.status !== 'Completed';
export const needsReassessment = (p) => p.reassessments.some((r) => !r.resolvedAt);

/** The tier staff have approved, otherwise the suggestion (shown as "suggested"). */
export const effectiveUrgency = (p) => p.approvedUrgency ?? p.suggestion.urgency;

/** While a review is pending, a newer and more severe suggestion can only raise priority. */
export function priorityRank(p) {
  const current = URGENCY_RANK[effectiveUrgency(p)];
  return isPending(p) ? Math.min(current, URGENCY_RANK[p.suggestion.urgency]) : current;
}

export const displayUrgency = (p) =>
  (Object.keys(URGENCY_RANK)).find((u) => URGENCY_RANK[u] === priorityRank(p));

/** Emergency warning signs alert staff and go to the top without waiting for review. */
export const isAlert = (p) => isActive(p) && p.status === 'Waiting' && priorityRank(p) === 0;

export const byArrival = (a, b) => a.arrivedAt.localeCompare(b.arrivedAt);

export const byPriority = (a, b) =>
  priorityRank(a) - priorityRank(b) || Number(needsReassessment(b)) - Number(needsReassessment(a)) || byArrival(a, b);

/** Waiting patients in the chosen order, followed by those already in consultation. */
export const activeQueue = (patients, mode = 'priority') => {
  const order = mode === 'priority' ? byPriority : byArrival;
  const seen = (p) => Number(p.status === 'In consultation');
  return patients.filter(isActive).sort((a, b) => seen(a) - seen(b) || order(a, b));
};

export const waitingMinutes = (p, now) =>
  Math.max(0, Math.round(((p.calledAt ? Date.parse(p.calledAt) : now) - Date.parse(p.arrivedAt)) / 60000));

export const recheckDue = (p, now) =>
  p.status === 'Waiting' && waitingMinutes(p, now) > RECHECK_MINUTES[displayUrgency(p)];
