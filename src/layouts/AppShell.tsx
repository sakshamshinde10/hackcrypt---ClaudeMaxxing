import {
  Activity, BarChart3, Bell, Building2, CircleHelp, ClipboardCheck, FolderClock, Globe, LayoutDashboard,
  ListOrdered, PanelLeftClose, PanelLeftOpen, Search, Settings, TriangleAlert, UserPlus, X, type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { PatientDrawer } from '../features/queue/PatientDrawer';
import { isAlert, isPending } from '../services/queue';
import { useSession } from '../store/useSession';
import { useDrawer, useStore } from '../store/useStore';
import type { Language } from '../types';
import { cx, inSession, time } from '../utils';
import { useT } from '../utils/i18n';

export const NAV: [string, [string, string, LucideIcon][]][] = [
  ['Workspace', [['/dashboard', 'Overview', LayoutDashboard], ['/register', 'Patient Registration', UserPlus], ['/queue', 'Live Queue', ListOrdered], ['/triage', 'Triage Review', ClipboardCheck], ['/departments', 'Departments', Building2]]],
  ['Management', [['/records', 'Patient Records', FolderClock], ['/analytics', 'Analytics', BarChart3], ['/activity', 'Activity Logs', Activity], ['/settings', 'Settings', Settings]]],
  ['Support', [['/help', 'Help & Documentation', CircleHelp]]],
];

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <img src="/favicon.svg" alt="" className="size-7" />
      {!compact && <span className="text-[17px] font-bold tracking-tight">TRIAGE<span className="text-brand">.AI</span></span>}
    </span>
  );
}

function Popover({ button, children }: { button: (toggle: () => void) => ReactNode; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);
  return (
    <div ref={ref} className="relative">
      {button(() => setOpen((o) => !o))}
      {open && <div className="absolute right-0 top-10 z-30 w-80 overflow-hidden rounded-lg border border-line bg-white shadow-pop">{children(() => setOpen(false))}</div>}
    </div>
  );
}

function GlobalSearch() {
  const [q, setQ] = useState('');
  const patients = useStore((s) => s.patients);
  const open = useDrawer((s) => s.open);
  const term = q.trim().toLowerCase();
  const hits = term ? patients.filter((p) => `${p.token} ${p.name} ${p.id}`.toLowerCase().includes(term)).slice(0, 7) : [];
  const pick = (token: string) => { open(token); setQ(''); };
  return (
    <div className="relative min-w-0 max-w-md flex-1">
      <Search size={15} strokeWidth={1.6} className="absolute left-3 top-2.5 text-ink-faint" />
      <input className="input !border-transparent !bg-app !pl-9 focus:!border-brand" placeholder="Search patient or token" aria-label="Search patients" value={q}
        onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) pick(hits[0].token); if (e.key === 'Escape') setQ(''); }} />
      {term && (
        <div className="absolute inset-x-0 top-10 z-30 rounded-lg border border-line bg-white py-1 shadow-pop">
          {hits.length ? hits.map((p) => (
            <button key={p.token} className="flex w-full justify-between px-3 py-1.5 text-left hover:bg-app" onClick={() => pick(p.token)}>
              <span><b className="font-medium">{p.token}</b> · {p.name}</span>
              <span className="text-ink-muted">{p.status}</span>
            </button>
          )) : <div className="px-3 py-2 text-ink-muted">No patient found.</div>}
        </div>
      )}
    </div>
  );
}

