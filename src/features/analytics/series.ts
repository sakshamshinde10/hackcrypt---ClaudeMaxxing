import type { Patient } from '../../types';
import { inSession } from '../../utils';

export function arrivalsByHour(patients: Patient[], now: number) {
  const HOUR = 3600000;
  const end = Math.floor(now / HOUR) * HOUR;
  return Array.from({ length: 8 }, (_, i) => {
    const from = end - (7 - i) * HOUR;
    return {
      label: new Date(from).toLocaleTimeString('en-IN', { hour: 'numeric' }),
      value: patients.filter((p) => { const t = Date.parse(p.arrivedAt); return t >= from && t < from + HOUR && inSession(p.arrivedAt, now); }).length,
    };
  });
}

export function arrivalsByDay(patients: Patient[], now: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now - (6 - i) * 86400000).toDateString();
    return {
      label: day.slice(0, 3),
      value: patients.filter((p) => new Date(p.arrivedAt).toDateString() === day).length,
    };
  });
}
