import { useEffect, useState } from 'react';

export const cx = (...c) => c.filter(Boolean).join(' ');

export const time = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
export const date = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const dateTime = (iso) => `${new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}, ${time(iso)}`;
export const duration = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`);

/** "Today" is the current OPD session: the last 12 hours. */
export const inSession = (iso, now) => now - Date.parse(iso) < 12 * 3600 * 1000;

export function useNow(ms = 20000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  // Never lag behind a record created between ticks.
  return Math.max(now, Date.now() - 1000);
}

export const SPEECH_LOCALE = { English: 'en-IN', Hindi: 'hi-IN', Marathi: 'mr-IN' };
