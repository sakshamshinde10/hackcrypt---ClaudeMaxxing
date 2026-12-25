import {
  ArrowRight, Building2, Check, Clock3, FileText, Languages, ListOrdered, MessageSquareText, Mic, Route, Users,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ContactForm } from '../features/marketing/ContactForm';
import { DashboardPreview } from '../features/marketing/DashboardPreview';
import { SiteFooter, SiteHeader, useLiveDemo, wrap } from '../features/marketing/SiteChrome';
import { cx } from '../utils';

const h2 = 'text-[26px] font-semibold leading-tight tracking-[-0.015em] sm:text-[30px]';
const lead = 'mt-3 text-[15px] leading-relaxed text-[#5A6077]';
const cta = 'btn !h-11 !px-5 !text-[14px]';

function Section({ id, grey, children }: { id?: string; grey?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={cx('scroll-mt-16 py-16 sm:py-20', grey && 'bg-app')}>
      <div className={wrap}>{children}</div>
    </section>
  );
}

const CHALLENGES: [LucideIcon, string, string][] = [
  [Users, 'Overcrowded outpatient departments', 'Long queues leave staff with little time to notice who is getting worse while they wait.'],
  [Clock3, 'Delayed identification of urgent patients', 'When the token number decides the order, a serious symptom can sit unseen near the back.'],
  [Route, 'Inefficient registration and routing', 'Repeated manual details and wrong-department visits add waiting for patients and work for staff.'],
];

const STEPS: [string, string][] = [
  ['Patient Registration', 'Patients provide symptoms through voice or text in their preferred language.'],
  ['Intelligent Assessment', 'The system structures the symptom information and applies triage rules to recommend an urgency level.'],
  ['Clinical Review', 'Healthcare professionals review, approve or override each recommendation.'],
  ['Smart Queue & Routing', 'The approved priority and department assignment appear in the hospital queue.'],
];

const SHOWCASE = ['Real-time patient queue visibility', 'Multilingual patient registration', 'Explainable urgency recommendations', 'Department workload monitoring', 'Staff-controlled clinical decisions', 'Continuous patient reassessment'];

const FEATURES: [LucideIcon, string, string][] = [
  [Mic, 'Multilingual Voice Intake', 'Speak or type symptoms in Hindi, Marathi or English, with a confirmation step before saving.'],
  [FileText, 'Intelligent Symptom Extraction', 'Turns a description into symptoms, duration and severity that staff can scan quickly.'],
  [ListOrdered, 'Dynamic Patient Queues', 'Order follows approved urgency and then arrival, and updates as staff make decisions.'],
  [Building2, 'Smart Department Routing', 'Suggests where the patient should go. Staff can reassign with a recorded reason.'],
  [MessageSquareText, 'Explainable Recommendations', 'Every suggestion shows the reported words and the rule that produced it.'],
  [Languages, 'Continuous Reassessment', 'Patients can report worsening symptoms while waiting, which alerts staff to check again.'],
];

const SEGMENTS: [string, string][] = [
  ['Government Hospitals', 'High-volume OPDs that need urgency to be visible early.'],
  ['Private Hospitals', 'Multispeciality intake and routing across many departments.'],
  ['Primary Health Centres', 'A light intake and queue tool for small teams.'],
];

const TRUST: [string, string][] = [
  ['Human-controlled clinical decisions', 'The system only suggests. A healthcare professional approves or overrides.'],
  ['Explainable recommendations', 'No unexplained score: staff see what was reported and which rule matched.'],
  ['Privacy-conscious architecture', 'Designed to collect only what triage needs, with consent.'],
  ['Escalation of uncertain information', 'Unclear or incomplete input goes to a person and is not marked routine.'],
  ['Secure data handling, as a production objective', 'Encryption, access control and audit storage are planned. They are not part of this prototype.'],
];

