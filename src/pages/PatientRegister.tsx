import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../layouts/AppShell';
import Register from './Register';

export default function PatientRegister() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-[60px] max-w-[1100px] items-center justify-between px-5">
          <Link to="/" aria-label="TRIAGE.AI home"><Logo /></Link>
          <nav className="flex gap-5 text-[13px]">
            <Link to="/patient/status" className="hover:text-brand-hover">Token status</Link>
            <Link to="/" className="text-ink-muted hover:text-brand-hover">Back to website</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1100px] px-5 py-6"><Register selfService /></main>
    </div>
  );
}
