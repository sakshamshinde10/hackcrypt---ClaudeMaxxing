/** All people, numbers and events below are fictional demonstration data. */
import { simulatedExtractor } from '../services/extraction';
import { evaluate } from '../services/triage';
import type { Activity, Department, Language, Notification, Patient, Severity, Settings } from '../types';

export const DEPARTMENTS: Department[] = ['General Medicine', 'Orthopaedics', 'Dermatology', 'ENT', 'Cardiology', 'Emergency'];

export const CLINICIANS: Record<Department, number> = {
  'General Medicine': 3, Orthopaedics: 2, Dermatology: 1, ENT: 1, Cardiology: 1, Emergency: 2,
};

export const DEFAULT_SETTINGS: Settings = {
  hospital: { name: 'City General Hospital (Demo)', city: 'Mumbai', opdHours: '9:00 AM – 4:00 PM' },
  staff: { name: 'Dr. Neha Kulkarni', role: 'Triage Officer' },
  uiLanguage: 'English',
  notifications: { critical: true, reassessment: true, registrations: false },
};

type Row = [
  token: string, name: string, age: number, gender: 'F' | 'M', language: Language,
  transcript: string, duration: string, severity: Severity,
  minutesAgo: number, state: 'pending' | 'approved' | 'in' | 'done',
];

const ROWS: Row[] = [
  // Active queue, today
  ['A-101', 'Sunita Pawar', 52, 'F', 'Marathi', 'दोन आठवड्यांपासून गुडघेदुखी आहे', '2 weeks', 'Mild', 96, 'approved'],
  ['A-102', 'Ramesh Yadav', 41, 'M', 'Hindi', 'तीन दिन से खांसी और बुखार है', '3 days', 'Moderate', 88, 'approved'],
  ['A-103', 'Farida Shaikh', 29, 'F', 'English', 'Itching and rash on both arms', '5 days', 'Mild', 81, 'approved'],
  ['A-104', 'Joseph Dsouza', 63, 'M', 'English', 'Back pain while bending', '1 month', 'Moderate', 74, 'approved'],
  ['A-105', 'Kavita Jadhav', 34, 'F', 'Marathi', 'दोन दिवसांपासून घसा दुखतो', '2 days', 'Mild', 66, 'approved'],
  ['A-106', 'Imran Ansari', 24, 'M', 'Hindi', 'कान में दर्द है', '2 days', 'Moderate', 57, 'pending'],
  ['A-107', 'Meena Iyer', 47, 'F', 'English', 'Headache on and off', '1 week', 'Mild', 49, 'approved'],
  ['A-108', 'Ganesh More', 58, 'M', 'Marathi', 'तीन दिवसांपासून ताप आणि अशक्तपणा', '3 days', 'Moderate', 41, 'pending'],
  ['A-109', 'Pooja Sharma', 22, 'F', 'Hindi', 'पेट में दर्द और उल्टी हो रही है', '1 day', 'Moderate', 33, 'approved'],
  ['A-110', 'Abdul Qureshi', 70, 'M', 'Hindi', 'तबीयत ठीक नहीं लग रही', '', 'Not stated', 26, 'pending'],
  ['A-111', 'Nisha Patil', 38, 'F', 'English', 'Twisted my ankle on the stairs today', 'Since today', 'Moderate', 18, 'pending'],
  ['A-112', 'Vijay Salunkhe', 56, 'M', 'Marathi', 'सकाळपासून छातीत दुखत आहे आणि घाम येतो', 'Since today', 'Severe', 7, 'pending'],
  // In consultation
  ['A-098', 'Lata Gaikwad', 61, 'F', 'Marathi', 'दोन दिवसांपासून ताप आणि अशक्तपणा', '2 days', 'Moderate', 118, 'in'],
  ['A-099', 'Sameer Khan', 33, 'M', 'English', 'Knee pain after running', '2 weeks', 'Moderate', 112, 'in'],
  // Completed today
  ['A-092', 'Rekha Nair', 45, 'F', 'English', 'Cough and mild fever', '2 days', 'Mild', 270, 'done'],
  ['A-093', 'Suresh Kamble', 67, 'M', 'Marathi', 'चक्कर येत आहे', '1 day', 'Moderate', 232, 'done'],
  ['A-094', 'Anjali Verma', 19, 'F', 'Hindi', 'गले में खराश है', '2 days', 'Mild', 205, 'done'],
  ['A-095', 'Deepak Rane', 50, 'M', 'English', 'Chest pain and breathless', 'Since today', 'Severe', 188, 'done'],
  ['A-096', 'Shabana Mirza', 36, 'F', 'Hindi', 'सिर में दर्द है', '4 days', 'Moderate', 167, 'done'],
  ['A-097', 'Arjun Shetty', 27, 'M', 'English', 'Skin allergy on neck', '1 week', 'Mild', 141, 'done'],
];

