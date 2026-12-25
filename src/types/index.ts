export type Urgency = 'Immediate' | 'Urgent' | 'Verify' | 'Routine';
export type Department = 'General Medicine' | 'Orthopaedics' | 'Dermatology' | 'ENT' | 'Cardiology' | 'Emergency';
export type Language = 'English' | 'Hindi' | 'Marathi';
export type Severity = 'Mild' | 'Moderate' | 'Severe' | 'Not stated';
export type ReviewStatus = 'Pending' | 'Approved' | 'Overridden' | 'Info requested';
export type VisitStatus = 'Waiting' | 'In consultation' | 'Completed';

export interface ExtractedSymptom {
  id: string;
  label: string;
  matched: string;
  negated: boolean;
}

export interface Extraction {
  provider: string;
  symptoms: ExtractedSymptom[];
  duration: string | null;
  durationDays: number | null;
  severity: Severity;
}

export interface Suggestion {
  urgency: Urgency;
  department: Department;
  ruleId: string;
  ruleText: string;
  reasons: string[];
  missing: string[];
  redFlag: boolean;
}

export interface Reassessment {
  id: string;
  requestedAt: string;
  note: string;
  source: 'Patient' | 'Staff';
  resolvedAt?: string;
}

export interface Patient {
  id: string;
  token: string;
  name: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  phone: string;
  language: Language;
  inputMethod: 'Text' | 'Voice';
  transcript: string;
  history: string;
  arrivedAt: string;
  extraction: Extraction;
  suggestion: Suggestion;
  approvedUrgency?: Urgency;
  department: Department;
  reviewStatus: ReviewStatus;
  status: VisitStatus;
  reassessments: Reassessment[];
  calledAt?: string;
  completedAt?: string;
}

export type ActivityType =
  | 'Registration'
  | 'Recommendation'
  | 'Approval'
  | 'Override'
  | 'Department change'
  | 'Reassessment'
  | 'Information request'
  | 'Call'
  | 'Completion';

export interface Activity {
  id: string;
  at: string;
  type: ActivityType;
  token: string;
  staff: string;
  detail: string;
  reason?: string;
}

export interface Notification {
  id: string;
  at: string;
  level: 'critical' | 'info';
  token: string;
  text: string;
  read: boolean;
}

export interface Settings {
  hospital: { name: string; city: string; opdHours: string };
  staff: { name: string; role: string };
  uiLanguage: Language;
  notifications: { critical: boolean; reassessment: boolean; registrations: boolean };
}

export interface NewPatientInput {
  name: string;
  age: number;
  gender: Patient['gender'];
  phone: string;
  language: Language;
  inputMethod: Patient['inputMethod'];
  transcript: string;
  duration: string;
  severity: Severity;
  history: string;
}
