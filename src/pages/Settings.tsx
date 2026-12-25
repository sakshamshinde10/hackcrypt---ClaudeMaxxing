import { useState } from 'react';
import { Field, Modal, PageHeader, Panel } from '../components/ui';
import { useStore } from '../store/useStore';
import type { Language, Settings as S } from '../types';
import { useT } from '../utils/i18n';

export default function Settings() {
  const { settings, updateSettings, reset } = useStore();
  const t = useT();
  const [draft, setDraft] = useState<S>(settings);
  const [saved, setSaved] = useState('');
  const [confirm, setConfirm] = useState(false);
  const hospital = (k: keyof S['hospital'], v: string) => { setDraft({ ...draft, hospital: { ...draft.hospital, [k]: v } }); setSaved(''); };
  const staff = (k: keyof S['staff'], v: string) => { setDraft({ ...draft, staff: { ...draft.staff, [k]: v } }); setSaved(''); };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.hospital.name.trim() || !draft.staff.name.trim()) return setSaved('Hospital name and staff name are required.');
    updateSettings({ hospital: draft.hospital, staff: draft.staff });
    setSaved('Saved.');
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title={t('Settings')} />
      <form onSubmit={save}>
        <Panel title="Hospital information">
          <div className="grid gap-3 px-5 pb-5 sm:grid-cols-3">
            <Field label="Hospital name"><input className="input" value={draft.hospital.name} onChange={(e) => hospital('name', e.target.value)} /></Field>
            <Field label="City"><input className="input" value={draft.hospital.city} onChange={(e) => hospital('city', e.target.value)} /></Field>
            <Field label="OPD hours"><input className="input" value={draft.hospital.opdHours} onChange={(e) => hospital('opdHours', e.target.value)} /></Field>
          </div>
          <div className="border-t border-line px-5 py-4">
            <h2 className="panel-title mb-3">Staff profile</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name"><input className="input" value={draft.staff.name} onChange={(e) => staff('name', e.target.value)} /></Field>
              <Field label="Designation"><input className="input" value={draft.staff.role} onChange={(e) => staff('role', e.target.value)} /></Field>
            </div>
          </div>
          <div className="flex items-center gap-3 border-t border-line px-5 py-3">
            <button className="btn btn-primary">Save changes</button>
            <span role="status" className="text-ink-muted">{saved}</span>
          </div>
        </Panel>
      </form>

      <Panel className="mt-4" title="Language preference" note="navigation and patient screen">
        <div className="px-5 pb-4">
          <select aria-label="Interface language" className="input !w-48" value={settings.uiLanguage} onChange={(e) => updateSettings({ uiLanguage: e.target.value as Language })}>
            <option>English</option><option>Hindi</option><option>Marathi</option>
          </select>
        </div>
      </Panel>

      <Panel className="mt-4" title="Notification preferences">
        <div className="space-y-2.5 px-5 pb-4">
          {([['critical', 'Alert me about warning signs at registration'], ['reassessment', 'Alert me about reassessment requests'], ['registrations', 'Notify me of every new registration']] as const).map(([k, label]) => (
            <label key={k} className="flex items-center gap-2.5">
              <input type="checkbox" className="accent-brand" checked={settings.notifications[k]} onChange={(e) => updateSettings({ notifications: { ...settings.notifications, [k]: e.target.checked } })} />
              {label}
            </label>
          ))}
          <p className="text-[12px] text-ink-muted">Warning-sign patients stay at the top of the queue even if notifications are off.</p>
        </div>
      </Panel>

      <Panel className="mt-4" title="Demo data">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4">
          <p className="text-ink-muted">Restore the initial synthetic patients, queue and activity log.</p>
          <button className="btn btn-outline !text-crit" onClick={() => setConfirm(true)}>Reset demo data</button>
        </div>
      </Panel>

      {confirm && (
        <Modal title="Reset demo data?" onClose={() => setConfirm(false)}>
          <p>All registrations, decisions and settings changes made in this browser will be removed. This cannot be undone.</p>
          <div className="mt-4 flex justify-end gap-2">
            <button className="btn btn-outline" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="btn btn-danger" onClick={() => { reset(); setDraft(useStore.getState().settings); setConfirm(false); setSaved('Demo data restored.'); }}>Reset</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