export default function Home() {
  const demo = useLiveDemo();
  const { hash, key } = useLocation();

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (target) target.scrollIntoView({ behavior });
    else window.scrollTo(0, 0);
  }, [hash, key]);

  return (
    <div className="bg-white text-[14px]">
      <SiteHeader />
      <main>
        <section id="home" className="scroll-mt-16">
          <div className={cx(wrap, 'grid items-center gap-10 py-14 lg:grid-cols-[1fr_1.05fr] lg:py-20')}>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-hover">Intelligent OPD Management</p>
              <h1 className="mt-4 text-[34px] font-semibold leading-[1.14] tracking-[-0.025em] sm:text-[44px]">
                <span className="block">Better Patient Flow.</span> <span className="block text-brand">Faster Attention.</span> <span className="block">Smarter Healthcare.</span>
              </h1>
              <p className={cx(lead, 'max-w-[500px]')}>TRIAGE.AI helps hospitals manage patient queues intelligently through multilingual symptom intake, urgency-aware prioritization, and clinician-supervised department routing.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button className={cx(cta, 'btn-primary')} onClick={demo}>Explore Live Demo <ArrowRight size={16} /></button>
                <Link className={cx(cta, 'btn-outline')} to="/#how-it-works">How It Works</Link>
              </div>
              <p className="mt-6 text-[12.5px] text-ink-muted">Designed for hospitals, healthcare professionals, and the patients they serve.</p>
            </div>
            <img src="/images/hero-1200.webp" srcSet="/images/hero-640.webp 640w, /images/hero-1200.webp 1200w" sizes="(min-width: 1024px) 560px, 100vw"
              width={1200} height={960} alt="A doctor listening to a patient across a consultation desk" className="aspect-[5/4] w-full rounded-lg object-cover" />
          </div>
        </section>

        <Section id="about" grey>
          <div className="max-w-2xl">
            <h2 className={h2}>When Every Minute Matters</h2>
            <p className={lead}>Traditional OPD queues often prioritize arrival time instead of medical urgency. TRIAGE.AI introduces an intelligent assessment layer that helps healthcare professionals identify patients requiring earlier attention.</p>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {CHALLENGES.map(([Icon, title, text]) => (
              <div key={title} className="border-t border-[#DADDE3] pt-5">
                <Icon size={22} strokeWidth={1.5} className="text-brand" />
                <h3 className="mt-3 text-[15px] font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-[#5A6077]">{text}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="how-it-works">
          <h2 className={cx(h2, 'max-w-2xl')}>A Smarter Journey from Registration to Consultation</h2>
          <ol className="mt-10 grid gap-8 lg:grid-cols-4 lg:gap-6">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="relative flex gap-4 lg:block">
                {i < STEPS.length - 1 && <span aria-hidden className="absolute left-[46px] right-[-14px] top-[17px] hidden h-px bg-line lg:block" />}
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-brand text-[13px] font-semibold text-brand-hover">{String(i + 1).padStart(2, '0')}</span>
                <div className="lg:mt-4">
                  <h3 className="text-[15px] font-semibold">{title}</h3>
                  <p className="mt-2 leading-relaxed text-[#5A6077]">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 border-t border-line pt-4 text-[13px] text-ink-muted">Final clinical decisions always remain with healthcare professionals. The rules in this demonstration are illustrative; real use requires rules approved by clinicians.</p>
        </Section>

        <Section id="product" grey>
          <h2 className={h2}>Everything Your OPD Needs, in One Workspace</h2>
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)] lg:items-start">
            <DashboardPreview />
            <div>
              <ul className="divide-y divide-[#DADDE3]">
                {SHOWCASE.map((item) => <li key={item} className="flex items-center gap-3 py-3 first:pt-0"><Check size={16} className="shrink-0 text-brand" />{item}</li>)}
              </ul>
              <button className={cx(cta, 'btn-primary mt-5')} onClick={demo}>Explore Dashboard <ArrowRight size={16} /></button>
            </div>
          </div>
        </Section>

        <Section id="features">
          <h2 className={cx(h2, 'max-w-xl')}>Built Around Patients. Designed for Healthcare Teams.</h2>
          <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([Icon, title, text]) => (
              <div key={title} className="flex gap-4">
                <Icon size={22} strokeWidth={1.4} className="mt-0.5 shrink-0 text-brand" />
                <div>
                  <h3 className="text-[15px] font-semibold">{title}</h3>
                  <p className="mt-1.5 leading-relaxed text-[#5A6077]">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="solutions" grey>
          <h2 className={h2}>One Platform. Two Connected Experiences.</h2>
          <div className="mt-9 grid gap-5 md:grid-cols-2">
            {([
              ['For Patients', ['Register for an OPD visit', 'Describe symptoms using voice or text', 'View token status', 'Request reassessment']],
              ['For Healthcare Professionals', ['Review patient information', 'Approve or override recommendations', 'Manage patient queues', 'Monitor department workload']],
            ] as const).map(([title, items], i) => (
              <div key={title} className="rounded-lg border border-line bg-white p-7">
                <h3 className="text-[18px] font-semibold">{title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {items.map((t) => <li key={t} className="flex gap-3"><Check size={16} className="mt-0.5 shrink-0 text-brand" />{t}</li>)}
                </ul>
                {i === 0 ? (
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Link to="/patient/register" className={cx(cta, 'btn-primary')}>Register as a Patient</Link>
                    <Link to="/patient/status" className="font-medium text-brand-hover hover:underline">Check token status</Link>
                  </div>
                ) : <Link to="/login" className={cx(cta, 'btn-outline mt-6')}>Open Staff Portal</Link>}
              </div>
            ))}
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {SEGMENTS.map(([title, text]) => (
              <div key={title} className="border-t border-[#DADDE3] pt-4">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1.5 text-[#5A6077]">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[12px] text-ink-muted">Intended settings for the product. No hospital currently uses or endorses TRIAGE.AI.</p>
        </Section>

        <Section id="trust">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
            <div>
              <img src="/images/hands.webp" width={1000} height={750} loading="lazy" alt="A doctor holding a patient's hand during a conversation" className="aspect-[4/3] w-full rounded-lg object-cover" />
              <p className="mt-5 rounded-lg border border-line bg-app px-5 py-4 leading-relaxed">
                <b className="font-semibold">Current status.</b> This application is a demonstration prototype using synthetic data and illustrative rules. It is not a clinically validated medical system and must not be used for patient care.
              </p>
            </div>
            <div>
              <h2 className={h2}>Technology That Supports Clinical Judgment</h2>
              <dl className="mt-6 divide-y divide-line">
                {TRUST.map(([title, text]) => (
                  <div key={title} className="py-4">
                    <dt className="font-semibold">{title}</dt>
                    <dd className="mt-1 leading-relaxed text-[#5A6077]">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Section>

        <Section grey>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className={h2}>Let's Build a Better Waiting Experience.</h2>
            <p className={lead}>Discover how intelligent patient-flow management can support more organized and accessible outpatient care.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button className={cx(cta, 'btn-primary')} onClick={demo}>Explore Live Demo</button>
              <Link className={cx(cta, 'btn-outline')} to="/#contact">Contact Us</Link>
            </div>
          </div>
        </Section>

        <Section id="contact">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className={h2}>Contact</h2>
              <p className={lead}>Questions about the prototype, or interested in a future pilot? Tell us about your outpatient department.</p>
              <p className="mt-4 text-[13px] text-ink-muted">Do not include patient information in your message.</p>
            </div>
            <ContactForm />
          </div>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
