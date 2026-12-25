/** Optional browser speech recognition (Web Speech API). Typing always works. */
import { Mic, Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../types';
import { SPEECH_LOCALE } from '../../utils';

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>; resultIndex: number }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

const Engine = (): (new () => Recognition) | undefined => {
  const w = window as unknown as Record<string, new () => Recognition>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

const ERRORS: Record<string, string> = {
  'not-allowed': 'Microphone permission was denied. Allow it in the browser or type instead.',
  'no-speech': 'No speech detected. Try again or type instead.',
  network: 'Speech service is unreachable. Type the symptoms instead.',
  'language-not-supported': 'This browser cannot recognise that language. Type instead.',
};

export function VoiceInput({ language, onText }: { language: Language; onText: (text: string) => void }) {
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const ref = useRef<Recognition | null>(null);
  const supported = !!Engine();

  useEffect(() => () => ref.current?.abort(), []);

  const start = () => {
    const E = Engine();
    if (!E) return;
    const r = new E();
    r.lang = SPEECH_LOCALE[language];
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let live = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const piece = e.results[i][0].transcript;
        if (e.results[i].isFinal) onText(piece.trim());
        else live += piece;
      }
      setInterim(live);
    };
    r.onerror = (e) => setError(ERRORS[e.error] ?? 'Voice input failed. Type the symptoms instead.');
    r.onend = () => { setRecording(false); setInterim(''); };
    setError('');
    ref.current = r;
    r.start();
    setRecording(true);
  };

  if (!supported) return <p className="rounded bg-warn-soft px-3 py-2 text-[12px]">Voice recognition is not available in this browser. Type the symptoms below (Chrome and Edge support voice).</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {recording
          ? <button type="button" className="btn btn-danger" onClick={() => ref.current?.stop()}><Square size={13} /> Stop recording</button>
          : <button type="button" className="btn btn-outline" onClick={start}><Mic size={14} /> Start voice input</button>}
        <span className="text-[12px] text-ink-muted" aria-live="polite">
          {recording ? `Listening in ${language}… ${interim}` : `Records in ${language}. Your browser may send audio to its speech service.`}
        </span>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
