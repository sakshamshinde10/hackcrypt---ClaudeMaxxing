/** There is no server: the form either opens an email app or offers the text to copy. It never claims to have sent anything. */
import { useState } from 'react';
import { Field } from '../../components/ui';
import { CONTACT_EMAIL } from '../../data/site';

export function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', organisation: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<'' | 'ready' | 'copied' | 'mail' | 'failed'>('');
  const body = `Name: ${f.name}\nEmail: ${f.email}\nOrganisation: ${f.organisation || '-'}\n\n${f.message}`;
  const change = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setF({ ...f, [k]: e.target.value }); setResult(''); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.name.trim()) er.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address.';
    if (f.message.trim().length < 10) er.message = 'Write at least 10 characters.';
    setErrors(er);
    if (Object.keys(er).length) return;
    if (CONTACT_EMAIL) {
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('TRIAGE.AI enquiry')}&body=${encodeURIComponent(body)}`;
      setResult('mail');
    } else setResult('ready');
  };

  const copy = () => navigator.clipboard.writeText(body).then(() => setResult('copied'), () => setResult('failed'));

  return (
    <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
      <Field label="Name" error={errors.name}><input className="input !h-10" autoComplete="name" value={f.name} onChange={change('name')} /></Field>
      <Field label="Email" error={errors.email}><input className="input !h-10" type="email" autoComplete="email" value={f.email} onChange={change('email')} /></Field>
      <div className="sm:col-span-2"><Field label="Hospital or organisation (optional)"><input className="input !h-10" autoComplete="organization" value={f.organisation} onChange={change('organisation')} /></Field></div>
      <div className="sm:col-span-2"><Field label="Message" error={errors.message}><textarea className="input" rows={4} value={f.message} onChange={change('message')} /></Field></div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button className="btn btn-primary !h-10 !px-5">{CONTACT_EMAIL ? 'Write email' : 'Prepare message'}</button>
        <div role="status" className="text-[12.5px] text-ink-muted">
          {result === 'mail' && 'Your email app should open. The message is sent only when you send it there.'}
          {(result === 'ready' || result === 'failed') && (
            <span>This demo has no inbox, so nothing was sent. <button type="button" className="font-medium text-brand-hover underline" onClick={copy}>Copy your message</button>{result === 'failed' && ' (copying was blocked; select the text instead)'}</span>
          )}
          {result === 'copied' && 'Copied. Paste it into an email to the team.'}
        </div>
      </div>
    </form>
  );
}