/** Earlier visits this week: [days ago, name, age, gender, language, transcript, duration, severity] */
const HISTORY: [number, string, number, 'F' | 'M', Language, string, string, Severity][] = [
  [1, 'Prakash Joshi', 59, 'M', 'Marathi', 'गुडघे दुखतात', '3 weeks', 'Moderate'],
  [1, 'Zoya Fernandes', 31, 'F', 'English', 'Itchy rash on legs', '4 days', 'Mild'],
  [1, 'Mahesh Gupta', 48, 'M', 'Hindi', 'तीन दिन से बुखार है', '3 days', 'Moderate'],
  [2, 'Vaishali Bhosale', 26, 'F', 'Marathi', 'घसा दुखतो आणि खोकला', '2 days', 'Mild'],
  [2, 'Harish Menon', 72, 'M', 'English', 'Fainted at home this morning', 'Since today', 'Severe'],
  [2, 'Salma Pathan', 54, 'F', 'Hindi', 'कमर में दर्द रहता है', '2 months', 'Moderate'],
  [3, 'Nitin Chavan', 39, 'M', 'Marathi', 'पोटात दुखत आहे आणि उलट्या', '1 day', 'Moderate'],
  [3, 'Ritu Agarwal', 43, 'F', 'English', 'Heart racing since yesterday', '1 day', 'Moderate'],
  [3, 'Kiran Sawant', 21, 'M', 'English', 'Ear pain after swimming', '2 days', 'Moderate'],
  [4, 'Usha Deshmukh', 65, 'F', 'Marathi', 'डोकेदुखी आणि चक्कर', '5 days', 'Moderate'],
  [4, 'Faizan Ali', 35, 'M', 'Hindi', 'गिर गया था, हाथ में चोट है', '1 day', 'Moderate'],
  [5, 'Geeta Rao', 57, 'F', 'English', 'Cough for a while', '2 weeks', 'Mild'],
  [5, 'Omkar Shinde', 30, 'M', 'Marathi', 'अंगावर खाज आणि पुरळ', '1 week', 'Mild'],
  [6, 'Bharat Solanki', 62, 'M', 'Hindi', 'सांस फूल रही है', '1 day', 'Severe'],
  [6, 'Priya Kulshreshtha', 28, 'F', 'English', 'Sore throat', '1 day', 'Mild'],
];

