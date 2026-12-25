/**
 * SIMULATED symptom extraction: a small phrase lexicon (English, Hindi, Marathi,
 * romanised). It is not AI and not clinically validated. A real provider can be
 * added by implementing ExtractionProvider and swapping `extractionProvider`.
 */
import type { ExtractedSymptom, Extraction, Severity } from '../types';

export interface ExtractionInput {
  transcript: string;
  duration?: string;
  severity?: Severity;
}

export interface ExtractionProvider {
  name: string;
  extract(input: ExtractionInput): Extraction;
}

const LEXICON: { id: string; label: string; phrases: string[] }[] = [
  { id: 'chest_pain', label: 'Chest pain', phrases: ['chest pain', 'pain in chest', 'pain in my chest', 'chest tightness', 'chest pressure', 'सीने में दर्द', 'सीने में तेज दर्द', 'छाती में दर्द', 'छातीत दुख', 'छातीत वेदना', 'seene mein dard', 'chhati mein dard', 'chhatit dukh'] },
  { id: 'breathless', label: 'Breathing difficulty', phrases: ['breathless', 'shortness of breath', 'short of breath', 'difficulty breathing', 'difficulty in breathing', 'cannot breathe', "can't breathe", 'सांस लेने में', 'साँस लेने में', 'सांस फूल', 'साँस फूल', 'श्वास घेण्यास', 'श्वास घ्यायला', 'दम लाग', 'saans phool', 'saans lene mein'] },
  { id: 'sweating', label: 'Sweating', phrases: ['sweating', 'sweaty', 'पसीना', 'घाम', 'paseena'] },
  { id: 'fainting', label: 'Fainting / loss of consciousness', phrases: ['fainted', 'fainting', 'passed out', 'unconscious', 'बेहोश', 'बेशुद्ध', 'behosh'] },
  { id: 'seizure', label: 'Seizure', phrases: ['seizure', 'convulsion', 'had fits', 'मिर्गी', 'आकडी', 'फिट आली'] },
  { id: 'stroke_signs', label: 'Face, limb or speech change', phrases: ['face drooping', 'slurred speech', 'weakness on one side', 'one side weak', 'sudden weakness in arm', 'लकवा', 'बोलने में लड़खड़', 'बोलताना अडखळ'] },
  { id: 'bleeding', label: 'Heavy bleeding', phrases: ['heavy bleeding', 'bleeding a lot', 'bleeding heavily', 'bleeding will not stop', "bleeding won't stop", 'बहुत खून', 'खून बह', 'रक्तस्त्राव'] },
  { id: 'fever', label: 'Fever', phrases: ['fever', 'बुखार', 'ताप', 'bukhar'] },
  { id: 'cough', label: 'Cough', phrases: ['cough', 'खांसी', 'खाँसी', 'खोकला', 'khansi'] },
  { id: 'weakness', label: 'General weakness', phrases: ['very weak', 'weakness', 'कमजोरी', 'अशक्त', 'थकवा', 'kamzori'] },
  { id: 'vomiting', label: 'Vomiting', phrases: ['vomiting', 'vomit', 'उल्टी', 'उलटी', 'उलट्या', 'ulti'] },
  { id: 'abdominal', label: 'Abdominal pain', phrases: ['stomach pain', 'stomach ache', 'abdominal pain', 'पेट में दर्द', 'पेट दर्द', 'पोटात दुख', 'पोटदुखी', 'pet dard', 'pet mein dard'] },
  { id: 'headache', label: 'Headache', phrases: ['headache', 'सिरदर्द', 'सिर दर्द', 'सिर में दर्द', 'डोकेदुखी', 'डोके दुख', 'sir dard'] },
  { id: 'dizziness', label: 'Dizziness', phrases: ['dizzy', 'dizziness', 'चक्कर', 'chakkar'] },
  { id: 'palpitations', label: 'Palpitations', phrases: ['palpitation', 'heart racing', 'धड़कन तेज', 'धडधड'] },
  { id: 'injury', label: 'Injury or fall', phrases: ['injury', 'injured', 'fell down', 'had a fall', 'fracture', 'twisted', 'चोट', 'गिर गय', 'पडलो', 'पडले', 'दुखापत', 'मुरगळ'] },
  { id: 'joint_pain', label: 'Joint or back pain', phrases: ['knee pain', 'joint pain', 'back pain', 'shoulder pain', 'घुटने में दर्द', 'घुटनों में दर्द', 'कमर दर्द', 'कमर में दर्द', 'गुडघे दुख', 'गुडघा दुख', 'गुडघेदुखी', 'पाठ दुख', 'कंबर दुख'] },
  { id: 'skin', label: 'Skin rash or itching', phrases: ['rash', 'itching', 'itchy', 'skin allergy', 'खुजली', 'दाने', 'खाज', 'पुरळ'] },
  { id: 'ear', label: 'Ear complaint', phrases: ['ear pain', 'earache', 'hearing loss', 'कान में दर्द', 'कान दर्द', 'कान दुख'] },
  { id: 'throat', label: 'Sore throat', phrases: ['sore throat', 'throat pain', 'गले में दर्द', 'गले में खराश', 'घसा दुख', 'घशात'] },
];

