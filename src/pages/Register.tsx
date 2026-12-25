import { Check, LoaderCircle, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Field, PageHeader, Panel, ReviewTag, Segmented, UrgencyTag } from '../components/ui';
import { Explanation, SymptomSummary } from '../features/triage/PatientSummary';
import { VoiceInput } from '../features/registration/VoiceInput';
import { useStore } from '../store/useStore';
import type { Language, NewPatientInput, Patient, Severity } from '../types';
import { useT } from '../utils/i18n';

type Form = Omit<NewPatientInput, 'age' | 'gender'> & { age: string; gender: '' | Patient['gender']; consent: boolean; confirmed: boolean };

const EMPTY: Form = { name: '', age: '', gender: '', phone: '', language: 'English', inputMethod: 'Text', transcript: '', duration: '', severity: 'Not stated', history: '', consent: false, confirmed: false };

const SAMPLES: Record<Language, string> = {
  English: 'I have had chest pain since morning and I am sweating a lot',
  Hindi: 'मुझे तीन दिन से बुखार है और बहुत कमजोरी है',
  Marathi: 'दोन आठवड्यांपासून माझे गुडघे दुखतात',
};

export default function Register({ selfService = false }: { selfService?: boolean }) {
  const register = useStore((s) => s.register);
  const t = useT();
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Patient | null>(null);
  const token = done?.token;
  const live = useStore((s) => s.patients.find((p) => p.token === token));

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((s) => ({ ...s, [k]: v, ...(k === 'transcript' ? { confirmed: false } : {}) }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    const age = Number(f.age);
    if (f.name.trim().length < 2) er.name = "Enter the patient's name.";
    if (!f.age || !Number.isInteger(age) || age < 0 || age > 120) er.age = 'Enter an age from 0 to 120.';
    if (!f.gender) er.gender = 'Select a gender.';
    if (f.phone && !/^\d{10}$/.test(f.phone)) er.phone = 'Enter 10 digits or leave blank.';
    if (f.transcript.trim().length < 3) er.transcript = 'Describe the symptoms by voice or text.';
    if (f.inputMethod === 'Voice' && !f.confirmed) er.confirmed = 'Verify the transcript with the patient first.';
    if (!f.consent) er.consent = 'Consent is required to register.';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setTimeout(() => {
      const { consent: _c, confirmed: _k, ...rest } = f;
      setDone(register({ ...rest, name: f.name.trim(), transcript: f.transcript.trim(), age, gender: f.gender as Patient['gender'] }, selfService ? 'Patient (self-registration)' : undefined));
      setBusy(false);
    }, 600);
  };

  // Patients never see the suggested urgency or the rules; those are for staff.
  if (done && live && selfService) {
    return (
      <div className="mx-auto max-w-md">
        <Panel className="px-6 py-6 text-center">
          <div className="flex items-center justify-center gap-2 text-ok"><Check size={16} /> You are registered</div>
          <div className="mt-4 text-[12px] text-ink-muted">Your token number</div>
          <div className="text-[44px] font-semibold leading-tight tabular-nums">{live.token}</div>
          <dl className="mt-4 border-t border-line text-left [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&>div]:border-b [&>div]:border-line [&>div]:py-2.5 [&_dt]:text-ink-muted">
            <div><dt>Suggested department</dt><dd>{live.department}</dd></div>
            <div><dt>Review</dt><dd>Awaiting staff review</dd></div>
          </dl>
          {live.suggestion.redFlag && (
            <div role="alert" className="mt-4 flex gap-2 rounded bg-crit-soft px-3 py-2.5 text-left text-crit">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              <span><b className="font-semibold">Please tell hospital staff now.</b> Go to the triage desk. Do not wait for your turn.</span>
            </div>
          )}
          <div className="mt-5 flex flex-col gap-2">
            <Link className="btn btn-primary !h-10" to={`/patient/status/${live.token}`}>View token status</Link>
            <button className="btn btn-ghost" onClick={() => { setF(EMPTY); setDone(null); }}>Register another patient</button>
          </div>
        </Panel>
      </div>
    );
  }

  if (done && live) {
    return (
      <>
        <PageHeader title="Registration complete" sub="The recommendation has been sent for staff review." />
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          <Panel className="self-start px-6 py-6">
            <div className="flex items-center gap-2 text-ok"><Check size={16} /> Added to the live queue</div>
            <div className="mt-4 text-[12px] text-ink-muted">Token number</div>
            <div className="text-[40px] font-semibold leading-tight tabular-nums">{live.token}</div>
            <div className="mt-1">{live.name}</div>
            <dl className="mt-4 space-y-2.5 border-t border-line pt-4 [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&_dt]:text-ink-muted">
              <div><dt>Urgency</dt><dd><UrgencyTag urgency={live.approvedUrgency ?? live.suggestion.urgency} suggested={!live.approvedUrgency} /></dd></div>
              <div><dt>Department</dt><dd>{live.department}</dd></div>
              <div><dt>Review status</dt><dd><ReviewTag p={live} /></dd></div>
            </dl>
            {live.suggestion.redFlag && (
              <div role="alert" className="mt-4 flex gap-2 rounded bg-crit-soft px-3 py-2.5 text-crit">
                <TriangleAlert size={16} className="mt-0.5 shrink-0" />
                <span><b className="font-semibold">Warning signs reported.</b> Staff have been alerted. Take the patient to the triage desk now.</span>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <Link className="btn btn-primary" to={`/triage?token=${live.token}`}>Review now</Link>
              <Link className="btn btn-outline" to="/queue">View queue</Link>
              <a className="btn btn-outline" href={`/patient/status/${live.token}`} target="_blank" rel="noreferrer">Patient screen</a>
              <button className="btn btn-ghost" onClick={() => { setF(EMPTY); setDone(null); }}>Register another</button>
            </div>
          </Panel>
          <Panel className="space-y-5 p-5">
            <SymptomSummary p={live} />
            <Explanation p={live} />
          </Panel>
        </div>
      </>
    );
  }

  const summary: [string, string][] = [
    ['Name', f.name], ['Age / gender', [f.age, f.gender].filter(Boolean).join(' · ')], ['Contact', f.phone], ['Language', f.language],
    ['Input', f.inputMethod], ['Symptoms', f.transcript], ['Duration', f.duration], ['Severity', f.severity], ['History', f.history],
  ];

  return (
    <>
      <PageHeader title={selfService ? 'Register for an OPD visit' : t('Patient Registration')} sub={selfService ? 'Tell us who you are and what you are feeling. Use fictional details in this demo.' : 'Collect details, confirm the symptoms, then analyse.'} />
      {selfService && (
        <div role="note" className="mb-4 flex gap-2.5 rounded-lg bg-crit-soft px-4 py-2.5 text-crit">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          <span>Chest pain, trouble breathing, heavy bleeding or fainting? Tell hospital staff immediately instead of filling in this form.</span>
        </div>
      )}
      <form onSubmit={submit} noValidate className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Panel>
          <div className="border-b border-line p-5">
            <h2 className="panel-title mb-3">Patient details</h2>
            <div className="grid gap-3 sm:grid-cols-6">
              <div className="sm:col-span-3"><Field label="Patient name *" error={errors.name}><input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} /></Field></div>
              <div className="sm:col-span-1"><Field label="Age *" error={errors.age}><input className="input" inputMode="numeric" value={f.age} onChange={(e) => set('age', e.target.value)} /></Field></div>
              <div className="sm:col-span-2">
                <Field label="Gender *" error={errors.gender}>
                  <select className="input" value={f.gender} onChange={(e) => set('gender', e.target.value as Form['gender'])}>
                    <option value="">Select…</option><option>Female</option><option>Male</option><option>Other</option>
                  </select>
                </Field>
              </div>
              <div className="sm:col-span-3"><Field label="Contact number" error={errors.phone}><input className="input" inputMode="tel" placeholder="10 digits (use a fictional number)" value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field></div>
              <div className="sm:col-span-3">
                <Field label="Preferred language">
                  <select className="input" value={f.language} onChange={(e) => set('language', e.target.value as Language)}><option>English</option><option>Hindi</option><option>Marathi</option></select>
                </Field>
              </div>
            </div>
          </div>

          <div className="border-b border-line p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="panel-title">Symptoms</h2>
              <Segmented options={['Text', 'Voice'] as const} value={f.inputMethod} onChange={(v) => set('inputMethod', v)} />
            </div>
            {f.inputMethod === 'Voice' && (
              <div className="mb-3">
                <VoiceInput language={f.language} onText={(x) => setF((s) => ({ ...s, transcript: `${s.transcript} ${x}`.trim(), confirmed: false }))} />
              </div>
            )}
            <Field label={f.inputMethod === 'Voice' ? 'Transcript (edit if anything is wrong) *' : 'Primary symptoms *'} error={errors.transcript}>
              <textarea className="input" rows={3} lang={f.language === 'English' ? 'en' : f.language === 'Hindi' ? 'hi' : 'mr'} value={f.transcript} onChange={(e) => set('transcript', e.target.value)} />
            </Field>
            <button type="button" className="mt-1 text-[12px] text-brand-hover" onClick={() => set('transcript', SAMPLES[f.language])}>Use a sample {f.language} description</button>
            {f.inputMethod === 'Voice' && (
              <div className="mt-2">
                <label className="flex items-center gap-2"><input type="checkbox" className="accent-brand" checked={f.confirmed} onChange={(e) => set('confirmed', e.target.checked)} /> {selfService ? 'I have checked the transcript and it is correct.' : 'I have read the transcript back and the patient confirms it.'}</label>
                {errors.confirmed && <p className="error">{errors.confirmed}</p>}
              </div>
            )}
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="Symptom duration"><input className="input" placeholder="e.g. 2 days" value={f.duration} onChange={(e) => set('duration', e.target.value)} /></Field>
              <Field label="Patient-reported severity">
                <select className="input" value={f.severity} onChange={(e) => set('severity', e.target.value as Severity)}><option>Not stated</option><option>Mild</option><option>Moderate</option><option>Severe</option></select>
              </Field>
              <div className="sm:col-span-2"><Field label="Relevant medical history (optional)"><input className="input" placeholder="e.g. diabetes, asthma" value={f.history} onChange={(e) => set('history', e.target.value)} /></Field></div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-brand" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} /> {selfService ? 'I consent to recording these details for OPD care.' : 'The patient consents to recording these details for OPD care.'}</label>
              {errors.consent && <p className="error">{errors.consent}</p>}
            </div>
            <button className="btn btn-primary !h-9 !px-4" disabled={busy}>
              {busy && <LoaderCircle size={14} className="animate-spin" />}
              {busy ? 'Analysing…' : selfService ? 'Submit and get my token' : 'Analyze & Register Patient'}
            </button>
          </div>
        </Panel>

        <Panel title={selfService ? 'Your details' : 'Patient summary'} className="self-start lg:sticky lg:top-20">
          <dl className="space-y-2.5 border-t border-line px-5 py-4">
            {summary.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[90px_1fr] gap-2">
                <dt className="text-ink-muted">{k}</dt>
                <dd className="min-w-0 break-words">{v || <span className="text-ink-faint">—</span>}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line px-5 py-3 text-[11.5px] text-ink-muted">This is a demonstration with simulated processing. Hospital staff make all clinical decisions.</p>
        </Panel>
      </form>
    </>
  );
}