function build(
  id: number, token: string, name: string, age: number, gender: 'F' | 'M', language: Language,
  transcript: string, duration: string, severity: Severity, arrived: number, state: Row[9],
): Patient {
  const extraction = simulatedExtractor.extract({ transcript, duration, severity });
  const suggestion = evaluate(extraction);
  const reviewed = state !== 'pending';
  return {
    id: `PT-${1000 + id}`,
    token, name, age,
    gender: gender === 'F' ? 'Female' : 'Male',
    phone: `98XXXXX${String(100 + id).slice(-3)}`,
    language,
    inputMethod: id % 3 === 0 ? 'Voice' : 'Text',
    transcript,
    history: age > 55 ? 'Hypertension (self-reported)' : '',
    arrivedAt: new Date(arrived).toISOString(),
    extraction,
    suggestion,
    approvedUrgency: reviewed ? (suggestion.urgency === 'Verify' ? 'Routine' : suggestion.urgency) : undefined,
    department: suggestion.department,
    reviewStatus: reviewed ? 'Approved' : 'Pending',
    status: state === 'done' ? 'Completed' : state === 'in' ? 'In consultation' : 'Waiting',
    reassessments: [],
    calledAt: state === 'in' || state === 'done' ? new Date(arrived + (suggestion.redFlag ? 4 : 52) * 60000).toISOString() : undefined,
    completedAt: state === 'done' ? new Date(arrived + (suggestion.redFlag ? 30 : 64) * 60000).toISOString() : undefined,
  };
}

export function createSeed(now = Date.now()) {
  const ago = (min: number) => now - min * 60000;
  const patients = ROWS.map((r, i) => build(i + 1, r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], ago(r[8]), r[9]));
  HISTORY.forEach(([days, name, age, gender, language, transcript, duration, severity], i) => {
    patients.push(build(100 + i, `H-${String(201 + i)}`, name, age, gender, language, transcript, duration, severity, ago(days * 1440 + 60 + i * 17), 'done'));
  });

  // One patient has already asked for reassessment.
  const worse = patients.find((p) => p.token === 'A-102')!;
  worse.reassessments.push({ id: 'RA-1', requestedAt: new Date(ago(4)).toISOString(), note: 'बुखार बढ़ गया है और बहुत कमजोरी लग रही है', source: 'Patient' });
  worse.suggestion = evaluate(simulatedExtractor.extract({ transcript: `${worse.transcript}. बुखार बढ़ गया है और बहुत कमजोरी लग रही है`, duration: '3 days', severity: 'Severe' }));
  worse.reviewStatus = 'Pending';

  const activities: Activity[] = [];
  let n = 0;
  const log = (at: string, type: Activity['type'], token: string, staff: string, detail: string, reason?: string) =>
    activities.push({ id: `AC-${++n}`, at, type, token, staff, detail, reason });
  for (const p of patients.filter((p) => p.token.startsWith('A-'))) {
    const t = Date.parse(p.arrivedAt);
    log(p.arrivedAt, 'Registration', p.token, 'Reception desk', `${p.name} registered (${p.language})`);
    log(new Date(t + 20000).toISOString(), 'Recommendation', p.token, 'Demo rules engine', `Suggested ${p.suggestion.urgency} · ${p.suggestion.department} (${p.suggestion.ruleId})`);
    if (p.approvedUrgency) log(new Date(t + 4 * 60000).toISOString(), 'Approval', p.token, 'Dr. Neha Kulkarni', `Approved ${p.approvedUrgency} · ${p.department}`);
    if (p.completedAt) log(p.completedAt, 'Completion', p.token, 'Dr. A. Mehta', 'Consultation completed');
  }
  log(new Date(ago(150)).toISOString(), 'Override', 'A-096', 'Dr. Neha Kulkarni', 'Urgency Routine → Urgent', 'Headache worse than described at intake');
  log(new Date(ago(4)).toISOString(), 'Reassessment', 'A-102', 'Patient', 'Reported worsening symptoms');
  activities.sort((a, b) => b.at.localeCompare(a.at));

  const notifications: Notification[] = [
    { id: 'NT-2', at: new Date(ago(4)).toISOString(), level: 'critical', token: 'A-102', text: 'A-102 reports worsening symptoms. Reassessment required.', read: false },
    { id: 'NT-1', at: new Date(ago(7)).toISOString(), level: 'critical', token: 'A-112', text: 'Warning signs reported by A-112. See patient now.', read: false },
  ];

  return { patients, activities, notifications, seededAt: new Date(now).toISOString() };
}