const normalise = (s: string) => s.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();

/**
 * Negation is deliberately narrow, and a negated mention is never dropped: the
 * rules treat it as uncertain so that it cannot quietly lower priority.
 */
function isNegated(text: string, start: number, end: number): boolean {
  const before = text.slice(Math.max(0, start - 20), start);
  const after = text.slice(end, end + 12);
  return /\b(no|not|without|denies)\s+(any\s+)?$/.test(before) || /^\S*\s?(नहीं|नही|नाही|nahi\b)/.test(after);
}

function findDuration(text: string): { label: string; days: number } | null {
  const m = text.match(/(\d+)\s*(hour|hr|day|week|month|year|घंटे|घंटा|तास|दिन|दिवस|हफ्ते|हफ्ता|आठवड|महीने|महिने|साल|वर्ष)/);
  if (m) {
    const n = Number(m[1]);
    const u = m[2];
    const [unit, per] = /hour|hr|घंट|तास/.test(u) ? ['hour', 1 / 24]
      : /week|हफ्त|आठवड/.test(u) ? ['week', 7]
      : /month|महीन|महिन/.test(u) ? ['month', 30]
      : /year|साल|वर्ष/.test(u) ? ['year', 365]
      : ['day', 1];
    return { label: `${n} ${unit}${n > 1 ? 's' : ''}`, days: n * (per as number) };
  }
  if (/since (this )?morning|today|आज|सुबह से|सकाळपासून/.test(text)) return { label: 'Since today', days: 0.5 };
  if (/since yesterday|कल से|कालपासून/.test(text)) return { label: 'Since yesterday', days: 1 };
  return null;
}

function findSeverity(text: string): Severity {
  if (/severe|unbearable|very bad|बहुत तेज|तेज दर्द|खूप जास्त|असह्य/.test(text)) return 'Severe';
  if (/moderate|मध्यम/.test(text)) return 'Moderate';
  if (/\bmild\b|slight|हल्का|हलका|थोड/.test(text)) return 'Mild';
  return 'Not stated';
}

export const simulatedExtractor: ExtractionProvider = {
  name: 'Rule-based extractor (simulated)',
  extract({ transcript, duration, severity }) {
    const text = normalise(transcript);
    const symptoms: ExtractedSymptom[] = [];
    for (const entry of LEXICON) {
      for (const phrase of entry.phrases) {
        const at = text.indexOf(phrase.toLowerCase());
        if (at === -1) continue;
        symptoms.push({ id: entry.id, label: entry.label, matched: phrase, negated: isNegated(text, at, at + phrase.length) });
        break;
      }
    }
    const fromForm = duration ? findDuration(normalise(duration)) : null;
    const fromText = findDuration(text);
    return {
      provider: this.name,
      symptoms,
      duration: duration?.trim() || fromText?.label || null,
      durationDays: (fromForm ?? fromText)?.days ?? null,
      severity: severity && severity !== 'Not stated' ? severity : findSeverity(text),
    };
  },
};

export const extractionProvider: ExtractionProvider = simulatedExtractor;