/** Short-lived banner for new critical notifications, including ones from another tab. */
function CriticalToast() {
  const latest = useStore((s) => s.notifications.find((n) => n.level === 'critical'));
  const open = useDrawer((s) => s.open);
  const [since] = useState(() => new Date().toISOString());
  const [dismissed, setDismissed] = useState('');
  if (!latest || latest.at < since || latest.id === dismissed) return null;
  return (
    <div role="alert" className="fixed bottom-4 right-4 z-30 flex max-w-sm items-start gap-3 rounded-lg border border-crit/30 bg-white px-4 py-3 shadow-pop">
      <TriangleAlert size={17} className="mt-0.5 shrink-0 text-crit" />
      <div>
        <div className="font-semibold text-crit">Staff alert</div>
        <div>{latest.text}</div>
        <button className="mt-1.5 text-[12px] font-medium text-brand-hover" onClick={() => { open(latest.token); setDismissed(latest.id); }}>Open patient</button>
      </div>
      <button aria-label="Dismiss" className="text-ink-muted" onClick={() => setDismissed(latest.id)}><X size={15} /></button>
    </div>
  );
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1100);
  const { patients, notifications, settings, seededAt, markNotificationsRead, updateSettings, reset } = useStore();
  const open = useDrawer((s) => s.open);
  const signOut = useSession((s) => s.signOut);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const t = useT();

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const unread = notifications.filter((n) => !n.read).length;
  const badges: Record<string, number> = {
    '/queue': patients.filter(isAlert).length,
    '/triage': patients.filter((p) => p.status !== 'Completed' && isPending(p)).length,
  };
  const initials = settings.staff.name.replace(/^Dr\.\s*/, '').split(' ').map((w) => w[0]).slice(0, 2).join('');

  return (
    <div className="flex min-h-screen">
      <aside className={cx('sticky top-0 z-20 flex h-screen shrink-0 flex-col overflow-y-auto border-r border-line bg-white', collapsed ? 'w-16' : 'w-[222px]')}>
        <div className={cx('flex h-[60px] shrink-0 items-center', collapsed ? 'justify-center' : 'px-5')}><Logo compact={collapsed} /></div>
        <nav className="flex-1 px-2.5 py-2">
          {NAV.map(([section, items], i) => (
            <div key={section} className={cx(i > 0 && 'mt-3 border-t border-line pt-3')}>
              {!collapsed && <div className="px-3 pb-1.5 text-[10.5px] font-medium uppercase tracking-wider text-ink-faint">{t(section)}</div>}
              {items.map(([to, label, Icon]) => (
                <NavLink key={to} to={to} title={collapsed ? label : undefined} aria-label={label}
                  className={({ isActive }) => cx('mb-0.5 flex h-[34px] items-center gap-2.5 rounded-lg text-[13px]', collapsed ? 'justify-center' : 'px-3',
                    isActive ? 'bg-brand text-white shadow-active' : 'text-[#6B7080] hover:bg-app hover:text-ink')}>
                  {({ isActive }) => (
                    <>
                      <Icon size={16} strokeWidth={1.6} className="shrink-0" />
                      {!collapsed && <span className="flex-1 truncate">{t(label)}</span>}
                      {!collapsed && badges[to] > 0 && <span className={cx('text-[11.5px] tabular-nums', isActive ? 'text-white' : 'text-ink-muted')}>{badges[to]}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        {!collapsed && <div className="px-5 py-3 text-[11px] leading-snug text-ink-faint">Demonstration prototype. Synthetic data. Not for clinical use.</div>}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-[60px] items-center gap-3 border-b border-line bg-white px-4">
          <button className="btn btn-ghost !px-1.5" aria-label="Toggle sidebar" onClick={() => setCollapsed((c) => !c)}>
            {collapsed ? <PanelLeftOpen size={17} strokeWidth={1.6} /> : <PanelLeftClose size={17} strokeWidth={1.6} />}
          </button>
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-[12.5px] text-ink-muted xl:block">{settings.hospital.name}</span>
            <label className="flex items-center gap-1 text-ink-muted">
              <Globe size={15} strokeWidth={1.6} />
              <select aria-label="Interface language" className="bg-transparent text-[12.5px] text-ink focus:outline-none" value={settings.uiLanguage}
                onChange={(e) => updateSettings({ uiLanguage: e.target.value as Language })}>
                <option value="English">EN</option><option value="Hindi">हिन्दी</option><option value="Marathi">मराठी</option>
              </select>
            </label>
            <Popover button={(toggle) => (
              <button className="btn btn-ghost relative !px-1.5" aria-label={`Notifications, ${unread} unread`} onClick={toggle}>
                <Bell size={17} strokeWidth={1.6} />
                {unread > 0 && <span className="absolute -right-0.5 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-crit px-1 text-[10px] font-medium text-white">{unread}</span>}
              </button>
            )}>
              {(close) => (
                <>
                  <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                    <span className="font-semibold">Notifications</span>
                    <button className="text-[12px] text-brand-hover disabled:opacity-40" disabled={!unread} onClick={markNotificationsRead}>Mark all read</button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length ? notifications.slice(0, 12).map((n) => (
                      <button key={n.id} className={cx('flex w-full gap-2.5 border-b border-line px-4 py-2.5 text-left last:border-0 hover:bg-app', !n.read && 'bg-brand-soft/40')}
                        onClick={() => { open(n.token); close(); }}>
                        <i className={cx('mt-1.5 size-[7px] shrink-0 rounded-full', n.level === 'critical' ? 'bg-crit' : 'bg-ink-faint')} />
                        <span><span className="block">{n.text}</span><span className="text-[11.5px] text-ink-muted">{time(n.at)}</span></span>
                      </button>
                    )) : <div className="px-4 py-8 text-center text-ink-muted">No notifications.</div>}
                  </div>
                </>
              )}
            </Popover>
            <Popover button={(toggle) => (
              <button className="flex items-center gap-2.5 text-left" aria-label="Account menu" onClick={toggle}>
              <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-[12px] font-semibold text-brand-hover">{initials}</span>
              <span className="hidden leading-tight md:block">
                <span className="block text-[12.5px] font-medium">{settings.staff.name}</span>
                <span className="block text-[11.5px] text-ink-muted">{settings.staff.role}</span>
              </span>
              </button>
            )}>
              {(close) => (
                <div className="py-1">
                  {([['Settings', () => navigate('/settings')], ['View public website', () => navigate('/')], ['Sign out', () => { signOut(); navigate('/login'); }]] as const).map(([label, run]) => (
                    <button key={label} className="block w-full px-4 py-2 text-left hover:bg-app" onClick={() => { close(); run(); }}>{label}</button>
                  ))}
                </div>
              )}
            </Popover>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-5">
          {!inSession(seededAt, Date.now()) && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warn/40 bg-warn-soft px-4 py-2.5">
              <span>The demo data is from an earlier session, so waiting times look long.</span>
              <button className="btn btn-outline !h-7" onClick={reset}>Load a fresh OPD session</button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
      <PatientDrawer />
      <CriticalToast />
    </div>
  );
}
