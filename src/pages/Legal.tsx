/** Plain statements about this prototype. They are not lawyer-reviewed legal terms. */
import { useEffect } from 'react';
import { SiteFooter, SiteHeader } from '../features/marketing/SiteChrome';

const PAGES = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      ['Scope', 'This describes the demonstration prototype only. A production service would need its own reviewed policy.'],
      ['What is stored', 'Details you enter in the registration and reassessment forms are kept in this browser’s LocalStorage. The application has no server or database of its own.'],
      ['Voice input', 'If you use voice input, your browser may send audio to its own speech recognition service, under the browser maker’s terms.'],
      ['Removing data', 'Use “Reset demo data” in Settings, or clear this site’s data in your browser.'],
      ['Please note', 'Use fictional details only. Do not enter real patient or personal health information.'],
    ],
  },
  terms: {
    title: 'Terms of Use',
    body: [
      ['Demonstration use', 'TRIAGE.AI is provided as a hackathon demonstration, for evaluation and discussion.'],
      ['No clinical use', 'Do not use it to make or delay any medical decision.'],
      ['No warranty', 'The prototype is provided as it is, without any promise that it is accurate, complete or available.'],
      ['Photographs', 'Photographs are from Unsplash. The people shown have no connection with TRIAGE.AI.'],
    ],
  },
  disclaimer: {
    title: 'Medical Disclaimer',
    body: [
      ['Not a medical device', 'This prototype is not a certified or clinically validated medical system. It does not diagnose.'],
      ['Illustrative rules', 'Symptom extraction is a simulated phrase list and the triage rules have not been approved by clinicians. Suggestions can be wrong or missing.'],
      ['Human decision', 'Healthcare professionals retain all clinical responsibility.'],
      ['Emergencies', 'If you or someone near you has severe or rapidly worsening symptoms, alert hospital staff or your local emergency service immediately. Do not wait for an application response.'],
    ],
  },
} as const;

export default function Legal({ page }: { page: keyof typeof PAGES }) {
  const { title, body } = PAGES[page];
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  return (
    <div className="flex min-h-screen flex-col bg-white text-[14px]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12">
        <h1 className="text-[28px] font-semibold tracking-[-0.015em]">{title}</h1>
        {body.map(([heading, text]) => (
          <section key={heading} className="mt-6">
            <h2 className="font-semibold">{heading}</h2>
            <p className="mt-1.5 leading-relaxed text-[#5A6077]">{text}</p>
          </section>
        ))}
      </main>
      <SiteFooter />
    </div>
  );
}
