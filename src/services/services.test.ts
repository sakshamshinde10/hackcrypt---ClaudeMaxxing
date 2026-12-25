import { describe, expect, it } from 'vitest';
import { createSeed } from '../data/seed';
import { simulatedExtractor } from './extraction';
import { activeQueue, priorityRank } from './queue';
import { evaluate } from './triage';

const run = (transcript: string, duration = '1 day', severity: 'Mild' | 'Moderate' | 'Severe' | 'Not stated' = 'Moderate') =>
  evaluate(simulatedExtractor.extract({ transcript, duration, severity }));

describe('demonstration triage rules', () => {
  it('flags warning signs in English, Hindi and Marathi', () => {
    expect(run('Chest pain since morning and sweating').urgency).toBe('Immediate');
    expect(run('मुझे सीने में दर्द है और सांस लेने में तकलीफ हो रही है').urgency).toBe('Immediate');
    expect(run('माझ्या छातीत दुखत आहे आणि खूप घाम येतो').urgency).toBe('Immediate');
  });
  it('never marks unclear or incomplete input as routine', () => {
    expect(run('I do not feel right').urgency).toBe('Verify');
    expect(run('knee pain', '', 'Not stated').urgency).toBe('Verify');
    expect(run('no chest pain, mild cough').urgency).toBe('Verify');
    expect(run('सीने में दर्द नहीं है, खांसी है').urgency).toBe('Verify');
  });
  it('keeps complete minor complaints routine', () => {
    expect(run('knee pain', '2 weeks', 'Mild').urgency).toBe('Routine');
  });
});

describe('queue', () => {
  const patients = createSeed().patients;
  it('orders by tier, then arrival', () => {
    const queue = activeQueue(patients);
    const ranks = queue.filter((p) => p.status === 'Waiting').map(priorityRank);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    expect(priorityRank(queue[0])).toBe(0);
  });
  it('lists arrival order by time', () => {
    const times = activeQueue(patients, 'arrival').filter((p) => p.status === 'Waiting').map((p) => p.arrivedAt);
    expect(times).toEqual([...times].sort());
  });
});
