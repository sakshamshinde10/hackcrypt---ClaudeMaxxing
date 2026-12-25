/** SIMULATED staff sign-in: a flag in LocalStorage. It provides no security. */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const DEMO_LOGIN = { email: 'demo@triage.ai', password: 'demo1234' };

export const useSession = create<{ signedIn: boolean; signIn: () => void; signOut: () => void }>()(
  persist((set) => ({ signedIn: false, signIn: () => set({ signedIn: true }), signOut: () => set({ signedIn: false }) }), { name: 'triage-ai-session' }),
);
