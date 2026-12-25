/** SIMULATED sign-in for the demonstration. Nothing typed here is stored or sent. */
import { Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Field } from '../components/ui';
import { Logo } from '../layouts/AppShell';
import { DEMO_LOGIN, useSession } from '../store/useSession';

export default function Login() {
  const signIn = useSession((s) => s.signIn);
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { window.scrollTo(0, 0); }, []);
  const enter = () => { signIn(); navigate(from, { replace: true }); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === DEMO_LOGIN.email && password === DEMO_LOGIN.password) return enter();
    setError('Use the demo credentials shown below, or continue with the demo account.');
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(420px,1fr)_1.15fr]">
      <main className="flex flex-col px-6 py-6 sm:px-10">
        <Link to="/" aria-label="TRIAGE.AI home" className="self-start"><Logo /></Link>
        <div className="m-auto w-full max-w-sm py-10">
          <h1 className="text-[24px] font-semibold tracking-[-0.01em]">Healthcare staff login</h1>
          <p className="mt-1.5 text-ink-muted">Sign in to review patients and manage the queue.</p>

          <form onSubmit={submit} className="mt-6 space-y-3.5">
            <Field label="Work email"><input className="input !h-10" type="email" autoComplete="off" required value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} /></Field>
            <Field label="Password"><input className="input !h-10" type="password" autoComplete="off" required value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} /></Field>
            {error && <p role="alert" className="error">{error}</p>}
            <button className="btn btn-outline !h-10 w-full">Sign in</button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[12px] text-ink-faint"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
          <button className="btn btn-primary !h-10 w-full" onClick={enter}>Continue with Demo Account</button>

          <div className="mt-5 flex gap-2.5 rounded border border-line bg-app px-3.5 py-3 text-[12.5px]">
            <Info size={15} className="mt-0.5 shrink-0 text-ink-muted" />
            <span>
              <b className="font-medium">Simulated authentication, not production security.</b> Demo credentials: {DEMO_LOGIN.email} / {DEMO_LOGIN.password}. Do not enter a real password.
            </span>
          </div>
        </div>
        <Link to="/" className="self-start text-[12.5px] text-ink-muted hover:text-brand-hover">← Back to website</Link>
      </main>
      <img src="/images/login.webp" width={1000} height={1100} alt="A doctor reviewing notes with an older patient" className="hidden h-screen w-full object-cover lg:sticky lg:top-0 lg:block" />
    </div>
  );
}
