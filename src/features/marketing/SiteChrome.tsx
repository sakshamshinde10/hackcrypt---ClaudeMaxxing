/** Header and footer for the public website (no dashboard sidebar). */
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../../layouts/AppShell';
import { useSession } from '../../store/useSession';
import { cx } from '../../utils';

export const wrap = 'mx-auto w-full max-w-[1160px] px-5 sm:px-8';

const LINKS: [string, string][] = [['Home', '/#home'], ['About', '/#about'], ['How It Works', '/#how-it-works'], ['Solutions', '/#solutions'], ['Contact', '/#contact']];

/** Starts the simulated staff session and opens the dashboard. */
export function useLiveDemo() {
  const signIn = useSession((s) => s.signIn);
  const navigate = useNavigate();
  return () => { signIn(); navigate('/dashboard'); };
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const link = 'text-[13.5px] text-[#4E546B] transition-colors hover:text-brand-hover';
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className={cx(wrap, 'flex h-16 items-center justify-between gap-4')}>
        <Link to="/#home" aria-label="TRIAGE.AI home" onClick={() => setOpen(false)}><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {LINKS.map(([label, to]) => <Link key={label} to={to} className={link}>{label}</Link>)}
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/login" className={cx(link, 'hidden font-medium sm:block')}>Staff Login</Link>
          <Link to="/#solutions" className="btn btn-primary !h-9 !px-4">Get Started</Link>
          <button className="btn btn-ghost !px-1.5 lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="border-t border-line bg-white lg:hidden">
          <div className={cx(wrap, 'flex flex-col py-2')}>
            {[...LINKS, ['Staff Login', '/login'] as [string, string]].map(([label, to]) => (
              <Link key={label} to={to} className="border-b border-line py-3 text-[14px] last:border-0" onClick={() => setOpen(false)}>{label}</Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const demo = useLiveDemo();
  const columns: [string, [string, string | null][]][] = [
    ['Product', [['Features', '/#features'], ['How It Works', '/#how-it-works'], ['Live Demo', null]]],
    ['Solutions', [['Government Hospitals', '/#solutions'], ['Private Hospitals', '/#solutions'], ['Primary Health Centres', '/#solutions']]],
    ['Resources', [['About', '/#about'], ['Documentation', '/help'], ['Contact', '/#contact']]],
    ['Legal', [['Privacy Policy', '/privacy'], ['Terms of Use', '/terms'], ['Medical Disclaimer', '/disclaimer']]],
  ];
  const item = 'text-left text-ink-muted transition-colors hover:text-brand-hover';
  return (
    <footer className="border-t border-line bg-white">
      <div className={cx(wrap, 'grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)]')}>
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 font-medium">Prioritizing Lives, Not Arrival Times.</p>
          <p className="mt-2 leading-relaxed text-ink-muted">Multilingual patient intake and clinician-supervised queue management for outpatient departments.</p>
        </div>
        {columns.map(([title, links]) => (
          <div key={title}>
            <h2 className="mb-3 text-[13px] font-semibold">{title}</h2>
            <ul className="space-y-2">
              {links.map(([label, to]) => (
                <li key={label}>{to ? <Link to={to} className={item}>{label}</Link> : <button className={item} onClick={demo}>{label}</button>}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className={cx(wrap, 'flex flex-wrap justify-between gap-2 py-4 text-[12px] text-ink-muted')}>
          <span>© {new Date().getFullYear()} TRIAGE.AI. All rights reserved.</span>
          <span>Demonstration prototype · Synthetic data · Not for clinical use</span>
        </div>
      </div>
    </footer>
  );
}
